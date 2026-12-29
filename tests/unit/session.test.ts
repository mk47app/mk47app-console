import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSessionToken } from "@/lib/auth";
import { SESSION_COOKIE_NAME, TIMER_RUN_KEY } from "@/lib/constants";
import {
  readSession,
  startSession,
  updateSessionTime,
  workOutLoadTime,
  type Session,
} from "@/lib/session";

const jar = new Map<string, string>();
const set = vi.fn((name: string, value: string, options: Record<string, unknown>) => {
  void options;
  jar.set(name, value);
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    set,
  }),
}));

const SERVER_TIME = "2027-01-04T10:00:00Z";
const SECOND = 1_000_000_000n;

let timer = 0n;

beforeEach(() => {
  jar.clear();
  set.mockClear();
  timer = 500n * SECOND;
  vi.spyOn(process.hrtime, "bigint").mockImplementation(() => timer);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

async function signedIn(): Promise<Session> {
  await startSession("example-token", SERVER_TIME, process.hrtime.bigint());
  return (await readSession()) as Session;
}

describe("session cookie", () => {
  it.each([
    ["production", true],
    ["development", false],
  ])(
    "TCS-010: in a %s run is HttpOnly, SameSite=Strict, ends with the browser",
    async (mode, secure) => {
      vi.stubEnv("NODE_ENV", mode);

      await startSession("example-token", SERVER_TIME, process.hrtime.bigint());

      expect(set).toHaveBeenCalledTimes(1);
      const [name, , options] = set.mock.calls[0];
      expect(name).toBe(SESSION_COOKIE_NAME);
      expect(options).toEqual({ httpOnly: true, sameSite: "strict", secure, path: "/" });
      expect(options).not.toHaveProperty("maxAge");
      expect(options).not.toHaveProperty("expires");
    },
  );

  it("TCS-010: keeps the same attributes when the time pair is rewritten", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await signedIn();

    await updateSessionTime("2027-01-04T10:00:31Z", process.hrtime.bigint());

    expect(set.mock.calls[1][2]).toEqual({
      httpOnly: true,
      sameSite: "strict",
      secure: true,
      path: "/",
    });
  });

  it.each([
    ["no token", undefined, SERVER_TIME],
    ["an empty token", "", SERVER_TIME],
    ["a token that is not a string", 7, SERVER_TIME],
    ["no server_time", "example-token", undefined],
    ["a server_time that is not valid", "example-token", "soon"],
  ])("TCS-003: sets no session for a sign-in reply with %s", async (_, token, serverTime) => {
    await expect(startSession(token, serverTime, process.hrtime.bigint())).resolves.toBe(false);

    expect(set).not.toHaveBeenCalled();
    await expect(getSessionToken()).resolves.toBeUndefined();
  });

  it("TCS-003: a reply with a time never creates a session without a token", async () => {
    await updateSessionTime(SERVER_TIME, process.hrtime.bigint());

    expect(set).not.toHaveBeenCalled();
  });

  it("gives the token of the session to the server, and keeps the time pair on a bad time", async () => {
    const before = await signedIn();

    await updateSessionTime("not a time", process.hrtime.bigint());

    expect(set).toHaveBeenCalledTimes(1);
    await expect(readSession()).resolves.toEqual(before);
    await expect(getSessionToken()).resolves.toBe("example-token");
  });

  it.each(["", "not json", "null", "7", '{"serverTime":"2027-01-04T10:00:00Z"}', '{"token":""}'])(
    "reads no session from the cookie value %j",
    async (value) => {
      jar.set(SESSION_COOKIE_NAME, value);

      await expect(readSession()).resolves.toBeUndefined();
    },
  );
});

describe("time worked out for a load", () => {
  it("TCS-017: in the same timer run is server_time plus the time passed, rounded down", async () => {
    const session = await signedIn();
    timer += 30n * SECOND + 1_999_999n;

    expect(workOutLoadTime(session)).toBe("2027-01-04T10:00:30.001Z");
  });

  it.each(["2027-01-05T10:00:00Z", "2027-01-03T10:00:00Z"])(
    "TCS-017: does not move when the wall clock is %s",
    async (wallClock) => {
      const session = await signedIn();
      timer += 30n * SECOND;
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(wallClock));

      expect(workOutLoadTime(session)).toBe("2027-01-04T10:00:30.000Z");
    },
  );

  it("TCS-017: cannot be measured in another timer run", async () => {
    const session = await signedIn();

    expect(workOutLoadTime({ ...session, timerRun: "another-run" })).toBeNull();
  });

  it.each(["serverTime", "timerRun", "receivedAt"] as const)(
    "TCS-017: cannot be measured when %s is missing",
    async (field) => {
      const session = await signedIn();

      expect(workOutLoadTime({ ...session, [field]: undefined })).toBeNull();
    },
  );

  it.each([
    ["serverTime", "2027-02-30T10:00:00Z"],
    ["serverTime", "2027-01-04"],
    ["serverTime", 1],
    ["receivedAt", "12.5"],
    ["receivedAt", "-1"],
    ["receivedAt", ""],
    ["receivedAt", 500],
    ["receivedAt", "999999999999999999"],
  ])("TCS-017: cannot be measured when %s is %j", async (field, value) => {
    const session = await signedIn();

    expect(workOutLoadTime({ ...session, [field]: value })).toBeNull();
  });

  it("TCS-017: is measured from the newest reply", async () => {
    await signedIn();
    timer += 30n * SECOND;
    await updateSessionTime("2027-01-04T10:00:31Z", process.hrtime.bigint());
    timer += 2n * SECOND;

    expect(workOutLoadTime((await readSession()) as Session)).toBe("2027-01-04T10:00:33.000Z");
  });

  it("TCS-069: is measured after a reload and cannot be after a server restart", async () => {
    await signedIn();
    timer += 5n * SECOND;

    expect(workOutLoadTime((await readSession()) as Session)).toBe("2027-01-04T10:00:05.000Z");

    // A restart is a new process: nothing held on globalThis survives it.
    delete (globalThis as Record<symbol, unknown>)[Symbol.for(TIMER_RUN_KEY)];
    vi.resetModules();
    const restarted = await import("@/lib/session");

    const session = await restarted.readSession();
    expect(session?.token).toBe("example-token");
    expect(restarted.workOutLoadTime(session as Session)).toBeNull();
  });

  it("TCS-069: every module instance of one process reads the same timer run", async () => {
    const session = await signedIn();
    vi.resetModules();
    const again = await import("@/lib/session");

    expect(again.workOutLoadTime(session)).toBe("2027-01-04T10:00:00.000Z");
  });
});

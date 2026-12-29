import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mapSignInStatus } from "@/lib/bff";
import { logRequestError, logRequestStart, logRequestSuccess } from "@/lib/bff-logging";
import { createApiLogger } from "@/lib/logging";
import { upstreamFetch } from "@/lib/upstream-fetch";

const SERVER_TIME = "2027-01-04T10:00:00Z";
const LOGIN = "/api/v1/auth/login";
const credentials = { username: "distinct-username-91", password: "distinct-password-37" };
const TOKEN = "distinct-token-58";

const fetchMock = vi.fn<typeof fetch>();
let logged = "";

beforeEach(() => {
  logged = "";
  vi.stubEnv("MK47APP_API_BASE_URL", "http://api.example.test/prefix/");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    logged += String(chunk);
    return true;
  });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function signIn() {
  return upstreamFetch(LOGIN, { method: "POST", body: credentials });
}

/** A fetch that never answers, and fails only when the caller gives up. */
function silent(_: unknown, init?: RequestInit): Promise<Response> {
  return new Promise((_, reject) => {
    init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });
}

describe("upstreamFetch", () => {
  it("sends JSON to the base address, keeping its path prefix", async () => {
    fetchMock.mockResolvedValue(Response.json({}));

    await upstreamFetch("/api/v1/offers", { method: "POST", body: { a: 1 }, token: TOKEN });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.example.test/prefix/api/v1/offers");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe('{"a":1}');
    expect(init?.cache).toBe("no-store");
    expect(init?.redirect).toBe("manual");
    const headers = new Headers(init?.headers);
    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.get("authorization")).toBe(`Bearer ${TOKEN}`);
  });

  it.each([
    ["200 without a token", 200, { server_time: SERVER_TIME }],
    ["200 without server_time", 200, { token: TOKEN }],
    ["200 with a server_time that is not valid", 200, { token: TOKEN, server_time: "soon" }],
    ["403", 403, {}],
    ["422 with INVALID_REQUEST", 422, { problems: [{ code: "INVALID_REQUEST" }] }],
    ["500", 500, {}],
  ])("TCS-003: hands back a sign-in reply of %s as it is", async (_, status, body) => {
    fetchMock.mockResolvedValue(Response.json(body, { status }));

    await expect(signIn()).resolves.toMatchObject({ reached: true, status, body });
  });

  it("TCS-003: hands back a reply that cannot be read without a body", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }));

    await expect(signIn()).resolves.toMatchObject({
      reached: true,
      status: 200,
      body: undefined,
      serverTime: undefined,
    });
  });

  it.each([200, 401, 500])("TCS-065: reads a valid server_time from a %i reply", async (status) => {
    fetchMock.mockResolvedValue(Response.json({ server_time: SERVER_TIME }, { status }));

    await expect(signIn()).resolves.toMatchObject({ serverTime: SERVER_TIME });
  });

  it.each([{}, { server_time: "soon" }, { server_time: 5 }, null, []])(
    "TCS-065: reads no server_time from the 401 body %j",
    async (body) => {
      fetchMock.mockResolvedValue(Response.json(body, { status: 401 }));

      await expect(signIn()).resolves.toMatchObject({ serverTime: undefined });
    },
  );

  it("TCS-069: notes the server timer's reading when the reply arrived", async () => {
    vi.spyOn(process.hrtime, "bigint").mockReturnValue(123n);
    fetchMock.mockResolvedValue(Response.json({ server_time: SERVER_TIME }));

    await expect(signIn()).resolves.toMatchObject({ receivedAt: 123n });
  });

  it("TCS-003: a sign-in reply of 422 with INVALID_REQUEST is answered 502", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ problems: [{ code: "INVALID_REQUEST" }] }, { status: 422 }),
    );

    const result = await signIn();

    expect(result.reached && mapSignInStatus(result.status)).toBe(502);
  });

  it("TCS-017: reads the server timer after the reply arrived, not before the call", async () => {
    let reading = 100n;
    vi.spyOn(process.hrtime, "bigint").mockImplementation(() => reading);
    fetchMock.mockImplementation(async () => {
      reading = 200n;
      return Response.json({ server_time: SERVER_TIME });
    });

    await expect(signIn()).resolves.toMatchObject({ receivedAt: 200n });
  });

  it("answers not reached when mk47app-api is unreachable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(signIn()).resolves.toEqual({ reached: false });
  });

  it("gives up 10 seconds after the call when no reply arrives", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(silent);
    const done = vi.fn();
    void signIn().then(done);

    await vi.advanceTimersByTimeAsync(9_999);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalledWith({ reached: false });
  });

  it("counts a body that is still arriving at 10 seconds as not reached", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(async (_, init) => {
      const body = new ReadableStream({
        start(controller) {
          init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
        },
      });
      return new Response(body);
    });
    const result = signIn();

    await vi.advanceTimersByTimeAsync(10_000);

    await expect(result).resolves.toEqual({ reached: false });
  });
});

describe("logs", () => {
  async function signInAndLog() {
    const logger = createApiLogger("POST", "http://console.test/api/auth/login?x=1", "corr-1");
    const startTime = logRequestStart(logger);
    const result = await signIn();
    if (result.reached && result.status === 200 && result.body !== undefined) {
      logRequestSuccess(logger, startTime, 200);
    } else {
      // The worst an error can carry: the reply or the request in its message.
      const error = new SyntaxError(`${TOKEN} ${credentials.password} ${credentials.username}`);
      logRequestError(logger, startTime, error, 502);
    }
  }

  it.each([
    ["success", () => Response.json({ token: TOKEN, server_time: SERVER_TIME })],
    ["401", () => Response.json({ server_time: SERVER_TIME }, { status: 401 })],
    ["an unreadable reply", () => new Response(`${TOKEN} ${credentials.password}`)],
    [
      "unreachable",
      () => {
        throw new TypeError(`fetch failed ${credentials.password} ${TOKEN}`);
      },
    ],
  ])("TCS-070: sign-in %s logs no username, password, token or user id", async (_, reply) => {
    fetchMock.mockImplementation(async () => reply());

    await signInAndLog();

    expect(logged).toContain("/api/auth/login");
    expect(logged).toContain(LOGIN);
    expect(logged).not.toContain(credentials.password);
    expect(logged).not.toContain(credentials.username);
    expect(logged).not.toContain(TOKEN);
    expect(logged).not.toMatch(/userId/i);
    expect(logged).not.toContain("api.example.test");
    expect(logged).not.toContain("?x=1");
  });

  it("writes errors but no request or upstream lines when those are switched off", async () => {
    vi.stubEnv("LOG_REQUESTS", "false");
    vi.stubEnv("LOG_UPSTREAM_CALLS", "false");
    fetchMock.mockResolvedValue(Response.json({}, { status: 500 }));

    await signInAndLog();

    expect(logged.trim().split("\n")).toHaveLength(1);
    expect(logged).toContain('"errorName":"SyntaxError"');
  });

  it("writes no request lines when inbound logging is switched off", () => {
    vi.stubEnv("LOG_API_INBOUND", "false");
    const logger = createApiLogger("GET", "/api/auth/login");

    logRequestSuccess(logger, logRequestStart(logger), 200);

    expect(logged).toBe("");
  });
});

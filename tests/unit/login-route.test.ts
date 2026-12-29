import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/auth/login/route";
import { LoginForm, submitSignIn } from "@/components/auth/login-form";
import {
  createOfferSession,
  OfferSessionProvider,
} from "@/components/offer/offer-session-provider";
import auth from "@/data/locales/en/auth.json";
import { SERVER_TIME_HEADER, SESSION_COOKIE_NAME, TIMER_RUN_KEY } from "@/lib/constants";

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

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const SERVER_TIME = "2027-01-04T10:00:00.123456+05:30";
const BASE = "http://api.example.test";
const TOKEN = "distinct-token-58";
const credentials = { username: " distinct-username-91 ", password: "distinct-password-37" };

const upstream = vi.fn<typeof fetch>();
let logged = "";

beforeEach(() => {
  jar.clear();
  set.mockClear();
  push.mockClear();
  upstream.mockReset();
  logged = "";
  vi.stubEnv("MK47APP_API_BASE_URL", BASE);
  // The screen's relative call reaches the route; every other call is mk47app-api's.
  vi.stubGlobal("fetch", (input: string, init?: RequestInit) =>
    input === "/api/auth/login"
      ? POST(new Request(`http://console.test${input}`, init))
      : upstream(input, init),
  );
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    logged += String(chunk);
    return true;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function reply(status: number, body: unknown): void {
  upstream.mockImplementation(async () => Response.json(body, { status }));
}

function call(body: string = JSON.stringify(credentials)): Promise<Response> {
  return POST(
    new Request("http://console.test/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  );
}

/** Submits the login screen's form and says what the person is left with. */
async function submit(entered = credentials) {
  const session = createOfferSession();
  // What the screen is told to do with MSG-07, in order. The last one stands.
  const showRefused = vi.fn<(refused: boolean) => void>();
  const signedIn = await submitSignIn(entered, session, { push }, showRefused);
  return { signedIn, session, shown: showRefused.mock.calls.map(([refused]) => refused) };
}

async function expectRefusedOnScreen(): Promise<void> {
  const { signedIn, shown } = await submit();
  expect(signedIn).toBe(false);
  expect(shown).toEqual([false, true]);
  expect(push).not.toHaveBeenCalled();
}

async function expectError(response: Response, status: number): Promise<void> {
  expect(response.status).toBe(status);
  const body = (await response.json()) as Record<string, unknown>;
  expect(Object.keys(body)).toEqual(["error"]);
  expect(typeof body.error).toBe("string");
}

describe("sign-in succeeds", () => {
  beforeEach(() => reply(200, { token: TOKEN, server_time: SERVER_TIME }));

  it("TCS-001: answers 200 {} with x-server-time unchanged and passes the entry on", async () => {
    const response = await call();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({});
    expect(response.headers.get(SERVER_TIME_HEADER)).toBe(SERVER_TIME);
    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toEqual(credentials);
  });

  it("TCS-001: the screen goes to the offer screen, holding the time and no MSG-07", async () => {
    const { signedIn, session, shown } = await submit();

    expect(signedIn).toBe(true);
    expect(shown).toEqual([false]);
    expect(push).toHaveBeenCalledWith("/offers/new");
    expect(session.signInRefused()).toBe(false);
    expect(session.heldTime()?.serverTime).toBe(SERVER_TIME);
  });

  it("TCS-001: a sign-in clears the MSG-07 a refused token left", async () => {
    const session = createOfferSession();
    session.requireSignIn();

    await submitSignIn(credentials, session, { push }, vi.fn());

    expect(session.signInRefused()).toBe(false);
  });

  it.each([
    ["production", true],
    ["development", false],
  ])("TCS-010: in a %s run sets the session cookie as required", async (mode, secure) => {
    vi.stubEnv("NODE_ENV", mode);

    await call();

    expect(set).toHaveBeenCalledTimes(1);
    const [name, , options] = set.mock.calls[0];
    expect(name).toBe(SESSION_COOKIE_NAME);
    expect(options).toEqual({ httpOnly: true, sameSite: "strict", secure, path: "/" });
  });

  it("TCS-068: the token is in no reply body or reply header", async () => {
    const response = await call();

    expect(await response.text()).not.toContain(TOKEN);
    expect(JSON.stringify([...response.headers])).not.toContain(TOKEN);
    expect(jar.get(SESSION_COOKIE_NAME)).toContain(TOKEN);
    expect(set.mock.calls[0][2].httpOnly).toBe(true);
  });

  it.each([
    [BASE, `${BASE}/api/v1/auth/login`],
    [`${BASE}/prefix/`, `${BASE}/prefix/api/v1/auth/login`],
  ])("TCS-071: with base %s posts JSON to %s", async (base, url) => {
    vi.stubEnv("MK47APP_API_BASE_URL", base);

    await call();

    const [sentTo, init] = upstream.mock.calls[0];
    expect(sentTo).toBe(url);
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("content-type")).toBe("application/json");
    expect(JSON.parse(String(init?.body))).toEqual(credentials);
  });

  it("TCS-071: passes on username and password only", async () => {
    await call(JSON.stringify({ ...credentials, extra: "x" }));

    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toEqual(credentials);
  });

  it("TCS-001: the screen sends its entry to the route as JSON", async () => {
    const sent = vi.fn<typeof fetch>(async () => Response.json({}));
    vi.stubGlobal("fetch", sent);

    await submit();

    const [url, init] = sent.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("content-type")).toBe("application/json");
    expect(JSON.parse(String(init?.body))).toEqual(credentials);
  });
});

describe("sign-in does not succeed", () => {
  it("TCS-002: a wrong password is answered 401, then an unreadable reply 502", async () => {
    reply(401, { server_time: SERVER_TIME });
    await expectError(await call(), 401);
    await expectRefusedOnScreen();

    upstream.mockImplementation(async () => new Response("<html>"));
    await expectError(await call(), 502);
    await expectRefusedOnScreen();

    expect(set).not.toHaveBeenCalled();
  });

  it.each([
    ["200 without a token", 200, { server_time: SERVER_TIME }],
    ["200 without server_time", 200, { token: TOKEN }],
    ["200 with a server_time that is not valid", 200, { token: TOKEN, server_time: "soon" }],
    ["200 with a body of null", 200, null],
    ["201", 201, { token: TOKEN, server_time: SERVER_TIME }],
    ["403", 403, {}],
    ["422 with INVALID_REQUEST", 422, { problems: [{ code: "INVALID_REQUEST" }] }],
    ["500", 500, {}],
    ["503", 503, {}],
  ])("TCS-003: a reply of %s is answered 502 and sets no session", async (_, status, body) => {
    reply(status, body);

    await expectError(await call(), 502);
    await expectRefusedOnScreen();
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-003: a missing address setting is answered 502, not thrown", async () => {
    vi.stubEnv("MK47APP_API_BASE_URL", "");

    await expectError(await call(), 502);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("TCS-004: unreachable is answered 504 without x-server-time", async () => {
    upstream.mockRejectedValue(new TypeError("fetch failed"));

    const response = await call();

    expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
    await expectError(response, 504);
    await expectRefusedOnScreen();
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-004: no reply is answered 504 at 10 seconds", async () => {
    vi.useFakeTimers();
    upstream.mockImplementation(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    );
    const done = vi.fn<(response: Response) => void>();
    void call().then(done);

    await vi.advanceTimersByTimeAsync(9_999);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);

    expect(done).toHaveBeenCalledTimes(1);
    const response = done.mock.calls[0][0];
    expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
    await expectError(response, 504);
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-004: the screen is refused when the route cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    await expectRefusedOnScreen();
  });

  it.each(["not json", "", "{"])(
    "TCS-005: the body %j is answered 400 and nothing is called",
    async (body) => {
      await expectError(await call(body), 400);
      expect(upstream).not.toHaveBeenCalled();
      expect(set).not.toHaveBeenCalled();
    },
  );

  it("TCS-005: the screen is refused when the route answers 400", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => Response.json({ error: "x" }, { status: 400 })),
    );

    await expectRefusedOnScreen();
  });

  it.each([
    undefined,
    "text/plain",
    "application/x-www-form-urlencoded",
    "multipart/form-data; boundary=x",
    "text/plain; a=application/json",
  ])("TCS-005: a body sent as %s is answered 400 and nothing is called", async (type) => {
    reply(200, { token: TOKEN, server_time: SERVER_TIME });
    const request = new Request("http://console.test/api/auth/login", {
      method: "POST",
      body: new TextEncoder().encode(JSON.stringify(credentials)),
      headers: type ? { "content-type": type } : {},
    });
    expect(request.headers.get("content-type")).toBe(type ?? null);

    await expectError(await POST(request), 400);
    expect(upstream).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-005: a JSON content type with a parameter is accepted", async () => {
    reply(200, { token: TOKEN, server_time: SERVER_TIME });

    const response = await POST(
      new Request("http://console.test/api/auth/login", {
        method: "POST",
        headers: { "content-type": "Application/JSON; charset=utf-8" },
        body: JSON.stringify(credentials),
      }),
    );

    expect(response.status).toBe(200);
  });

  it("TCS-006: empty fields are sent as they are and refused", async () => {
    reply(401, { server_time: SERVER_TIME });

    const { signedIn, shown } = await submit({ username: "", password: "" });

    expect(signedIn).toBe(false);
    expect(shown).toEqual([false, true]);
    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toEqual({
      username: "",
      password: "",
    });
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-006: the form lets empty fields be submitted", () => {
    const html = renderForm(createOfferSession());

    expect(html).not.toContain("required");
    expect(html).toContain('type="submit"');
  });

  it.each([200, 401, 500])(
    "TCS-065: a %i reply with a server_time carries it unchanged",
    async (status) => {
      reply(status, { token: status === 200 ? TOKEN : undefined, server_time: SERVER_TIME });

      const response = await call();

      expect(response.headers.get(SERVER_TIME_HEADER)).toBe(SERVER_TIME);
      expect(set).toHaveBeenCalledTimes(status === 200 ? 1 : 0);
    },
  );

  it.each([{}, { server_time: "soon" }])(
    "TCS-065: a 401 with the body %j carries no x-server-time",
    async (body) => {
      reply(401, body);

      const response = await call();

      expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
      expect(set).not.toHaveBeenCalled();
    },
  );
});

describe("a refused sign-in with a session", () => {
  const LATER = "2027-01-04T10:05:00Z";
  const held = () => JSON.parse(String(jar.get(SESSION_COOKIE_NAME))) as Record<string, string>;

  beforeEach(async () => {
    reply(200, { token: TOKEN, server_time: SERVER_TIME });
    await call();
    set.mockClear();
  });

  it.each([
    [401, 401],
    [500, 502],
  ])("TCS-065: a %i reply with a server_time renews the time pair", async (status, answered) => {
    const before = held();
    reply(status, { server_time: LATER });

    await expectError(await call(), answered);

    expect(set).toHaveBeenCalledTimes(1);
    expect(held()).toMatchObject({ token: TOKEN, serverTime: LATER, timerRun: before.timerRun });
    expect(BigInt(held().receivedAt)).toBeGreaterThan(BigInt(before.receivedAt));
  });

  it.each([{}, { server_time: "soon" }])(
    "TCS-065: a 401 with the body %j leaves the session as it was",
    async (body) => {
      reply(401, body);

      await call();

      expect(set).not.toHaveBeenCalled();
    },
  );

  it("TCS-069: after a restart a refused sign-in does not make the time measurable", async () => {
    delete (globalThis as Record<symbol, unknown>)[Symbol.for(TIMER_RUN_KEY)];
    reply(401, { server_time: LATER });

    await expectError(await call(), 401);

    expect(set).not.toHaveBeenCalled();
  });
});

function renderForm(session: ReturnType<typeof createOfferSession>): string {
  return renderToStaticMarkup(
    createElement(OfferSessionProvider, { session }, createElement(LoginForm)),
  );
}

describe("the login screen", () => {
  it("TCS-002: shows MSG-07 when the open page was refused, and keeps the form", () => {
    const session = createOfferSession();
    session.requireSignIn();

    const html = renderForm(session);

    expect(html).toContain(auth.errors.cannotRecord);
    expect(html).toContain('type="password"');
  });

  it("TCS-001: shows no MSG-07 otherwise, and submits by POST before scripts run", () => {
    const html = renderForm(createOfferSession());

    expect(html).not.toContain(auth.errors.cannotRecord);
    expect(html).toContain('method="post"');
  });
});

describe("logs", () => {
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
  ])("TCS-070: sign-in %s logs no password, token or user id", async (_, answer) => {
    upstream.mockImplementation(async () => answer());

    await call();

    expect(logged).toContain("/api/auth/login");
    expect(logged).toContain("request started");
    expect(logged).not.toContain(credentials.password);
    expect(logged).not.toContain(credentials.username.trim());
    expect(logged).not.toContain(TOKEN);
    expect(logged).not.toMatch(/userId/i);
    expect(logged).not.toContain("api.example.test");
  });
});

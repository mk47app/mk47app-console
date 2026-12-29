import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as route from "@/app/api/mk47app-api/offers/route";
import { createOfferSession } from "@/components/offer/offer-session-provider";
import { authFetch } from "@/lib/auth-fetch";
import { SERVER_TIME_HEADER, SESSION_COOKIE_NAME, TIMER_RUN_KEY } from "@/lib/constants";
import { readSession, startSession, workOutLoadTime, type Session } from "@/lib/session";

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

const BASE = "http://api.example.test";
const TOKEN = "distinct-token-64";
/** The time of the sign-in, and a later one carried by a reply to a record ask. */
const SIGNED_IN_AT = "2027-01-04T10:00:00Z";
const LATER = "2027-01-04T15:35:00.123456+05:30";
const SECOND = 1_000_000_000n;
const ROUTE = "/api/mk47app-api/offers";

const offer = {
  attempt_id: "3f2b8c1a-9d4e-4b7a-8c21-5e6f7a8b9c0d",
  keep_by: "2027-01-04T10:00:38Z",
  shop: "Test Shop",
  items: "Rice 5 kg bag",
  price_or_discount: "10% off",
  conditions: "One per customer",
  start_date: "2027-01-05",
  end_date: "2027-01-12",
  stock_statements: ["while_stock_lasts"],
  shop_agreement_confirmed: true,
};

const upstream = vi.fn<typeof fetch>();
let logged = "";
let timer = 0n;

beforeEach(async () => {
  jar.clear();
  upstream.mockReset();
  logged = "";
  timer = 500n * SECOND;
  vi.stubEnv("MK47APP_API_BASE_URL", BASE);
  vi.stubGlobal("fetch", upstream);
  vi.spyOn(process.hrtime, "bigint").mockImplementation(() => timer);
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    logged += String(chunk);
    return true;
  });
  await startSession(TOKEN, SIGNED_IN_AT, timer);
  set.mockClear();
  timer += 20n * SECOND;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** What mk47app-api answers: a string is sent as it is, anything else as JSON. */
function answers(status: number, body: unknown): void {
  upstream.mockImplementation(async () =>
    typeof body === "string" ? new Response(body, { status }) : Response.json(body, { status }),
  );
}

const recorded = (serverTime?: string) => ({
  outcome: "recorded",
  problems: [],
  server_time: serverTime,
});

const refused = (codes: (string | { code: string; part?: string })[], serverTime?: string) => ({
  outcome: "refused",
  problems: codes.map((code) => (typeof code === "string" ? { code } : code)),
  server_time: serverTime,
});

function request(body: string, headers: Record<string, string> = {}): Request {
  return new Request(`http://console.test${ROUTE}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

function call(body: unknown = offer, headers?: Record<string, string>): Promise<Response> {
  return route.POST(request(JSON.stringify(body), headers));
}

/** The body and headers of the one call made to mk47app-api. */
function sent() {
  expect(upstream).toHaveBeenCalledTimes(1);
  const [url, init] = upstream.mock.calls[0];
  return {
    url,
    method: init?.method,
    headers: new Headers(init?.headers),
    body: JSON.parse(String(init?.body)) as Record<string, unknown>,
  };
}

async function expectError(response: Response, status: number): Promise<void> {
  expect(response.status).toBe(status);
  const body = (await response.json()) as Record<string, unknown>;
  expect(Object.keys(body)).toEqual(["error"]);
  expect(typeof body.error).toBe("string");
  expect(body.error).not.toMatch(/^(auth|common)\./);
}

async function expectRefused(response: Response, problems: unknown[]): Promise<void> {
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ outcome: "refused", problems });
}

const session = async () => (await readSession()) as Session;

/** What a load of the offer screen would work out, `seconds` after now. */
async function loadTimeAfter(seconds: bigint): Promise<string | null> {
  timer += seconds * SECOND;
  return workOutLoadTime(await session());
}

const plusSeconds = (time: string, seconds: number) =>
  new Date(Date.parse(time) + seconds * 1000).toISOString();

describe("without a session", () => {
  beforeEach(() => jar.clear());

  it("TCS-007: answers 401 and calls nothing", async () => {
    answers(200, recorded(LATER));

    const response = await call();

    expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
    await expectError(response, 401);
    expect(upstream).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it("TCS-007: answers 401, not 400, to a body that is not JSON", async () => {
    await expectError(await route.POST(request("{")), 401);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("TCS-008: a caller's own Authorization header is not a sign-in", async () => {
    answers(200, recorded(LATER));

    await expectError(await call(offer, { authorization: `Bearer ${TOKEN}` }), 401);
    expect(upstream).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});

describe("what is sent to mk47app-api", () => {
  it.each([
    ["recorded", 200, recorded(LATER), 200],
    ["refused", 422, refused(["UNKNOWN_SHOP"], LATER), 200],
    ["an error", 503, { outcome: "failed", server_time: LATER }, 503],
  ])(
    "TCS-011: carries the session's token and no reply (%s) holds it",
    async (_, status, body, answered) => {
      answers(status, body);

      const response = await call(offer, { authorization: "Bearer the-callers-own" });

      expect(response.status).toBe(answered);
      expect(sent().headers.get("authorization")).toBe(`Bearer ${TOKEN}`);
      expect(await response.text()).not.toContain(TOKEN);
      expect(JSON.stringify([...response.headers])).not.toContain(TOKEN);
      expect(Object.keys(sent().body).sort()).toEqual(Object.keys(offer).sort());
    },
  );

  it("TCS-024: sends the ten contract fields with identical values and no other", async () => {
    const text = `  <b>"&'</b>\r\n\tचावल 米 ${"x".repeat(5000)}  `;
    const stated = {
      ...offer,
      shop: text,
      items: text,
      price_or_discount: text,
      conditions: text,
    };
    answers(200, recorded(LATER));

    await call({ ...stated, extra: "x", user: "someone" });

    expect(sent().body).toEqual(stated);
  });

  it.each([
    [BASE, `${BASE}/api/v1/offers`, "while_stock_lasts"],
    [`${BASE}/prefix/`, `${BASE}/prefix/api/v1/offers`, "held_until_end_date"],
  ])("TCS-072: with base %s posts JSON to %s", async (base, url, statement) => {
    vi.stubEnv("MK47APP_API_BASE_URL", base);
    answers(200, recorded(LATER));

    await call({ ...offer, stock_statements: [statement] });

    expect(sent().url).toBe(url);
    expect(sent().method).toBe("POST");
    expect(sent().headers.get("content-type")).toBe("application/json");
    expect(sent().headers.get("authorization")).toBe(`Bearer ${TOKEN}`);
    expect(sent().body).toEqual({ ...offer, stock_statements: [statement] });
  });

  const DATES = ["05/01/2027", "2027-1-5", "2027-01-05T00:00:00Z", "2027-02-31"];
  it.each(["start_date", "end_date"].flatMap((part) => DATES.map((value) => [part, value])))(
    "TCS-075: passes %s %s on unchanged and answers the refusal",
    async (part, value) => {
      answers(422, refused([{ code: "MISSING_PART", part }], LATER));

      await expectRefused(await call({ ...offer, [part]: value }), [
        { code: "MISSING_PART", part },
      ]);

      expect(sent().body[part]).toBe(value);
    },
  );

  it.each(["start_date", "end_date"].flatMap((part) => [20270105, null].map((v) => [part, v])))(
    "TCS-085: passes %s %j on unchanged and answers 422",
    async (part, value) => {
      answers(422, refused(["INVALID_REQUEST"], LATER));

      await expectError(await call({ ...offer, [String(part)]: value }), 422);

      expect(sent().body[String(part)]).toBe(value);
    },
  );
});

describe("a body that is not JSON", () => {
  it.each(["not json", "", "{"])(
    "TCS-048: %j is answered 400 and nothing is called",
    async (body) => {
      await expectError(await route.POST(request(body)), 400);
      expect(upstream).not.toHaveBeenCalled();
    },
  );

  it.each(["text/plain", "application/x-www-form-urlencoded", "text/plain; a=application/json"])(
    "TCS-048: a body sent as %s is answered 400 and nothing is called",
    async (type) => {
      answers(200, recorded(LATER));

      await expectError(await call(offer, { "content-type": type }), 400);
      expect(upstream).not.toHaveBeenCalled();
    },
  );

  it.each([null, [], "text", 7])(
    "TCS-048: the JSON %j is left to mk47app-api to judge",
    async (body) => {
      answers(422, refused(["INVALID_REQUEST"], LATER));

      await expectError(await call(body), 422);
      expect(sent().body).toEqual({});
    },
  );
});

describe("replies", () => {
  it("TCS-023: a recorded offer answers 200 recorded with no problems", async () => {
    answers(200, { ...recorded(LATER), attempt_id: offer.attempt_id });

    const response = await call();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ outcome: "recorded", problems: [] });
    expect(sent().body).toEqual(offer);
  });

  it.each([
    ["no outcome", { server_time: LATER }],
    ["the outcome refused", { outcome: "refused", problems: [], server_time: LATER }],
    ["another outcome", { outcome: "Recorded", server_time: LATER }],
    ["a body of null", null],
  ])("TCS-026: a 200 with %s is answered 502", async (_, body) => {
    answers(200, body);

    await expectError(await call(), 502);
  });

  it("TCS-032: several problems are answered 200 refused with every code and part", async () => {
    const problems = [
      { code: "MISSING_PART", part: "conditions" },
      { code: "UNKNOWN_SHOP" },
      { code: "END_BEFORE_START" },
      { code: "AGREEMENT_NOT_CONFIRMED" },
    ];
    answers(422, refused(problems, LATER));

    await expectRefused(await call(), problems);
  });

  it("TCS-032: every part and the end date rule are passed on, and nothing else", async () => {
    const parts = [
      "shop",
      "items",
      "price_or_discount",
      "conditions",
      "start_date",
      "end_date",
      "stock_statements",
    ];
    const problems = [
      ...parts.map((part) => ({ code: "MISSING_PART", part })),
      { code: "END_DATE_PAST" },
    ];
    answers(422, {
      ...refused([]),
      problems: problems.map((problem) => ({ ...problem, detail: "internal" })),
      trace: "internal",
    });

    await expectRefused(await call(), problems);
  });

  it("TCS-036: a code outside the closed list is left out beside a known one", async () => {
    answers(422, {
      outcome: "refused",
      problems: [{ code: "SHOP_CLOSED", part: "shop" }, { code: "UNKNOWN_SHOP" }, null],
    });

    await expectRefused(await call(), [{ code: "UNKNOWN_SHOP" }]);
  });

  it.each([
    ["only unknown codes", refused(["SHOP_CLOSED", "UNAUTHORIZED"], LATER)],
    ["an empty problem list", refused([], LATER)],
    ["no problem list", { outcome: "refused", server_time: LATER }],
    ["a body that cannot be read", "<html>"],
  ])("TCS-037: a 422 with %s is answered 502", async (_, body) => {
    answers(422, body);

    await expectError(await call(), 502);
  });

  it.each([
    ["503", 503, { outcome: "failed" }, 503],
    ["503 that cannot be read", 503, "<html>", 503],
    ["401", 401, { problems: [{ code: "UNAUTHORIZED" }] }, 401],
    ["500", 500, {}, 502],
    ["409", 409, {}, 502],
    ["201 with outcome recorded", 201, recorded(), 502],
    ["500 with outcome recorded", 500, recorded(), 502],
    ["200 that cannot be read", 200, "<html>", 502],
  ])("TCS-045: a %s is answered as an error, asked once", async (_, status, body, answered) => {
    answers(status, body);

    await expectError(await call(), answered);

    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("TCS-045: unreachable is answered 504, asked once", async () => {
    upstream.mockRejectedValue(new TypeError("fetch failed"));

    await expectError(await call(), 504);

    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("TCS-045: a missing address setting is answered 502, not thrown", async () => {
    vi.stubEnv("MK47APP_API_BASE_URL", "");

    await expectError(await call(), 502);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("TCS-044: no reply is answered 504 at 10 seconds and not asked again", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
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
    await expectError(done.mock.calls[0][0], 504);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("TCS-058: answers 422 to INVALID_REQUEST only", async () => {
    answers(422, refused(["INVALID_REQUEST"], LATER));
    await expectError(await call(), 422);

    answers(422, refused(["MISSING_PART", "UNKNOWN_SHOP"], LATER));
    expect((await call()).status).toBe(200);

    for (const status of [400, 401, 403, 404, 409, 422, 429, 500, 502, 503, 504]) {
      answers(status, status === 422 ? "<html>" : refused(["INVALID_REQUEST"], LATER));
      if (status !== 422) expect((await call()).status).not.toBe(422);
      else await expectError(await call(), 502);
    }
  });

  it.each([
    ["first", ["INVALID_REQUEST", "UNKNOWN_SHOP", "MISSING_PART"]],
    ["last", ["UNKNOWN_SHOP", "MISSING_PART", "INVALID_REQUEST"]],
  ])("TCS-084: INVALID_REQUEST %s among other problems is answered 422", async (_, codes) => {
    answers(422, refused(codes, LATER));

    await expectError(await call(), 422);
  });
});

describe("time from mk47app-api", () => {
  const RUNS: [string, number, object, number][] = [
    ["recorded", 200, recorded(), 200],
    ["refused", 422, refused(["UNKNOWN_SHOP"]), 200],
    ["INVALID_REQUEST", 422, refused(["INVALID_REQUEST"]), 422],
    ["401", 401, refused(["UNAUTHORIZED"]), 401],
    ["503", 503, { outcome: "failed" }, 503],
    ["500", 500, {}, 502],
    ["200 without outcome recorded", 200, {}, 502],
    ["a refusal with no known problem", 422, refused([]), 502],
  ];

  it.each(RUNS)(
    "TCS-012: %s carries x-server-time unchanged and renews the time pair",
    async (_, status, body, answered) => {
      answers(status, { ...body, server_time: LATER });

      const response = await call();

      expect(response.status).toBe(answered);
      expect(response.headers.get(SERVER_TIME_HEADER)).toBe(LATER);
      expect(set).toHaveBeenCalledTimes(1);
      expect(await session()).toMatchObject({ token: TOKEN, serverTime: LATER });
      expect(await loadTimeAfter(7n)).toBe(plusSeconds(LATER, 7));
    },
  );

  it.each(
    [undefined, "soon", "2027-02-31T10:00:00Z"].flatMap((serverTime) =>
      RUNS.slice(0, 6).map((run) => [run[0], String(serverTime), ...run.slice(1), serverTime]),
    ),
  )(
    "TCS-013: %s with server_time %s has no header and keeps the time pair",
    async (_, __, status, body, answered, serverTime) => {
      answers(status as number, { ...(body as object), server_time: serverTime });

      const response = await call();

      expect(response.status).toBe(answered);
      expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
      expect(set).not.toHaveBeenCalled();
      expect(await loadTimeAfter(7n)).toBe(plusSeconds(SIGNED_IN_AT, 27));
    },
  );

  it("TCS-013: unreachable has no header and keeps the time pair", async () => {
    upstream.mockRejectedValue(new TypeError("fetch failed"));

    const response = await call();

    expect(response.headers.get(SERVER_TIME_HEADER)).toBeNull();
    expect(set).not.toHaveBeenCalled();
    expect(await loadTimeAfter(0n)).toBe(plusSeconds(SIGNED_IN_AT, 20));
  });

  it("TCS-013: the open page keeps the time it held", async () => {
    answers(503, { outcome: "failed" });
    vi.stubGlobal("fetch", (input: string, init?: RequestInit) =>
      input === ROUTE
        ? route.POST(new Request(`http://console.test${input}`, init))
        : upstream(input, init),
    );
    const page = createOfferSession();
    page.holdTime({ serverTime: SIGNED_IN_AT, receivedAt: 1 });
    const post = () =>
      authFetch(
        ROUTE,
        { method: "POST", body: JSON.stringify(offer) },
        { onServerTime: page.holdTime, onUnauthorized: () => {} },
      );

    expect((await post()).status).toBe(503);

    expect(page.heldTime()).toEqual({ serverTime: SIGNED_IN_AT, receivedAt: 1 });
  });

  it("TCS-022: a 503 rewrites the pair, so a later load measures from its time", async () => {
    answers(503, { outcome: "failed", server_time: LATER });

    await call();

    expect(await loadTimeAfter(30n)).toBe(plusSeconds(LATER, 30));
  });

  // A restart is a new process: nothing held on globalThis survives it. An open
  // page still holds its time and may record with the session of the run before.
  it("TCS-022: a session from before a restart is sent, and its pair renewed", async () => {
    delete (globalThis as Record<symbol, unknown>)[Symbol.for(TIMER_RUN_KEY)];
    expect(await loadTimeAfter(0n)).toBeNull();
    answers(503, { outcome: "failed", server_time: LATER });

    await expectError(await call(), 503);

    expect(sent().headers.get("authorization")).toBe(`Bearer ${TOKEN}`);
    expect(await loadTimeAfter(5n)).toBe(plusSeconds(LATER, 5));
  });
});

describe("nothing is read back", () => {
  it("TCS-061: the route has no way to read an offer", async () => {
    answers(200, recorded(LATER));
    await call();
    upstream.mockClear();

    // Next answers 405 to a method the module does not export.
    expect(Object.keys(route)).toEqual(["POST"]);
    expect(upstream).not.toHaveBeenCalled();
  });
});

describe("logs", () => {
  const distinct = {
    attempt_id: "9a1c4e77-0000-4000-8000-distinct0001",
    keep_by: "2027-01-04T10:00:38Z",
    shop: "distinct-shop-11",
    items: "distinct-items-22",
    price_or_discount: "distinct-price-33",
    conditions: "distinct-conditions-44",
    start_date: "2031-03-17",
    end_date: "2031-04-19",
    stock_statements: ["held_until_end_date"],
    shop_agreement_confirmed: true,
  };

  function expectNothingOfTheOffer(): void {
    const values = [
      ...Object.values(distinct)
        .flat()
        .filter((value) => typeof value === "string"),
      TOKEN,
    ];
    for (const value of values) expect(logged).not.toContain(value);
    expect(logged).not.toMatch(
      /attempt_id|shop_agreement|stock_statements|held_until|userId|api\.example/i,
    );
  }

  it("TCS-063: INVALID_REQUEST is logged as an error without content", async () => {
    answers(422, { ...refused(["INVALID_REQUEST"], LATER), echo: distinct });

    await call(distinct);

    const errors = logged
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Record<string, unknown>)
      .filter((line) => line.level === 50);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      path: ROUTE,
      status: 422,
      errorName: "UpstreamInvalidRequest",
    });
    expectNothingOfTheOffer();
  });

  const echo = (status: number, body: object) => () =>
    Response.json({ ...body, echo: { ...distinct, TOKEN } }, { status });

  it.each([
    ["recorded", echo(200, recorded(LATER))],
    ["refused", echo(422, refused(["UNKNOWN_SHOP"], LATER))],
    ["INVALID_REQUEST", echo(422, refused(["INVALID_REQUEST"], LATER))],
    ["401", echo(401, {})],
    ["503", echo(503, {})],
    ["500", echo(500, {})],
    ["unreadable", () => new Response(`${TOKEN} ${distinct.shop}`)],
    [
      "unreachable",
      () => {
        throw new TypeError(`fetch failed ${distinct.shop} ${TOKEN}`);
      },
    ],
  ])("TCS-064: %s logs no part, confirmation, identity or token", async (_, answer) => {
    upstream.mockImplementation(async () => answer());

    await call(distinct);

    expect(logged).toContain(ROUTE);
    expect(logged).toContain("request started");
    expectNothingOfTheOffer();
  });

  it("TCS-064: a body that is not JSON and a call without a session log none", async () => {
    await route.POST(request(`{"shop": ${distinct.shop}`));
    jar.delete(SESSION_COOKIE_NAME);
    await call(distinct);

    expect(logged).toContain("request failed");
    expectNothingOfTheOffer();
  });
});

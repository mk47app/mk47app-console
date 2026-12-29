import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createOfferSession,
  OfferSessionProvider,
  useAuthFetch,
} from "@/components/offer/offer-session-provider";
import { authFetch } from "@/lib/auth-fetch";
import { SERVER_TIME_HEADER } from "@/lib/constants";
import { readServerTime } from "@/lib/server-time";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const S1 = "2027-01-04T10:00:00Z";
const S2 = "2027-01-04T10:00:31Z";

const fetchMock = vi.fn<typeof fetch>();
let now = 0;

beforeEach(() => {
  now = 1_000;
  push.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(performance, "now").mockImplementation(() => now);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function reply(status: number, serverTime?: string): void {
  fetchMock.mockImplementation(async () =>
    Response.json(
      {},
      { status, headers: serverTime ? { [SERVER_TIME_HEADER]: serverTime } : undefined },
    ),
  );
}

function openPageFetch(session: ReturnType<typeof createOfferSession>) {
  let held: ReturnType<typeof useAuthFetch> | undefined;
  function Probe() {
    held = useAuthFetch();
    return null;
  }
  renderToStaticMarkup(createElement(OfferSessionProvider, { session }, createElement(Probe)));
  return held as ReturnType<typeof useAuthFetch>;
}

describe("authFetch on a 401", () => {
  it("TCS-086: hands the reply's time over before the 401 is handled", async () => {
    reply(401, S2);
    const order: string[] = [];

    const response = await authFetch(
      "/api/mk47app-api/offers",
      { method: "POST", body: "{}" },
      {
        onServerTime: (time) => order.push(`time ${time.serverTime} at ${time.receivedAt}`),
        onUnauthorized: () => order.push("401"),
      },
    );

    expect(order).toEqual([`time ${S2} at 1000`, "401"]);
    expect(response.status).toBe(401);
  });

  it("TCS-086: the open page holds the 401 reply's time, then goes to login with MSG-07", async () => {
    const session = createOfferSession();
    session.holdTime({ serverTime: S1, receivedAt: 10 });
    now = 5_000;
    reply(401, S2);
    push.mockImplementation(() => {
      expect(session.heldTime()).toEqual({ serverTime: S2, receivedAt: 5_000 });
    });

    await openPageFetch(session)("/api/mk47app-api/offers", { method: "POST", body: "{}" });

    expect(push).toHaveBeenCalledExactlyOnceWith("/login");
    expect(session.signInRefused()).toBe(true);
    expect(session.heldTime()).toEqual({ serverTime: S2, receivedAt: 5_000 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("TCS-086: a 401 without a time keeps the time held", async () => {
    const session = createOfferSession();
    session.holdTime({ serverTime: S1, receivedAt: 10 });
    reply(401);

    await openPageFetch(session)("/api/mk47app-api/offers");

    expect(session.heldTime()).toEqual({ serverTime: S1, receivedAt: 10 });
  });
});

describe("authFetch otherwise", () => {
  it.each([200, 422, 502, 503, 504])("leaves the person on the screen on a %i", async (status) => {
    const session = createOfferSession();
    reply(status, S2);

    const response = await openPageFetch(session)("/api/mk47app-api/offers");

    expect(response.status).toBe(status);
    expect(push).not.toHaveBeenCalled();
    expect(session.signInRefused()).toBe(false);
    expect(session.heldTime()?.serverTime).toBe(S2);
  });

  it("sends a body as application/json and keeps the caller's request", async () => {
    reply(200);
    const signal = new AbortController().signal;

    await openPageFetch(createOfferSession())("/api/x", { method: "POST", body: "{}", signal });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/x");
    expect(init).toMatchObject({ method: "POST", body: "{}", signal });
    expect(new Headers(init?.headers).get("content-type")).toBe("application/json");
  });

  it("adds no content type to a request without a body", async () => {
    reply(200);

    await openPageFetch(createOfferSession())("/api/x");

    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get("content-type")).toBeNull();
  });
});

describe("the held time", () => {
  it("reads nothing from a reply without x-server-time", () => {
    expect(readServerTime(Response.json({}))).toBeUndefined();
  });

  it("takes a load's time only when none is held, with its own receipt", () => {
    const session = createOfferSession();
    session.holdLoadTime(S1);
    expect(session.heldTime()).toEqual({ serverTime: S1, receivedAt: 1_000 });

    now = 2_000;
    session.holdLoadTime(S2);
    expect(session.heldTime()).toEqual({ serverTime: S1, receivedAt: 1_000 });
  });
});

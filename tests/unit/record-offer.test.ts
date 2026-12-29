import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createOfferSession,
  OfferSessionProvider,
  useOfferState,
  useRecordOffer,
  type OfferSession,
} from "@/components/offer/offer-session-provider";
import { SERVER_TIME_HEADER } from "@/lib/constants";
import type { OfferRequest } from "@/lib/offer-types";
import { recordOffer } from "@/lib/record-offer";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const S0 = "2027-01-04T10:00:00Z";
const S2 = "2027-01-04T11:00:00Z";
const RECORDED = { outcome: "recorded", problems: [] };

const fetchMock = vi.fn<typeof fetch>();
const onUnauthorized = vi.fn();
const onNoTime = vi.fn();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance", "Date"] });
  push.mockReset();
  onUnauthorized.mockReset();
  onNoTime.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function response(status: number, body: unknown = {}, serverTime?: string): Response {
  const headers = serverTime ? { [SERVER_TIME_HEADER]: serverTime } : undefined;
  return typeof body === "string"
    ? new Response(body, { status, headers })
    : Response.json(body, { status, headers });
}

function answer(status: number, body?: unknown, serverTime?: string): void {
  fetchMock.mockImplementation(async () => response(status, body, serverTime));
}

/** A reply the test sends when it likes. It pays no heed to the abort signal. */
function held(): (reply: Response) => void {
  let send: (reply: Response) => void = () => {};
  fetchMock.mockImplementation(() => new Promise((resolve) => (send = resolve)));
  return (reply) => send(reply);
}

function stated(confirmed = true): OfferSession {
  const session = createOfferSession();
  session.holdTime({ serverTime: S0, receivedAt: performance.now() });
  session.offer.setText("shop", "Test Shop");
  session.offer.setText("items", "Basmati rice, 5 kg bag");
  session.offer.setText("price_or_discount", "10% off");
  session.offer.setText("conditions", "No other conditions");
  session.offer.setText("start_date", "2027-01-05");
  session.offer.setText("end_date", "2027-01-12");
  session.offer.setStock("while_stock_lasts", true);
  session.offer.setConfirmed(confirmed);
  return session;
}

function ask(session: OfferSession): Promise<void> {
  return recordOffer({ ...session, onUnauthorized, onNoTime });
}

function sent(call = fetchMock.mock.calls.length - 1): OfferRequest {
  return JSON.parse(String(fetchMock.mock.calls[call][1]?.body)) as OfferRequest;
}

function openPageRecord(session: OfferSession): () => Promise<void> {
  let record: (() => Promise<void>) | undefined;
  function Probe() {
    record = useRecordOffer();
    return null;
  }
  renderToStaticMarkup(createElement(OfferSessionProvider, { session }, createElement(Probe)));
  return record as () => Promise<void>;
}

const outcome = (session: OfferSession) => session.offer.getState().outcome;
const kept = (session: OfferSession) => {
  const { parts, confirmed } = session.offer.getState();
  return { parts, confirmed };
};

describe("the open page", () => {
  it("hands a screen the offer it holds", () => {
    const session = stated();
    let seen: unknown;
    function Probe() {
      seen = useOfferState();
      return null;
    }
    renderToStaticMarkup(createElement(OfferSessionProvider, { session }, createElement(Probe)));

    expect(seen).toBe(session.offer.getState());
  });
});

describe("what is sent", () => {
  it.each(["while_stock_lasts", "held_until_end_date"] as const)(
    "TCS-073: writes the contract's forms with %s",
    async (statement) => {
      const session = stated();
      session.offer.setStock("while_stock_lasts", false);
      session.offer.setStock(statement, true);
      session.offer.setConfirmed(true);
      answer(200, RECORDED);

      await ask(session);

      expect(fetchMock.mock.calls[0][0]).toBe("/api/mk47app-api/offers");
      expect(fetchMock.mock.calls[0][1]?.method).toBe("POST");
      expect(sent()).toEqual({
        attempt_id: expect.stringMatching(/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/),
        keep_by: "2027-01-04T10:00:08Z",
        shop: "Test Shop",
        items: "Basmati rice, 5 kg bag",
        price_or_discount: "10% off",
        conditions: "No other conditions",
        start_date: "2027-01-05",
        end_date: "2027-01-12",
        stock_statements: [statement],
        shop_agreement_confirmed: true,
      });
    },
  );

  it("TCS-025: sends weak input unchanged and waits for the reply", async () => {
    const session = stated();
    session.offer.setText("shop", "   ");
    session.offer.setText("price_or_discount", "abc");
    session.offer.setText("end_date", "2027-01-01");
    session.offer.setConfirmed(true);
    held();

    void ask(session);

    expect(sent()).toMatchObject({ shop: "   ", price_or_discount: "abc", end_date: "2027-01-01" });
    expect(outcome(session)).toEqual({ kind: "waiting" });
  });

  it("TCS-029: sends empty strings and an empty list for unstated parts", async () => {
    const session = createOfferSession();
    session.holdTime({ serverTime: S0, receivedAt: 0 });
    session.offer.setConfirmed(true);
    const problems = [
      "shop",
      "items",
      "price_or_discount",
      "conditions",
      "start_date",
      "end_date",
      "stock_statements",
    ].map((part) => ({ code: "MISSING_PART", part }));
    answer(200, { outcome: "refused", problems });

    await ask(session);

    expect(sent()).toMatchObject({
      shop: "",
      items: "",
      price_or_discount: "",
      conditions: "",
      start_date: "",
      end_date: "",
      stock_statements: [],
    });
    expect(outcome(session)).toEqual({ kind: "refused", problems });
  });

  it("TCS-030: sends both stock statements and shows what is answered", async () => {
    const session = stated();
    session.offer.setStock("held_until_end_date", true);
    session.offer.setConfirmed(true);
    const problems = [{ code: "MISSING_PART", part: "stock_statements" }];
    answer(200, { outcome: "refused", problems });

    await ask(session);

    expect(sent().stock_statements).toEqual(["while_stock_lasts", "held_until_end_date"]);
    expect(outcome(session)).toEqual({ kind: "refused", problems });
  });

  it("TCS-035: sends false with a new identity each time, then true", async () => {
    const session = stated(false);
    const problems = [{ code: "AGREEMENT_NOT_CONFIRMED" }];
    answer(200, { outcome: "refused", problems });

    await ask(session);
    await ask(session);
    expect(outcome(session)).toEqual({ kind: "refused", problems });
    session.offer.setConfirmed(true);
    await ask(session);

    expect([0, 1, 2].map((call) => sent(call).shop_agreement_confirmed)).toEqual([
      false,
      false,
      true,
    ]);
    expect(new Set([0, 1, 2].map((call) => sent(call).attempt_id)).size).toBe(3);
  });
});

describe("the time of an ask", () => {
  it("TCS-014: measures keep_by from the held time, not the wall clock", async () => {
    const session = stated();
    await vi.advanceTimersByTimeAsync(30_000);
    vi.setSystemTime(new Date("2028-01-01T00:00:00Z"));
    answer(503);

    await ask(session);

    expect(sent().keep_by).toBe("2027-01-04T10:00:38Z");
  });

  it("TCS-016: uses a newer time from an error reply", async () => {
    const session = stated();
    answer(503, {}, S2);
    await ask(session);
    await vi.advanceTimersByTimeAsync(5_000);

    await ask(session);

    expect(sent().keep_by).toBe("2027-01-04T11:00:13Z");
  });

  it.each([
    ["a recorded reply", 200, RECORDED],
    ["a refusal", 200, { outcome: "refused", problems: [{ code: "UNKNOWN_SHOP" }] }],
    ["a 200 refusal naming no problem", 200, { outcome: "refused", problems: [] }],
    ["a 422", 422, {}],
    ["a 503", 503, {}],
    ["a 500", 500, {}],
    ["a 401", 401, {}],
  ])(
    "TCS-013: keeps measuring from the held time after %s without x-server-time",
    async (_name, status, body) => {
      const session = stated();
      const before = session.heldTime();
      answer(status, body);
      await ask(session);
      await vi.advanceTimersByTimeAsync(2_000);
      // An edit, so that the ask after a 422 is not blocked.
      session.offer.setText("shop", "Another Shop");

      await ask(session);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(session.heldTime()).toBe(before);
      expect(sent().keep_by).toBe("2027-01-04T10:00:10Z");
    },
  );

  it("TCS-013: keeps measuring from the held time when nothing is reached", async () => {
    const session = stated();
    const before = session.heldTime();
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await ask(session);
    await vi.advanceTimersByTimeAsync(2_000);

    await ask(session);

    expect(session.heldTime()).toBe(before);
    expect(sent().keep_by).toBe("2027-01-04T10:00:10Z");
  });

  it("TCS-019: measures from a held time, not from a later load's time", async () => {
    const session = stated();
    await vi.advanceTimersByTimeAsync(3_000);
    session.holdLoadTime(S2);
    answer(200, RECORDED);

    await openPageRecord(session)();

    expect(sent().keep_by).toBe("2027-01-04T10:00:11Z");
  });

  it("TCS-020: sends nothing without a held time and goes to login without MSG-07", async () => {
    const session = createOfferSession();
    session.offer.setText("shop", "Test Shop");
    session.offer.setConfirmed(true);
    const before = session.offer.getState();

    await openPageRecord(session)();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledExactlyOnceWith("/login");
    expect(session.signInRefused()).toBe(false);
    expect(kept(session)).toEqual({ parts: before.parts, confirmed: true });
  });

  it("TCS-086: measures from the 401 reply's time and goes to login", async () => {
    const session = stated();
    const before = kept(session);
    answer(401, {}, S2);
    push.mockImplementation(() => expect(session.heldTime()?.serverTime).toBe(S2));

    await openPageRecord(session)();
    expect(push).toHaveBeenCalledExactlyOnceWith("/login");
    expect(session.signInRefused()).toBe(true);
    expect(kept(session)).toEqual(before);
    await vi.advanceTimersByTimeAsync(4_000);
    await openPageRecord(session)();

    expect(sent().keep_by).toBe("2027-01-04T11:00:12Z");
  });
});

describe("reading the reply", () => {
  it("TCS-042: clears the whole form on recorded, a change made while waiting included", async () => {
    const session = stated();
    const reply = held();
    const asked = ask(session);

    session.offer.setText("shop", "Another Shop");
    expect(session.offer.getState().confirmed).toBe(false);
    reply(response(200, RECORDED));
    await asked;

    expect(outcome(session)).toEqual({ kind: "recorded" });
    expect(kept(session)).toEqual({
      parts: createOfferSession().offer.getState().parts,
      confirmed: false,
    });
  });

  it("TCS-043: keeps a change made while waiting and sends it under a new identity", async () => {
    const session = stated();
    const reply = held();
    const asked = ask(session);
    session.offer.setText("items", "Basmati rice, 10 kg bag");
    reply(response(503));
    await asked;
    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(session.offer.getState().confirmed).toBe(false);

    await vi.advanceTimersByTimeAsync(1_000);
    session.offer.setConfirmed(true);
    answer(503);
    await ask(session);

    expect(sent().items).toBe("Basmati rice, 10 kg bag");
    expect(sent().attempt_id).not.toBe(sent(0).attempt_id);
    expect(sent().keep_by).not.toBe(sent(0).keep_by);
  });

  it.each([{}, { outcome: "failed" }, { outcome: "refused", problems: [] }])(
    "TCS-026: fails on a 200 saying %j and keeps everything",
    async (body) => {
      const session = stated();
      const before = kept(session);
      answer(200, body);

      await ask(session);
      expect(outcome(session)).toEqual({ kind: "failed" });
      expect(kept(session)).toEqual(before);
      await ask(session);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(sent().attempt_id).toBe(sent(0).attempt_id);
    },
  );

  it("TCS-027: reads the outcome, not the status", async () => {
    const session = stated();
    const before = kept(session);
    answer(200, { problems: [] });

    await ask(session);

    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(kept(session)).toEqual(before);
  });

  it.each([
    ["502", () => response(502, { error: "x" })],
    ["503", () => response(503, { error: "x" })],
    ["504", () => response(504, { error: "x" })],
    ["an unreadable body", () => response(200, "<html>")],
    ["no console", () => null],
  ])("TCS-046: fails on %s and sends nothing again", async (_name, reply) => {
    const session = stated();
    const before = kept(session);
    fetchMock.mockImplementation(async () => {
      const made = reply();
      if (!made) throw new TypeError("fetch failed");
      return made;
    });

    await ask(session);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(kept(session)).toEqual(before);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await ask(session);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent().attempt_id).toBe(sent(0).attempt_id);
  });

  it.each(["503", "no reply", "unreadable", "401"])(
    "TCS-056: keeps the tick and identity after %s",
    async (run) => {
      const session = stated();
      if (run === "no reply") held();
      else if (run === "unreadable") answer(200, "<html>");
      else answer(Number(run));

      const asked = ask(session);
      await vi.advanceTimersByTimeAsync(10_000);
      await asked;
      expect(session.offer.getState().confirmed).toBe(true);
      answer(200, RECORDED);
      await ask(session);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(sent().attempt_id).toBe(sent(0).attempt_id);
    },
  );

  it.each([
    ["first", ["INVALID_REQUEST", "UNKNOWN_SHOP", "MISSING_PART"]],
    ["last", ["UNKNOWN_SHOP", "MISSING_PART", "INVALID_REQUEST"]],
  ])("TCS-084: shows only the failure with INVALID_REQUEST %s", async (_name, codes) => {
    const session = stated();
    const before = kept(session);
    answer(422, { outcome: "refused", problems: codes.map((code) => ({ code })) });

    await ask(session);
    expect(outcome(session)).toEqual({ kind: "failed" });
    await ask(session);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(kept(session)).toEqual(before);
  });
});

describe("waiting", () => {
  it("TCS-038: sends one request however often asked, with the parts editable", async () => {
    const session = stated();
    held();

    void ask(session);
    void ask(session);
    void ask(session);

    expect(outcome(session)).toEqual({ kind: "waiting" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    session.offer.setText("shop", "Another Shop");
    expect(session.offer.getState().parts.shop).toBe("Another Shop");
  });

  it("TCS-039: waits until just under 10 seconds and fails at 10", async () => {
    const session = stated();
    const before = kept(session);
    held();
    const asked = ask(session);

    await vi.advanceTimersByTimeAsync(9_999);
    expect(outcome(session)).toEqual({ kind: "waiting" });
    await vi.advanceTimersByTimeAsync(1);
    await asked;

    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(kept(session)).toEqual(before);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("TCS-040: takes a recorded reply just inside the limit", async () => {
    const session = stated();
    const reply = held();
    const asked = ask(session);

    await vi.advanceTimersByTimeAsync(9_999);
    reply(response(200, RECORDED));
    await asked;
    await vi.advanceTimersByTimeAsync(60_000);

    expect(outcome(session)).toEqual({ kind: "recorded" });
    expect(session.offer.getState().parts.shop).toBe("");
  });

  it.each([
    ["recorded", () => response(200, RECORDED, S2)],
    ["refused", () => response(200, { outcome: "refused", problems: [{ code: "UNKNOWN_SHOP" }] })],
    ["a 401", () => response(401, {}, S2)],
    ["a 503", () => response(503, {}, S2)],
    ["INVALID_REQUEST", () => response(422, {}, S2)],
  ])("TCS-041: ignores a late reply of %s as a whole", async (_name, late) => {
    const session = stated();
    const before = kept(session);
    const time = session.heldTime();
    const reply = held();
    const asked = ask(session);
    await vi.advanceTimersByTimeAsync(10_000);
    await asked;

    reply(late());
    await vi.advanceTimersByTimeAsync(0);

    expect(outcome(session)).toEqual({ kind: "failed" });
    expect(kept(session)).toEqual(before);
    expect(session.heldTime()).toBe(time);
    expect(onUnauthorized).not.toHaveBeenCalled();
    answer(200, RECORDED);
    await ask(session);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent().attempt_id).toBe(sent(0).attempt_id);
  });

  it("TCS-041: ignores a reply past 10 seconds that beats a delayed timer", async () => {
    const session = stated();
    const reply = held();
    let now = performance.now();
    const clock = vi.spyOn(performance, "now").mockImplementation(() => now);
    const asked = ask(session);

    now += 10_000;
    reply(response(200, RECORDED));
    await asked;
    clock.mockRestore();

    expect(outcome(session)).toEqual({ kind: "failed" });
  });
});

describe("a blocked ask", () => {
  it("TCS-081: fails at once, sends nothing then or later", async () => {
    const session = stated();
    answer(422);
    await ask(session);
    const before = kept(session);
    const seen: string[] = [];
    session.offer.subscribe(() => seen.push(outcome(session).kind));

    await ask(session);
    await ask(session);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(seen).toEqual(["failed", "failed"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(kept(session)).toEqual(before);
  });
});

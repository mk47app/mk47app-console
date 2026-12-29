/**
 * The offer screen (REQ-01 to REQ-05, REQ-07, REQ-10, REQ-11): what the operator
 * states, what is sent and which messages show. There is no DOM test runner, so a
 * check calls the form's own handlers and reads the markup rendered on the server.
 * The browser checks of these cases are in tests/verify.
 */
import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import NewOfferPage from "@/app/(dashboard)/offers/new/page";
import { OfferForm } from "@/components/offer/offer-form";
import {
  createOfferSession,
  OfferSessionProvider,
  type OfferSession,
} from "@/components/offer/offer-session-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import offers from "@/data/locales/en/offers.json";
import type { OfferRequest } from "@/lib/offer-types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), redirect: vi.fn() }));
vi.mock("@/lib/session", () => ({
  readSession: async () => ({ token: "example-token" }),
  workOutLoadTime: () => "2027-01-04T10:00:00Z",
}));

const RECORDED = { outcome: "recorded", problems: [] };
const PARTS = [
  "shop",
  "items",
  "price_or_discount",
  "conditions",
  "start_date",
  "end_date",
] as const;
const STOCK = ["while_stock_lasts", "held_until_end_date"] as const;
const AGREED = "shop_agreement_confirmed";

/** Offer O1 of the test cases. */
const O1: Record<(typeof PARTS)[number], string> = {
  shop: "Test Shop",
  items: "Rice 5 kg bag",
  price_or_discount: "10% off",
  conditions: "One per customer",
  start_date: "2027-01-05",
  end_date: "2027-01-12",
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance", "Date"] });
  push.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type Props = Record<string, unknown>;

/** Every element of a tree that has not been rendered. */
function elements(node: ReactNode): Props[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement<Props>(node)) return [];
  return [{ ...node.props, type: node.type }, ...elements(node.props.children as ReactNode)];
}

const unescape = (html: string) =>
  html.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

/** The offer screen's form as the open page shows it now. */
function screen(session: OfferSession) {
  let tree: ReactNode;
  function Probe() {
    tree = OfferForm();
    return tree;
  }
  const html = unescape(
    renderToStaticMarkup(createElement(OfferSessionProvider, { session }, createElement(Probe))),
  );
  const found = elements(tree);
  const control = (id: string): Props => {
    const props = found.find((each) => each.id === id);
    if (!props) throw new Error(`no field ${id}`);
    return props;
  };
  /** The attributes of the rendered input or textarea. */
  const tag = (id: string): string => {
    const match = html.match(new RegExp(`<(?:input|textarea)\\b[^>]*\\bid="${id}"[^>]*>`));
    if (!match) throw new Error(`no field ${id}`);
    return match[0];
  };
  /** Each message shown, by its id. */
  const messages: Record<string, string> = Object.fromEntries(
    [...html.matchAll(/<p[^>]*data-message="(MSG-\d\d)"[^>]*>(.*?)<\/p>/g)].map((match) => [
      match[1],
      match[2],
    ]),
  );
  return { html, found, control, tag, messages };
}

type Change = (event: { target: { value?: string; checked?: boolean } }) => void;

function type(session: OfferSession, id: string, value: string): void {
  (screen(session).control(id).onChange as Change)({ target: { value } });
}

function tick(session: OfferSession, id: string, checked = true): void {
  (screen(session).control(id).onChange as Change)({ target: { checked } });
}

/** The operator asks to record. */
function ask(session: OfferSession): Promise<void> {
  const form = screen(session).found.find((each) => each.type === "form");
  if (!form) throw new Error("no form");
  const submit = form.onSubmit as (event: { preventDefault: () => void }) => Promise<void>;
  return submit({ preventDefault: () => {} });
}

/** A signed-in operator on the screen with nothing stated. */
function opened(): OfferSession {
  const session = createOfferSession();
  session.holdTime({ serverTime: "2027-01-04T10:00:00Z", receivedAt: performance.now() });
  return session;
}

/** Offer O1 typed in, one stock statement ticked. */
function stated(agreed = true): OfferSession {
  const session = opened();
  for (const part of PARTS) type(session, part, O1[part]);
  tick(session, "while_stock_lasts");
  if (agreed) tick(session, AGREED);
  return session;
}

function answer(status: number, body: unknown = {}): void {
  fetchMock.mockImplementation(async () =>
    typeof body === "string" ? new Response(body, { status }) : Response.json(body, { status }),
  );
}

const refused = (...problems: object[]) => answer(200, { outcome: "refused", problems });

/** A reply the test sends when it likes. */
function held(): (status: number, body?: unknown) => void {
  let send: (reply: Response) => void = () => {};
  fetchMock.mockImplementation(() => new Promise((resolve) => (send = resolve)));
  return (status, body = {}) => send(Response.json(body, { status }));
}

function sent(call = fetchMock.mock.calls.length - 1): OfferRequest {
  return JSON.parse(String(fetchMock.mock.calls[call][1]?.body)) as OfferRequest;
}

const shown = (session: OfferSession) => Object.keys(screen(session).messages);
const parts = (session: OfferSession) => session.offer.getState().parts;
const agreed = (session: OfferSession) => screen(session).control(AGREED).checked;

/** Every field of the form is empty and every box unticked. */
function expectEmpty(session: OfferSession): void {
  const view = screen(session);
  for (const part of PARTS) expect(view.control(part).value, part).toBe("");
  for (const box of [...STOCK, AGREED]) expect(view.control(box).checked, box).toBe(false);
}

/** MSG-05 alone, with what was stated and the tick still there. */
function expectFailed(session: OfferSession): void {
  expect(shown(session)).toEqual(["MSG-05"]);
  expect(screen(session).messages["MSG-05"]).toMatch(/not recorded.*try again/i);
  expect(parts(session)).toMatchObject(O1);
  expect(agreed(session)).toBe(true);
}

describe("recording", () => {
  it("TCS-023: shows MSG-01, empties the form and sends the parts as typed", async () => {
    const session = stated();
    answer(200, RECORDED);

    await ask(session);

    expect(shown(session)).toEqual(["MSG-01"]);
    expect(screen(session).messages["MSG-01"]).toMatch(/was recorded.*nothing more/i);
    expect(sent()).toMatchObject({
      ...O1,
      stock_statements: ["while_stock_lasts"],
      shop_agreement_confirmed: true,
    });
    expectEmpty(session);
  });

  it("TCS-025: sends weak input unchanged and shows no refusal of its own", async () => {
    const session = stated(false);
    type(session, "shop", "   ");
    type(session, "items", "  ");
    type(session, "price_or_discount", "abc");
    type(session, "end_date", "2027-01-01");
    tick(session, AGREED);
    held();

    void ask(session);

    expect(sent()).toMatchObject({
      shop: "   ",
      items: "  ",
      price_or_discount: "abc",
      end_date: "2027-01-01",
    });
    expect(shown(session)).toEqual(["MSG-04"]);
  });

  it.each([{}, { outcome: "failed" }])(
    "TCS-026: a 200 saying %j shows MSG-05, not MSG-01",
    async (body) => {
      const session = stated();
      answer(200, body);

      await ask(session);
      expectFailed(session);
      await ask(session);

      expect(sent().attempt_id).toBe(sent(0).attempt_id);
    },
  );

  it("TCS-027: a 200 without outcome recorded clears nothing", async () => {
    const session = stated();
    answer(200, { problems: [] });

    await ask(session);

    expectFailed(session);
    expect(screen(session).control("while_stock_lasts").checked).toBe(true);
  });
});

describe("refusals", () => {
  it("TCS-028: names the missing conditions and stock statement and clears nothing", async () => {
    const session = stated(false);
    type(session, "conditions", "");
    tick(session, "while_stock_lasts", false);
    tick(session, AGREED);
    refused(
      { code: "MISSING_PART", part: "conditions" },
      { code: "MISSING_PART", part: "stock_statements" },
    );

    await ask(session);

    expect(sent()).toMatchObject({ conditions: "", stock_statements: [] });
    expect(shown(session)).toEqual(["MSG-02"]);
    const message = screen(session).messages["MSG-02"];
    expect(message).toMatch(/not recorded/i);
    expect(message).toMatch(/as the shop agreed/i);
    expect(message).toContain(offers.parts.conditions);
    expect(message).toContain(offers.parts.stock_statements);
    expect(message).not.toContain(offers.parts.shop);
    expect(parts(session)).toEqual({ ...O1, conditions: "", stock_statements: [] });
    expect(agreed(session)).toBe(true);
  });

  it("TCS-029: sends empty values and names all seven parts", async () => {
    const session = opened();
    tick(session, AGREED);
    refused(...[...PARTS, "stock_statements"].map((part) => ({ code: "MISSING_PART", part })));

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
    const message = screen(session).messages["MSG-02"];
    for (const part of [...PARTS, "stock_statements"] as const) {
      expect(message).toContain(offers.parts[part]);
    }
  });

  it("TCS-030: lets both stock statements be ticked, each sent once", async () => {
    const session = stated(false);
    for (const box of STOCK) {
      tick(session, box, true);
      tick(session, box, false);
      tick(session, box, true);
    }
    tick(session, AGREED);
    refused({ code: "UNKNOWN_SHOP" });

    for (const box of STOCK) expect(screen(session).control(box).checked).toBe(true);
    await ask(session);

    expect(sent().stock_statements).toEqual(["while_stock_lasts", "held_until_end_date"]);
    expect(shown(session)).toEqual(["MSG-08"]);
  });

  it("TCS-031: an end date the date box leaves empty is named as missing", async () => {
    const session = stated(false);
    // A date input gives an empty value for a date that does not exist.
    expect(screen(session).tag("end_date")).toContain('type="date"');
    // The browser's own validation would stop the ask for such a box, and send nothing.
    expect(screen(session).html).toMatch(/<form[^>]* novalidate=""/i);
    type(session, "end_date", "");
    tick(session, AGREED);
    refused({ code: "MISSING_PART", part: "end_date" });

    await ask(session);

    expect(sent().end_date).toBe("");
    expect(screen(session).messages["MSG-02"]).toContain(offers.parts.end_date);
  });

  it("TCS-032: shows every problem's message together", async () => {
    const session = stated();
    refused(
      { code: "MISSING_PART", part: "conditions" },
      { code: "UNKNOWN_SHOP" },
      { code: "END_BEFORE_START" },
      { code: "AGREEMENT_NOT_CONFIRMED" },
    );

    await ask(session);

    expect(shown(session).sort()).toEqual(["MSG-02", "MSG-03", "MSG-06", "MSG-08"]);
    expect(parts(session)).toMatchObject(O1);
    expect(agreed(session)).toBe(true);
    await ask(session);
    expect(sent().attempt_id).toBe(sent(0).attempt_id);
  });

  it.each([
    [["END_BEFORE_START"], true, false],
    [["END_DATE_PAST"], false, true],
    [["END_BEFORE_START", "END_DATE_PAST"], true, true],
  ])("TCS-033: says which date rule failed for %j", async (codes, before, past) => {
    const session = stated();
    refused(...codes.map((code) => ({ code })));

    await ask(session);

    expect(shown(session)).toEqual(["MSG-03"]);
    const message = screen(session).messages["MSG-03"];
    expect(message.includes("the end date is before the start date")).toBe(before);
    expect(message.includes("the end date is already past")).toBe(past);
    expect(message).toMatch(/not recorded/i);
    expect(message).toMatch(/dates the shop agreed/i);
    expect(parts(session)).toMatchObject(O1);
  });

  it("TCS-034: shows MSG-08 for an unknown shop and clears nothing", async () => {
    const session = stated();
    refused({ code: "UNKNOWN_SHOP" });

    await ask(session);

    expect(shown(session)).toEqual(["MSG-08"]);
    expect(screen(session).messages["MSG-08"]).toMatch(
      /not recorded.*shop is not known.*a shop the product knows/i,
    );
    expect(parts(session)).toMatchObject(O1);
    expect(agreed(session)).toBe(true);
  });

  it("TCS-035: without the tick sends false and shows MSG-06, then true", async () => {
    const session = stated(false);
    refused({ code: "AGREEMENT_NOT_CONFIRMED" });

    await ask(session);
    await ask(session);
    expect(shown(session)).toEqual(["MSG-06"]);
    expect(screen(session).messages["MSG-06"]).toMatch(
      /not recorded.*agreement.*once the shop has given it/i,
    );
    tick(session, AGREED);
    await ask(session);

    expect([0, 1, 2].map((call) => sent(call).shop_agreement_confirmed)).toEqual([
      false,
      false,
      true,
    ]);
    expect(new Set([0, 1, 2].map((call) => sent(call).attempt_id)).size).toBe(3);
  });

  it("TCS-036: shows nothing for an unknown code beside a known one", async () => {
    const session = stated();
    refused({ code: "UNKNOWN_SHOP" }, { code: "SHOP_ON_FIRE" });

    await ask(session);

    expect(shown(session)).toEqual(["MSG-08"]);
    expect(screen(session).html).not.toContain("SHOP_ON_FIRE");
  });

  it.each([
    ["only unknown codes", [{ code: "SHOP_ON_FIRE" }]],
    ["no problem", []],
  ])("TCS-037: the route's 502 for %s shows MSG-05", async (_name, problems) => {
    const session = stated();
    answer(502, { error: "upstream text", problems });

    await ask(session);
    expectFailed(session);
    expect(screen(session).html).not.toContain("upstream text");
    await ask(session);

    expect(sent().attempt_id).toBe(sent(0).attempt_id);
  });
});

describe("waiting", () => {
  it("TCS-038: shows MSG-04, disables the button and leaves the parts editable", async () => {
    const session = stated();
    held();
    const button = () => screen(session).found.find((each) => each.type === Button);
    expect(button()?.disabled).toBe(false);

    void ask(session);
    void ask(session);

    expect(shown(session)).toEqual(["MSG-04"]);
    expect(screen(session).messages["MSG-04"]).toMatch(/being recorded.*wait/i);
    expect(button()).toMatchObject({ type: Button, disabled: true });
    expect(screen(session).html).toMatch(/<button type="submit"[^>]* disabled=""/);
    for (const id of [...PARTS, ...STOCK, AGREED]) {
      expect(screen(session).tag(id), id).not.toMatch(/ (disabled|readonly)=/i);
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("TCS-042: a change while waiting drops the tick; recorded clears it too", async () => {
    const session = stated();
    const reply = held();
    const asked = ask(session);

    type(session, "shop", "Another Shop");
    expect(agreed(session)).toBe(false);
    reply(200, RECORDED);
    await asked;

    expect(shown(session)).toEqual(["MSG-01"]);
    expectEmpty(session);
  });

  it("TCS-042: empties a half typed date box once the offer is recorded", async () => {
    const session = stated();
    answer(200, RECORDED);
    await ask(session);

    for (const date of ["start_date", "end_date"]) {
      // A half typed date has no value: only writing one clears what was typed.
      const writes: string[] = [];
      const box = { get: () => "", set: (value: string) => void writes.push(value) };
      const clear = screen(session).control(date).ref as (input: unknown) => void;
      clear(Object.defineProperty({}, "value", box));
      expect(writes, date).toEqual([""]);
    }
  });

  it("TCS-043: a change while waiting stays after a 503 and is sent anew", async () => {
    const session = stated();
    const reply = held();
    const asked = ask(session);
    type(session, "items", "Rice 10 kg bag");
    reply(503);
    await asked;

    expect(shown(session)).toEqual(["MSG-05"]);
    expect(screen(session).control("items").value).toBe("Rice 10 kg bag");
    expect(agreed(session)).toBe(false);
    await vi.advanceTimersByTimeAsync(1_000);
    tick(session, AGREED);
    answer(503);
    await ask(session);

    expect(sent().items).toBe("Rice 10 kg bag");
    expect(sent().attempt_id).not.toBe(sent(0).attempt_id);
    expect(sent().keep_by).not.toBe(sent(0).keep_by);
  });
});

describe("failed attempts", () => {
  it.each(["502", "503", "504", "an unreadable body", "no console"])(
    "TCS-046: shows MSG-05 on %s and sends nothing by itself",
    async (run) => {
      const session = stated();
      if (run === "no console") fetchMock.mockRejectedValue(new TypeError("fetch failed"));
      else if (run === "an unreadable body") answer(200, "<html>");
      else answer(Number(run), { error: "x" });

      await ask(session);
      await vi.advanceTimersByTimeAsync(60_000);

      expectFailed(session);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it.each([...PARTS, ...STOCK])(
    "TCS-054: changing %s and back drops the tick and the identity",
    async (id) => {
      const session = stated();
      answer(503);
      await ask(session);
      const first = sent().attempt_id;

      if (id === "while_stock_lasts" || id === "held_until_end_date") {
        const was = screen(session).control(id).checked as boolean;
        tick(session, id, !was);
        tick(session, id, was);
      } else {
        type(session, id, "2027-02-01");
        type(session, id, O1[id]);
      }

      expect(agreed(session)).toBe(false);
      tick(session, AGREED);
      await ask(session);
      expect(sent().attempt_id).not.toBe(first);
    },
  );
});

describe("nothing read back", () => {
  it("TCS-059: shows, keeps and logs nothing of what was recorded", async () => {
    const storage = { getItem: vi.fn(), setItem: vi.fn() };
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("sessionStorage", storage);
    const logs = (["log", "info", "warn", "error", "debug"] as const).map((level) =>
      vi.spyOn(console, level),
    );
    const session = opened();
    const words = [1, 2].flatMap((turn) =>
      PARTS.slice(0, 4).map((part) => [part, `distinct-${part}-${turn}`] as const),
    );
    for (const turn of [0, 4]) {
      for (const [part, word] of words.slice(turn, turn + 4)) type(session, part, word);
      tick(session, AGREED);
      answer(200, RECORDED);
      await ask(session);
    }
    type(session, "shop", "distinct-failed");
    tick(session, AGREED);
    answer(503);
    await ask(session);
    type(session, "shop", "");

    const view = screen(session);
    expect(view.html).not.toContain("distinct-");
    expect(view.html).not.toMatch(/<(table|ul|ol|li|a)\b/);
    for (const [url] of fetchMock.mock.calls) expect(url).toBe("/api/mk47app-api/offers");
    expect(push).not.toHaveBeenCalled();
    expect(storage.setItem).not.toHaveBeenCalled();
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });

  it("TCS-062: every field has autocomplete off and is empty after a record", async () => {
    const session = stated();
    answer(200, RECORDED);
    await ask(session);

    const view = screen(session);
    const fields = view.html.match(/<(input|textarea)\b[^>]*>/g) ?? [];
    expect(fields).toHaveLength(PARTS.length + STOCK.length + 1);
    for (const field of fields) expect(field).toMatch(/ autocomplete="off"/i);
    expect(view.html).toMatch(/<form[^>]* autocomplete="off"/i);
    // A submit before the scripts run must not put a part in the URL.
    expect(view.html).toMatch(/<form[^>]* method="post"/);
    for (const field of fields) expect(field).not.toContain(" name=");
    expectEmpty(session);
  });
});

describe("the forms of the values", () => {
  it.each(STOCK)("TCS-073: sends the contract's forms with %s", async (box) => {
    const session = stated(false);
    tick(session, "while_stock_lasts", false);
    tick(session, box);
    tick(session, AGREED);
    answer(200, RECORDED);
    const view = screen(session);
    expect(view.html).toContain("The offer lasts while stock lasts");
    expect(view.html).toContain("The shop holds the item in stock until the end date");
    for (const date of ["start_date", "end_date"]) {
      expect(view.tag(date)).toContain('type="date"');
    }

    await ask(session);

    expect(sent()).toEqual({
      ...O1,
      stock_statements: [box],
      shop_agreement_confirmed: true,
      keep_by: "2027-01-04T10:00:08Z",
      attempt_id: expect.stringMatching(/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/),
    });
  });

  it("TCS-083: each date box stops at 9999-12-31, which is sent as it is", async () => {
    const session = stated(false);
    for (const date of ["start_date", "end_date"]) {
      expect(screen(session).tag(date)).toContain('max="9999-12-31"');
    }
    type(session, "end_date", "9999-12-31");
    tick(session, AGREED);
    answer(200, RECORDED);

    await ask(session);

    expect(sent().end_date).toBe("9999-12-31");
  });
});

/** INVALID_REQUEST, as the offer route answers it. */
const invalid = () => answer(422, { error: "The request could not be read." });

describe("after INVALID_REQUEST", () => {
  it("TCS-078: the tick off sends false and shows MSG-06; ticked again sends nothing", async () => {
    const session = stated();
    invalid();
    await ask(session);

    tick(session, AGREED, false);
    refused({ code: "AGREEMENT_NOT_CONFIRMED" });
    await ask(session);
    expect(sent().shop_agreement_confirmed).toBe(false);
    expect(sent().attempt_id).not.toBe(sent(0).attempt_id);
    expect(shown(session)).toEqual(["MSG-06"]);
    tick(session, AGREED);
    await ask(session);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(shown(session)).toEqual(["MSG-05"]);
  });

  it("TCS-079: after an unticked refusal the tick on sends; recorded ends the block", async () => {
    const session = stated(false);
    invalid();
    await ask(session);
    answer(200, RECORDED);
    await ask(session);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(shown(session)).toEqual(["MSG-05"]);

    tick(session, AGREED);
    await ask(session);
    expect(sent().shop_agreement_confirmed).toBe(true);
    expect(sent().attempt_id).not.toBe(sent(0).attempt_id);
    expect(shown(session)).toEqual(["MSG-01"]);
    for (const part of PARTS) type(session, part, O1[part]);
    tick(session, "while_stock_lasts");
    tick(session, AGREED);
    await ask(session);

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("TCS-081: each ask shows MSG-05 at once, never MSG-04, and sends nothing", async () => {
    const session = stated();
    invalid();
    await ask(session);
    const seen: string[][] = [];
    session.offer.subscribe(() => seen.push(shown(session)));

    await ask(session);
    await ask(session);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(seen).toEqual([["MSG-05"], ["MSG-05"]]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expectFailed(session);
  });

  it.each([
    ["first", ["INVALID_REQUEST", "UNKNOWN_SHOP", "MISSING_PART"]],
    ["last", ["UNKNOWN_SHOP", "MISSING_PART", "INVALID_REQUEST"]],
  ])(
    "TCS-084: shows MSG-05 alone with INVALID_REQUEST %s among the problems",
    async (_name, codes) => {
      const session = stated();
      // The status decides: no problem of a 422 reply is read for a message.
      answer(422, { outcome: "refused", problems: codes.map((code) => ({ code })) });

      await ask(session);
      expectFailed(session);
      await ask(session);

      expectFailed(session);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );
});

describe("the offer page", () => {
  it("has a header slot with the title and a content slot with one card", async () => {
    const page = elements(await NewOfferPage());

    const header = page.find((each) => each.type === "header");
    expect(elements(header?.children as ReactNode).map((each) => each.children)).toContain(
      offers.page.title,
    );
    expect(page.filter((each) => each.type === Card)).toHaveLength(1);
    const card = page.find((each) => each.type === Card);
    expect(elements(card?.children as ReactNode).map((each) => each.type)).toContain(OfferForm);
  });
});

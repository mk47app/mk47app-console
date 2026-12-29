import { describe, expect, it, vi } from "vitest";

import { createOfferStore, type OfferStore, type TextPart } from "@/lib/offer-state";
import type { StockStatement } from "@/lib/offer-types";

const TEXT: Record<TextPart, string> = {
  shop: "Test Shop",
  items: "Basmati rice, 5 kg bag",
  price_or_discount: "10% off",
  conditions: "No other conditions",
  start_date: "2027-01-05",
  end_date: "2027-01-12",
};
const TEXT_PARTS = Object.keys(TEXT) as TextPart[];
const STOCK: StockStatement[] = ["while_stock_lasts", "held_until_end_date"];

function stated(confirmed = true): OfferStore {
  const store = createOfferStore();
  for (const part of TEXT_PARTS) store.setText(part, TEXT[part]);
  store.setStock("while_stock_lasts", true);
  store.setConfirmed(confirmed);
  return store;
}

/** One edit per part; `restore` sets the part back to its earlier value. */
const EDITS: [string, (store: OfferStore, restore: boolean) => void][] = [
  ...TEXT_PARTS.map((part): [string, (store: OfferStore, restore: boolean) => void] => [
    part,
    (store, restore) => {
      store.setText(part, `${TEXT[part]}x`);
      if (restore) store.setText(part, TEXT[part]);
    },
  ]),
  ...STOCK.map((statement): [string, (store: OfferStore, restore: boolean) => void] => [
    statement,
    (store, restore) => {
      const was = store.getState().parts.stock_statements.includes(statement);
      store.setStock(statement, !was);
      if (restore) store.setStock(statement, was);
    },
  ]),
];

const VARIANTS = EDITS.flatMap(([name, edit]) =>
  [false, true].map((restore) => ({ name, edit, restore })),
);

describe("a stated offer", () => {
  it("TCS-029: starts with every text and date part empty and no stock statement", () => {
    expect(createOfferStore().send().parts).toEqual({
      shop: "",
      items: "",
      price_or_discount: "",
      conditions: "",
      start_date: "",
      end_date: "",
      stock_statements: [],
    });
  });

  it("TCS-025: keeps weak input as typed", () => {
    const store = createOfferStore();
    store.setText("shop", "   ");
    store.setText("price_or_discount", "abc");
    store.setText("start_date", "2027-01-12");
    store.setText("end_date", "2027-01-05");

    expect(store.send().parts).toMatchObject({
      shop: "   ",
      price_or_discount: "abc",
      start_date: "2027-01-12",
      end_date: "2027-01-05",
    });
  });

  it("TCS-030: holds both stock statements, each once, however often ticked", () => {
    const store = createOfferStore();
    for (const statement of STOCK) {
      store.setStock(statement, true);
      store.setStock(statement, true);
      store.setStock(statement, false);
      store.setStock(statement, true);
    }

    expect(store.send().parts.stock_statements).toEqual(STOCK);
  });

  it("TCS-038: tells its listeners of each change until they leave", () => {
    const store = createOfferStore();
    const listener = vi.fn();
    const leave = store.subscribe(listener);
    const before = store.getState();

    store.setText("shop", "Test Shop");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getState()).not.toBe(before);

    leave();
    store.setText("shop", "Another Shop");
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("confirmation and identity", () => {
  it("TCS-035: uses an identity for one unconfirmed sending only", () => {
    const store = stated(false);
    const ids = [store.send(), store.send()].map((sending) => sending.attemptId);
    store.setConfirmed(true);
    const third = store.send();

    expect(third.confirmed).toBe(true);
    expect(new Set([...ids, third.attemptId]).size).toBe(3);
  });

  it("TCS-052: ends the identity and clears the form on a recorded outcome", () => {
    const store = stated();
    const first = store.send();
    store.settle(first, { kind: "recorded" });

    expect(store.getState()).toEqual({
      parts: createOfferStore().getState().parts,
      confirmed: false,
      outcome: { kind: "recorded" },
    });

    for (const part of TEXT_PARTS) store.setText(part, TEXT[part]);
    store.setStock("while_stock_lasts", true);
    store.setConfirmed(true);
    expect(store.send().attemptId).not.toBe(first.attemptId);
  });

  it.each(VARIANTS)(
    "TCS-054: an edit to $name (restored: $restore) drops the tick and the identity",
    ({ edit, restore }) => {
      const store = stated();
      const failed = store.send();
      store.settle(failed, { kind: "failed" });

      edit(store, restore);

      expect(store.getState().confirmed).toBe(false);
      store.setConfirmed(true);
      expect(store.send().attemptId).not.toBe(failed.attemptId);
    },
  );

  it("TCS-055: gives a new identity to an agreement given again", () => {
    const store = stated();
    const failed = store.send();
    store.settle(failed, { kind: "failed" });

    store.setConfirmed(false);
    store.setConfirmed(true);

    expect(store.send().attemptId).not.toBe(failed.attemptId);
  });

  it.each(["failed", "signed-out", "invalid"] as const)(
    "TCS-056: keeps the tick after %s",
    (kind) => {
      const store = stated();
      const sending = store.send();
      store.settle(sending, { kind });

      expect(sending.attemptId).toMatch(/^[0-9a-f-]{36}$/);
      expect(store.getState().confirmed).toBe(true);
      if (kind === "invalid") expect(store.isBlocked()).toBe(true);
      else expect(store.send().attemptId).toBe(sending.attemptId);
    },
  );
});

describe("after INVALID_REQUEST", () => {
  const RUNS = VARIANTS.flatMap((variant) =>
    [true, false].map((ticked) => ({ ...variant, ticked })),
  );

  it.each(RUNS)(
    "TCS-076: an edit to $name (restored: $restore, ticked: $ticked) ends the block",
    ({ edit, restore, ticked }) => {
      const store = stated(ticked);
      const refused = store.send();
      store.settle(refused, { kind: "invalid" });
      expect(store.isBlocked()).toBe(true);

      edit(store, restore);
      store.setConfirmed(true);

      expect(store.isBlocked()).toBe(false);
      expect(store.send().attemptId).not.toBe(refused.attemptId);
    },
  );

  it.each([
    { ticked: true, restore: false },
    { ticked: true, restore: true },
    { ticked: false, restore: false },
    { ticked: false, restore: true },
  ])(
    "TCS-077: an edit while waiting (ticked: $ticked, restored: $restore) lets the next ask go",
    ({ ticked, restore }) => {
      const store = stated(ticked);
      const refused = store.send();

      EDITS[0][1](store, restore);
      store.settle(refused, { kind: "invalid" });
      store.setConfirmed(true);

      expect(store.getState().outcome).toEqual({ kind: "failed" });
      expect(store.isBlocked()).toBe(false);
      expect(store.send().attemptId).not.toBe(refused.attemptId);
    },
  );

  it("TCS-078: after a ticked refusal the unticked ask goes and the ticked one does not", () => {
    const store = stated();
    const refused = store.send();
    store.settle(refused, { kind: "invalid" });

    store.setConfirmed(false);
    expect(store.isBlocked()).toBe(false);
    const unticked = store.send();
    expect(unticked.confirmed).toBe(false);
    expect(unticked.attemptId).not.toBe(refused.attemptId);
    store.settle(unticked, {
      kind: "refused",
      problems: [{ code: "AGREEMENT_NOT_CONFIRMED" }],
    });

    store.setConfirmed(true);
    expect(store.isBlocked()).toBe(true);
  });

  it("TCS-079: after an unticked refusal the ticked ask goes, and recording ends the block", () => {
    const store = stated(false);
    store.settle(store.send(), { kind: "invalid" });
    expect(store.isBlocked()).toBe(true);

    store.setConfirmed(true);
    expect(store.isBlocked()).toBe(false);
    store.settle(store.send(), { kind: "recorded" });

    for (const part of TEXT_PARTS) store.setText(part, TEXT[part]);
    store.setStock("while_stock_lasts", true);
    expect(store.isBlocked()).toBe(false);
    store.setConfirmed(true);
    expect(store.isBlocked()).toBe(false);
  });

  it("TCS-080: blocks both asks when refused ticked and unticked", () => {
    const store = stated(false);
    store.settle(store.send(), { kind: "invalid" });
    store.setConfirmed(true);
    store.settle(store.send(), { kind: "invalid" });

    expect(store.isBlocked()).toBe(true);
    store.setConfirmed(false);
    expect(store.isBlocked()).toBe(true);
  });
});

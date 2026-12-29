/**
 * The offer as the open page holds it: the stated parts, the confirmation, the
 * attempt identity and what the last ask came to. Memory only: none of it goes
 * into a URL, cookie, browser storage or log.
 */
import type { OfferPart, OfferProblem, StockStatement } from "@/lib/offer-types";

export type TextPart = Exclude<OfferPart, "stock_statements">;

export type OfferParts = Record<TextPart, string> & { stock_statements: StockStatement[] };

/** `waiting` is MSG-04, `recorded` MSG-01, `failed` MSG-05; `refused` names its problems. */
export type OfferOutcome =
  | { kind: "idle" | "waiting" | "recorded" | "failed" }
  | { kind: "refused"; problems: OfferProblem[] };

/** How a sending ended. `invalid` is INVALID_REQUEST. */
export type SendingResult =
  | { kind: "recorded" | "invalid" | "failed" | "signed-out" }
  | { kind: "refused"; problems: OfferProblem[] };

export interface OfferState {
  parts: OfferParts;
  confirmed: boolean;
  outcome: OfferOutcome;
}

export interface Sending {
  parts: OfferParts;
  confirmed: boolean;
  attemptId: string;
  /** How many edits the parts had when they were sent. */
  revision: number;
}

export interface OfferStore {
  getState: () => OfferState;
  subscribe: (listener: () => void) => () => void;
  setText: (part: TextPart, value: string) => void;
  setStock: (statement: StockStatement, ticked: boolean) => void;
  setConfirmed: (confirmed: boolean) => void;
  /** Whether an ask now would send again what was answered INVALID_REQUEST. */
  isBlocked: () => boolean;
  /** A blocked ask: it fails at once and nothing is sent. */
  failBlocked: () => void;
  /** Starts waiting and gives what to send, under its attempt identity. */
  send: () => Sending;
  settle: (sending: Sending, result: SendingResult) => void;
}

/** The order the stock statements are sent in. */
const STOCK_STATEMENTS: StockStatement[] = ["while_stock_lasts", "held_until_end_date"];

function emptyParts(): OfferParts {
  return {
    shop: "",
    items: "",
    price_or_discount: "",
    conditions: "",
    start_date: "",
    end_date: "",
    stock_statements: [],
  };
}

export function createOfferStore(): OfferStore {
  let state: OfferState = { parts: emptyParts(), confirmed: false, outcome: { kind: "idle" } };
  let identity: string | undefined;
  let revision = 0;
  // Whether a ticked or an unticked sending of these parts was answered INVALID_REQUEST.
  let refused = { ticked: false, unticked: false };
  const listeners = new Set<() => void>();

  function publish(change: Partial<OfferState>): void {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  }

  function forgetAttempt(): void {
    identity = undefined;
    refused = { ticked: false, unticked: false };
  }

  /** Any edit, one that restores an earlier value included. */
  function edit(parts: OfferParts): void {
    revision += 1;
    forgetAttempt();
    publish({ parts, confirmed: false });
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    setText: (part, value) => edit({ ...state.parts, [part]: value }),
    setStock: (statement, ticked) =>
      edit({
        ...state.parts,
        stock_statements: STOCK_STATEMENTS.filter((each) =>
          each === statement ? ticked : state.parts.stock_statements.includes(each),
        ),
      }),
    setConfirmed: (confirmed) => {
      if (confirmed === state.confirmed) return;
      // Given anew, it is a new attempt.
      if (confirmed) identity = undefined;
      publish({ confirmed });
    },
    isBlocked: () => (state.confirmed ? refused.ticked : refused.unticked),
    failBlocked: () => publish({ outcome: { kind: "failed" } }),
    send: () => {
      const { parts, confirmed } = state;
      // Without a confirmation the identity is for this sending only.
      const attemptId = confirmed ? (identity ??= crypto.randomUUID()) : crypto.randomUUID();
      publish({ outcome: { kind: "waiting" } });
      return { parts, confirmed, attemptId, revision };
    },
    settle: (sending, result) => {
      if (result.kind === "recorded") {
        forgetAttempt();
        publish({ parts: emptyParts(), confirmed: false, outcome: { kind: "recorded" } });
      } else if (result.kind === "refused") {
        publish({ outcome: result });
      } else if (result.kind === "invalid") {
        // An edit made while it waited has already ended the block.
        if (sending.revision === revision) {
          refused = { ...refused, [sending.confirmed ? "ticked" : "unticked"]: true };
        }
        publish({ outcome: { kind: "failed" } });
      } else {
        publish({ outcome: { kind: result.kind === "signed-out" ? "idle" : "failed" } });
      }
    },
  };
}

/**
 * One ask to record: builds the request, sends it, waits and reads the outcome.
 * It judges no part itself and never sends anything again by itself.
 */
import { authFetch } from "@/lib/auth-fetch";
import { SCREEN_WAIT_MS } from "@/lib/constants";
import { keepBy } from "@/lib/keep-by";
import type { OfferStore, Sending, SendingResult } from "@/lib/offer-state";
import type { OfferReply, OfferRequest } from "@/lib/offer-types";
import type { HeldTime } from "@/lib/server-time";

export interface AttemptContext {
  offer: OfferStore;
  heldTime: () => HeldTime | undefined;
  holdTime: (time: HeldTime) => void;
  /** The token was refused: sign in again. */
  onUnauthorized: () => void;
  /** No time is held, so no latest time can be given: sign in, without MSG-07. */
  onNoTime: () => void;
}

interface Answer {
  result: SendingResult;
  time?: HeldTime;
}

/** A 200 alone never means recorded: the outcome is read. */
async function readResult(response: Response): Promise<SendingResult> {
  if (response.status === 401) return { kind: "signed-out" };
  // The offer route answers 422 for INVALID_REQUEST and for nothing else.
  if (response.status === 422) return { kind: "invalid" };
  if (response.status !== 200) return { kind: "failed" };

  const reply = (await response.json()) as Partial<OfferReply> | null;
  if (reply?.outcome === "recorded") return { kind: "recorded" };
  if (reply?.outcome === "refused" && reply.problems?.length) {
    return { kind: "refused", problems: reply.problems };
  }
  return { kind: "failed" };
}

/**
 * The reply's time and its 401 are kept here until the whole reply is read, so
 * that a late reply can be ignored as a whole.
 */
async function send(body: OfferRequest, signal: AbortSignal): Promise<Answer> {
  let time: HeldTime | undefined;
  try {
    const response = await authFetch(
      "/api/mk47app-api/offers",
      { method: "POST", body: JSON.stringify(body), signal },
      { onServerTime: (received) => (time = received), onUnauthorized: () => {} },
    );
    return { result: await readResult(response), time };
  } catch {
    return { result: { kind: "failed" }, time };
  }
}

/** The answer, or nothing once the screen has stopped waiting. */
async function sendAndWait(body: OfferRequest, askedAt: number): Promise<Answer | undefined> {
  const abort = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), SCREEN_WAIT_MS);
  });
  const answer = await Promise.race([send(body, abort.signal), limit]);
  clearTimeout(timer);
  // A timer can run late (a background tab): the time passed decides.
  if (answer && performance.now() - askedAt < SCREEN_WAIT_MS) return answer;
  abort.abort();
  return undefined;
}

function requestBody({ parts, confirmed, attemptId }: Sending, latest: string): OfferRequest {
  return {
    attempt_id: attemptId,
    keep_by: latest,
    ...parts,
    shop_agreement_confirmed: confirmed,
  };
}

export async function recordOffer(context: AttemptContext): Promise<void> {
  const { offer } = context;
  if (offer.getState().outcome.kind === "waiting") return;
  if (offer.isBlocked()) return offer.failBlocked();

  const held = context.heldTime();
  if (!held) return context.onNoTime();

  const askedAt = performance.now();
  const sending = offer.send();
  const answer = await sendAndWait(requestBody(sending, keepBy(held, askedAt)), askedAt);

  if (answer?.time) context.holdTime(answer.time);
  offer.settle(sending, answer?.result ?? { kind: "failed" });
  if (answer?.result.kind === "signed-out") context.onUnauthorized();
}

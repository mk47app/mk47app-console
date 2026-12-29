/**
 * Which messages an outcome shows, and what each says. MSG-07 is the login
 * screen's. Only the problem codes and parts of a reply are read, never its text.
 */
import { t } from "@/lib/i18n";
import type { OfferOutcome } from "@/lib/offer-state";
import { OFFER_PARTS, type OfferProblem, type OfferProblemCode } from "@/lib/offer-types";

export type OfferMessageId =
  "MSG-01" | "MSG-02" | "MSG-03" | "MSG-04" | "MSG-05" | "MSG-06" | "MSG-08";

export interface OfferMessage {
  id: OfferMessageId;
  text: string;
}

const say = (key: string) => t(`offers.messages.${key}`);

/** MSG-02, naming each missing part once, in the form's order. */
function missingParts(problems: OfferProblem[]): string {
  const named = OFFER_PARTS.filter((part) =>
    problems.some((problem) => problem.code === "MISSING_PART" && problem.part === part),
  ).map((part) => t(`offers.parts.${part}`));
  const list = named.length > 0 ? [`${say("missing")} ${named.join(", ")}.`] : [];
  return [say("notRecorded"), ...list, say("stateAsAgreed")].join(" ");
}

/** MSG-03, saying which of the two date rules failed, or both. */
function refusedDates(codes: Set<OfferProblemCode>): string {
  return [
    say("notRecorded"),
    ...(codes.has("END_BEFORE_START") ? [say("endBeforeStart")] : []),
    ...(codes.has("END_DATE_PAST") ? [say("endDatePast")] : []),
    say("giveAgreedDates"),
  ].join(" ");
}

/** A message for each problem, all shown together. An unknown code shows none. */
function refusalMessages(problems: OfferProblem[]): OfferMessage[] {
  const codes = new Set(problems.map((problem) => problem.code));
  const messages: OfferMessage[] = [];
  if (codes.has("MISSING_PART")) messages.push({ id: "MSG-02", text: missingParts(problems) });
  if (codes.has("UNKNOWN_SHOP")) messages.push({ id: "MSG-08", text: say("unknownShop") });
  if (codes.has("END_BEFORE_START") || codes.has("END_DATE_PAST")) {
    messages.push({ id: "MSG-03", text: refusedDates(codes) });
  }
  if (codes.has("AGREEMENT_NOT_CONFIRMED")) {
    const text = `${say("notRecorded")} ${say("confirmAgreement")}`;
    messages.push({ id: "MSG-06", text });
  }
  return messages;
}

export function offerMessages(outcome: OfferOutcome): OfferMessage[] {
  switch (outcome.kind) {
    case "idle":
      return [];
    case "waiting":
      return [{ id: "MSG-04", text: say("waiting") }];
    case "recorded":
      return [{ id: "MSG-01", text: say("recorded") }];
    case "failed":
      return [{ id: "MSG-05", text: say("failed") }];
    case "refused":
      return refusalMessages(outcome.problems);
  }
}

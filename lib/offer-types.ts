/**
 * What `POST /api/mk47app-api/offers` takes and answers. The body is CTR-01's
 * `recordOffer` body, field for field. Shared by the route and the offer screen.
 */

export const OFFER_FIELDS = [
  "attempt_id",
  "keep_by",
  "shop",
  "items",
  "price_or_discount",
  "conditions",
  "start_date",
  "end_date",
  "stock_statements",
  "shop_agreement_confirmed",
] as const;

/** The parts a problem may name. */
export const OFFER_PARTS = [
  "shop",
  "items",
  "price_or_discount",
  "conditions",
  "start_date",
  "end_date",
  "stock_statements",
] as const;

export type OfferPart = (typeof OFFER_PARTS)[number];

/** The problems of a refused offer. INVALID_REQUEST and UNAUTHORIZED are errors. */
export const OFFER_PROBLEM_CODES = [
  "MISSING_PART",
  "UNKNOWN_SHOP",
  "END_BEFORE_START",
  "END_DATE_PAST",
  "AGREEMENT_NOT_CONFIRMED",
] as const;

export type OfferProblemCode = (typeof OFFER_PROBLEM_CODES)[number];

export type StockStatement = "while_stock_lasts" | "held_until_end_date";

export interface OfferRequest {
  attempt_id: string;
  keep_by: string;
  shop: string;
  items: string;
  price_or_discount: string;
  conditions: string;
  start_date: string;
  end_date: string;
  stock_statements: StockStatement[];
  shop_agreement_confirmed: boolean;
}

export interface OfferProblem {
  code: OfferProblemCode;
  part?: OfferPart;
}

/** A 200 alone never means recorded: read `outcome`. Errors are `{ error }`. */
export interface OfferReply {
  outcome: "recorded" | "refused";
  problems: OfferProblem[];
}

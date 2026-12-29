/**
 * Records an offer at mk47app-api with the session's token and shapes the reply.
 * It judges no offer itself, and it logs nothing of one.
 */
import { NextResponse } from "next/server";

import { bffError, mapUpstreamStatus, withServerTime } from "@/lib/bff";
import { logRequestError, logRequestStart, logRequestSuccess } from "@/lib/bff-logging";
import { createApiLogger } from "@/lib/logging";
import {
  OFFER_FIELDS,
  OFFER_PARTS,
  OFFER_PROBLEM_CODES,
  type OfferPart,
  type OfferProblem,
  type OfferProblemCode,
  type OfferReply,
} from "@/lib/offer-types";
import { readSession, updateSessionTime } from "@/lib/session";
import { upstreamFetch } from "@/lib/upstream-fetch";

interface UpstreamBody {
  outcome?: unknown;
  problems?: unknown;
}

interface UpstreamProblem {
  code?: unknown;
  part?: unknown;
}

const UNAVAILABLE = "common.errors.upstreamUnavailable";
const INVALID = "common.errors.invalidRequest";

/** Another site's form can send JSON text, but not under this type. */
function isJson(request: Request): boolean {
  const type = request.headers.get("content-type")?.split(";")[0];
  return type?.trim().toLowerCase() === "application/json";
}

/** The contract's fields of the screen's body, each value as it came. */
function contractFields(entered: unknown): Record<string, unknown> {
  const source = (entered ?? {}) as Record<string, unknown>;
  return Object.fromEntries(OFFER_FIELDS.map((field) => [field, source[field]]));
}

/** The problems with a code of the closed list, holding nothing else of the reply. */
function offerProblems(problems: UpstreamProblem[]): OfferProblem[] {
  return problems.flatMap((problem) => {
    const code = problem?.code as OfferProblemCode;
    if (!OFFER_PROBLEM_CODES.includes(code)) return [];
    const part = problem.part as OfferPart;
    return [OFFER_PARTS.includes(part) ? { code, part } : { code }];
  });
}

export async function POST(request: Request): Promise<Response> {
  const logger = createApiLogger(
    request.method,
    request.url,
    request.headers.get("x-correlation-id") ?? undefined,
    { module: "mk47app-api-offers-api" },
  );
  const startTime = logRequestStart(logger);

  function failed(response: NextResponse, error: unknown): NextResponse {
    logRequestError(logger, startTime, error, response.status);
    return response;
  }

  function answered(reply: OfferReply): NextResponse {
    logRequestSuccess(logger, startTime, 200);
    return NextResponse.json(reply);
  }

  try {
    const session = await readSession();
    if (!session) {
      return failed(bffError(401, "auth.errors.cannotRecord"), new Error("no session"));
    }

    if (!isJson(request)) return failed(bffError(400, INVALID), new Error("not sent as JSON"));

    let entered: unknown;
    try {
      entered = await request.json();
    } catch (error) {
      return failed(bffError(400, INVALID), error);
    }

    const result = await upstreamFetch("/api/v1/offers", {
      method: "POST",
      body: contractFields(entered),
      token: session.token,
    });
    if (!result.reached) return failed(bffError(504, UNAVAILABLE), new Error("not reached"));

    // Every reply with a valid time renews the session's pair, a session from
    // before a restart included: its time can then be measured again.
    await updateSessionTime(result.serverTime, result.receivedAt);
    const timed = <T extends Response>(response: T) => withServerTime(response, result.serverTime);

    const body = (result.body ?? {}) as UpstreamBody;
    if (result.status === 200 && body.outcome === "recorded") {
      return timed(answered({ outcome: "recorded", problems: [] }));
    }

    const problems = (Array.isArray(body.problems) ? body.problems : []) as UpstreamProblem[];
    const status = mapUpstreamStatus(
      result.status,
      problems.map((problem) => problem?.code),
    );

    if (status === 422) {
      const error = new Error("mk47app-api answered INVALID_REQUEST");
      error.name = "UpstreamInvalidRequest";
      return timed(failed(bffError(status, INVALID), error));
    }

    const refusal = result.status === 422 ? offerProblems(problems) : [];
    if (refusal.length > 0) return timed(answered({ outcome: "refused", problems: refusal }));

    const key = status === 401 ? "auth.errors.cannotRecord" : UNAVAILABLE;
    return timed(failed(bffError(status, key), new Error("not recorded")));
  } catch (error) {
    return failed(bffError(502, UNAVAILABLE), error);
  }
}

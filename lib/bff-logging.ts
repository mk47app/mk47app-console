import type { Logger } from "pino";

import { env } from "@/lib/env";

/** Lines about inbound requests that did not fail. Failures are always written. */
function writesRequests(): boolean {
  return env.logRequests && env.logApiInbound;
}

/**
 * What may be written about an error. Never its message or stack: they can quote
 * a request or a reply, and with it a password, a token or an offer.
 */
export function errorFields(error: unknown): { errorName: string; errorCode?: string } {
  if (!(error instanceof Error)) return { errorName: typeof error };
  const code = (error.cause as { code?: unknown } | undefined)?.code;
  return { errorName: error.name, errorCode: typeof code === "string" ? code : undefined };
}

/** Returns the start time the two functions below take. */
export function logRequestStart(logger: Logger): number {
  if (writesRequests()) logger.info("request started");
  return performance.now();
}

export function logRequestSuccess(logger: Logger, startTime: number, status: number): void {
  if (!writesRequests()) return;
  logger.info({ status, durationMs: Math.round(performance.now() - startTime) }, "request done");
}

export function logRequestError(
  logger: Logger,
  startTime: number,
  error: unknown,
  status: number,
): void {
  logger.error(
    { status, durationMs: Math.round(performance.now() - startTime), ...errorFields(error) },
    "request failed",
  );
}

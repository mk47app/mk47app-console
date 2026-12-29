import { NextResponse } from "next/server";

import { SERVER_TIME_HEADER } from "@/lib/constants";
import { t } from "@/lib/i18n";

const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-](\d{2}):(\d{2}))$/;

/** Whether a value is an RFC 3339 date-time of a real date, as `server_time` must be. */
export function isServerTime(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = DATE_TIME.exec(value);
  if (!match) return false;
  const [year, month, day, hour, minute, second, offsetHour, offsetMinute] = match
    .slice(1)
    .map((part) => Number(part ?? 0));
  // Day 0 of the next month is the last day of this one.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= lastDay &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    offsetHour <= 23 &&
    offsetMinute <= 59
  );
}

/** The one shape of every error reply: `{ error: string }`. */
export function bffError(status: number, i18nKey: string): NextResponse<{ error: string }> {
  return NextResponse.json({ error: t(i18nKey) }, { status });
}

/**
 * The status the sign-in route answers when mk47app-api's reply is not a success:
 * 401 for a 401, and 502 for every other status, 422 and 503 included.
 */
export function mapSignInStatus(status: number): 401 | 502 {
  return status === 401 ? 401 : 502;
}

/**
 * The status the offer route answers when mk47app-api's reply is not a success.
 * 422 is for INVALID_REQUEST only: the screen tells that case by the status.
 */
export function mapUpstreamStatus(
  status: number,
  problemCodes: readonly unknown[] = [],
): 401 | 422 | 502 | 503 {
  if (status === 401 || status === 503) return status;
  if (status === 422 && problemCodes.includes("INVALID_REQUEST")) return 422;
  return 502;
}

/**
 * Sets `x-server-time` to mk47app-api's `server_time`, unchanged. Without a valid
 * value there is no header: the console's own clock is never put there.
 */
export function withServerTime<T extends Response>(response: T, serverTime: unknown): T {
  if (isServerTime(serverTime)) response.headers.set(SERVER_TIME_HEADER, serverTime);
  return response;
}

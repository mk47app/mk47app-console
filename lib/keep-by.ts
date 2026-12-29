/**
 * The latest time a sending may be kept, on mk47app-api's clock: the held time,
 * plus the time measured on the screen's forward-only timer from its receipt to
 * the ask, plus the window. The device clock is never read.
 */
import { KEEP_BY_WINDOW_MS } from "@/lib/constants";
import type { HeldTime } from "@/lib/server-time";

/** RFC 3339 in UTC, in whole seconds, rounded downwards. */
export function keepBy({ serverTime, receivedAt }: HeldTime, askedAt: number): string {
  // The time passed is rounded down on its own, so that adding it cannot round up.
  const latest = Date.parse(serverTime) + Math.floor(askedAt - receivedAt) + KEEP_BY_WINDOW_MS;
  return new Date(Math.floor(latest / 1000) * 1000).toISOString().replace(".000Z", "Z");
}

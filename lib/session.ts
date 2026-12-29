/**
 * The session, held in an httpOnly cookie that ends with the browser session.
 * Server only; only route handlers write it (Next refuses a write elsewhere).
 */
import { cookies } from "next/headers";

import { isServerTime } from "@/lib/bff";
import { SESSION_COOKIE_NAME, TIMER_RUN_KEY } from "@/lib/constants";
import { env } from "@/lib/env";

export interface Session {
  token: string;
  /** The newest `server_time`, and the server timer's run and reading at its receipt. */
  serverTime?: unknown;
  timerRun?: unknown;
  receivedAt?: unknown;
}

/**
 * Identifies this process's run of the forward-only timer: readings of two runs
 * cannot be compared. Held on globalThis so route handlers and pages read the same.
 */
function timerRunId(): string {
  const key = Symbol.for(TIMER_RUN_KEY);
  const held = globalThis as { [key: symbol]: string | undefined };
  held[key] ??= crypto.randomUUID();
  return held[key];
}

async function writeSession(token: string, serverTime: string, receivedAt: bigint): Promise<void> {
  const session: Session = {
    token,
    serverTime,
    timerRun: timerRunId(),
    receivedAt: receivedAt.toString(),
  };
  (await cookies()).set(SESSION_COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProduction,
    path: "/",
  });
}

export async function readSession(): Promise<Session | undefined> {
  const value = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!value) return undefined;
  try {
    const session = JSON.parse(value) as Session | null;
    return typeof session?.token === "string" && session.token ? session : undefined;
  } catch {
    return undefined;
  }
}

/** Signs in. Sets nothing and answers false without a token and a valid `server_time`. */
export async function startSession(
  token: unknown,
  serverTime: unknown,
  receivedAt: bigint,
): Promise<boolean> {
  if (typeof token !== "string" || !token || !isServerTime(serverTime)) return false;
  await writeSession(token, serverTime, receivedAt);
  return true;
}

/** Keeps the newest `server_time` of a session. Never creates a session. */
export async function updateSessionTime(serverTime: unknown, receivedAt: bigint): Promise<void> {
  const session = await readSession();
  if (session && isServerTime(serverTime)) {
    await writeSession(session.token, serverTime, receivedAt);
  }
}

/**
 * The time on mk47app-api's clock now: `server_time` plus the time passed on the
 * forward-only timer, rounded down. Null when it cannot be measured. The wall
 * clock is never used.
 */
export function workOutLoadTime({ serverTime, timerRun, receivedAt }: Session): string | null {
  if (!isServerTime(serverTime) || timerRun !== timerRunId()) return null;
  if (typeof receivedAt !== "string" || !/^\d+$/.test(receivedAt)) return null;
  const passed = process.hrtime.bigint() - BigInt(receivedAt);
  if (passed < 0n) return null;
  return new Date(Date.parse(serverTime) + Number(passed / 1_000_000n)).toISOString();
}

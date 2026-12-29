import { isServerTime } from "@/lib/bff";
import { errorFields } from "@/lib/bff-logging";
import { UPSTREAM_TIMEOUT_MS } from "@/lib/constants";
import { env } from "@/lib/env";
import { rootLogger } from "@/lib/logging";

export type UpstreamResult =
  /** Unreachable, or the whole reply did not arrive in time. */
  | { reached: false }
  | {
      reached: true;
      status: number;
      /** The reply's JSON, or undefined when it cannot be read. */
      body: unknown;
      /** `server_time` of the reply, only when it is valid. */
      serverTime: string | undefined;
      /** The server timer's reading when the reply arrived. */
      receivedAt: bigint;
    };

function readJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * One call to mk47app-api, from the server only. Nothing retries. The log holds
 * the path, status and duration: no address, header or body.
 */
export async function upstreamFetch(
  path: `/${string}`,
  { method, body, token }: { method: string; body?: unknown; token?: string },
): Promise<UpstreamResult> {
  const url = `${env.apiBaseUrl.replace(/\/+$/, "")}${path}`;
  const headers: Record<string, string> = { accept: "application/json" };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const startTime = performance.now();
  const fields = () => ({
    upstreamPath: path,
    method,
    durationMs: Math.round(performance.now() - startTime),
  });

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      redirect: "manual",
      signal: controller.signal,
    });
    const receivedAt = process.hrtime.bigint();
    const json = readJson(await response.text());
    const serverTime = (json as { server_time?: unknown } | null | undefined)?.server_time;

    if (env.logUpstreamCalls) {
      rootLogger().info({ ...fields(), status: response.status }, "upstream call");
    }
    return {
      reached: true,
      status: response.status,
      body: json,
      serverTime: isServerTime(serverTime) ? serverTime : undefined,
      receivedAt,
    };
  } catch (error) {
    rootLogger().error({ ...fields(), ...errorFields(error) }, "upstream call failed");
    return { reached: false };
  } finally {
    clearTimeout(timeout);
  }
}

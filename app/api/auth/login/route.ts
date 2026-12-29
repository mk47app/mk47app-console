/** Signs the operator in at mk47app-api. The token stays in the server session. */
import { NextResponse } from "next/server";

import { bffError, mapSignInStatus, withServerTime } from "@/lib/bff";
import { logRequestError, logRequestStart, logRequestSuccess } from "@/lib/bff-logging";
import { createApiLogger } from "@/lib/logging";
import { startSession } from "@/lib/session";
import { upstreamFetch } from "@/lib/upstream-fetch";

interface Credentials {
  username?: unknown;
  password?: unknown;
}

const CANNOT_RECORD = "auth.errors.cannotRecord";

export async function POST(request: Request): Promise<Response> {
  const logger = createApiLogger(
    request.method,
    request.url,
    request.headers.get("x-correlation-id") ?? undefined,
    { module: "mk47app-api-auth-api" },
  );
  const startTime = logRequestStart(logger);

  function failed(response: NextResponse, error: unknown): NextResponse {
    logRequestError(logger, startTime, error, response.status);
    return response;
  }

  let entered: Credentials | null;
  try {
    entered = (await request.json()) as Credentials | null;
  } catch (error) {
    return failed(bffError(400, "common.errors.invalidRequest"), error);
  }

  try {
    // mk47app-api judges the values; a missing or wrong one is its 401.
    const result = await upstreamFetch("/api/v1/auth/login", {
      method: "POST",
      body: { username: entered?.username, password: entered?.password },
    });
    if (!result.reached) {
      return failed(bffError(504, CANNOT_RECORD), new Error("not reached"));
    }

    const token = (result.body as { token?: unknown } | null | undefined)?.token;
    if (
      result.status === 200 &&
      (await startSession(token, result.serverTime, result.receivedAt))
    ) {
      logRequestSuccess(logger, startTime, 200);
      return withServerTime(NextResponse.json({}), result.serverTime);
    }

    const response = bffError(mapSignInStatus(result.status), CANNOT_RECORD);
    return failed(withServerTime(response, result.serverTime), new Error("sign-in refused"));
  } catch (error) {
    return failed(bffError(502, CANNOT_RECORD), error);
  }
}

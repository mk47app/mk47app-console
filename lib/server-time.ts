/** mk47app-api's time as the screens receive it. Used in the browser. */
import { SERVER_TIME_HEADER } from "@/lib/constants";

export interface HeldTime {
  /** `server_time`, as mk47app-api wrote it. */
  serverTime: string;
  /** The forward-only timer's reading (`performance.now()`) when it arrived. */
  receivedAt: number;
}

/** Reads `x-server-time` as the reply arrives. Undefined when the reply has none. */
export function readServerTime(response: Response): HeldTime | undefined {
  const serverTime = response.headers.get(SERVER_TIME_HEADER);
  return serverTime ? { serverTime, receivedAt: performance.now() } : undefined;
}

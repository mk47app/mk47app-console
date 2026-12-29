/**
 * `fetch` for this app's routes that need a session. Screens get it from
 * `useAuthFetch` (components/offer/offer-session-provider), which supplies the handlers.
 */
import { readServerTime, type HeldTime } from "@/lib/server-time";

export interface AuthFetchHandlers {
  onServerTime: (time: HeldTime) => void;
  onUnauthorized: () => void;
}

export async function authFetch(
  input: `/${string}`,
  init: RequestInit | undefined,
  { onServerTime, onUnauthorized }: AuthFetchHandlers,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("content-type")) headers.set("content-type", "application/json");

  const response = await fetch(input, { ...init, headers });

  // The time first: a 401 is a reply that carries one too.
  const time = readServerTime(response);
  if (time) onServerTime(time);
  if (response.status === 401) onUnauthorized();
  return response;
}

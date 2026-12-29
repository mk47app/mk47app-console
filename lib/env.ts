/**
 * Server-only settings (see .env.example). Each is read when it is used, so one
 * build runs against any environment. Never import this from a client component.
 */

/** A logging switch is on unless it is set to "false". */
function isOn(value: string | undefined): boolean {
  return value !== "false";
}

export const env = {
  /** Address of mk47app-api, with any path prefix it has. */
  get apiBaseUrl(): string {
    const value = process.env.MK47APP_API_BASE_URL;
    if (!value) throw new Error("MK47APP_API_BASE_URL is not set");
    return value;
  },
  get logLevel(): string {
    return process.env.LOG_LEVEL || "info";
  },
  get logRequests(): boolean {
    return isOn(process.env.LOG_REQUESTS);
  },
  get logUpstreamCalls(): boolean {
    return isOn(process.env.LOG_UPSTREAM_CALLS);
  },
  get logApiInbound(): boolean {
    return isOn(process.env.LOG_API_INBOUND);
  },
  get isProduction(): boolean {
    return process.env.NODE_ENV === "production";
  },
};

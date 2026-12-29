/** Values shared across the app. Nothing secret or server-only belongs here. */

/** Reply header that carries mk47app-api's time to the screen, unchanged. */
export const SERVER_TIME_HEADER = "x-server-time";

/** Longest the server waits for mk47app-api, the whole reply included. */
export const UPSTREAM_TIMEOUT_MS = 10_000;

/** Longest the offer screen waits for an outcome, from the ask. */
export const SCREEN_WAIT_MS = 10_000;

/** How long after the ask, on mk47app-api's clock, a sending may still be kept. */
export const KEEP_BY_WINDOW_MS = 8_000;

export const SESSION_COOKIE_NAME = "mk47app_console_session";

/** Name under which one server process holds its timer run's identifier on globalThis. */
export const TIMER_RUN_KEY = "mk47app.console.timerRunId";

/** Name under which one server process holds its root logger on globalThis. */
export const ROOT_LOGGER_KEY = "mk47app.console.rootLogger";

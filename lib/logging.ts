import pino, { type Logger } from "pino";

import { ROOT_LOGGER_KEY } from "@/lib/constants";
import { env } from "@/lib/env";

const key = Symbol.for(ROOT_LOGGER_KEY);
const held = globalThis as { [key]?: Logger };

/** The one Pino root of this Node process. */
export function rootLogger(): Logger {
  const level = env.logLevel;
  held[key] ??= pino(
    { level: level === "silent" || level in pino.levels.values ? level : "info" },
    process.stdout,
  );
  return held[key];
}

/**
 * A child logger for one inbound request. Only the path of the address is kept,
 * and there is no user id: the console does not read the token.
 */
export function createApiLogger(
  method: string,
  url: string,
  correlationId?: string,
  options: { module?: string } = {},
): Logger {
  return rootLogger().child({
    module: options.module,
    method,
    path: new URL(url, "http://localhost").pathname,
    correlationId,
  });
}

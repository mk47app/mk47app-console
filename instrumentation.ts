/** Runs once when a server process starts: makes its one root logger. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { rootLogger } = await import("@/lib/logging");
    rootLogger();
  }
}

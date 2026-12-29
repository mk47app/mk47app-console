/**
 * Browser checks in tests/verify. By default the console runs against the
 * stand-in for mk47app-api. With MK47APP_VERIFY_API_BASE_URL set it runs against
 * that running mk47app-api, and only the checks tagged @live run (tests/README.md).
 */
import { defineConfig, devices } from "@playwright/test";

const CONSOLE_PORT = 3100;
const STUB_PORT = 4010;

const live = process.env.MK47APP_VERIFY_API_BASE_URL;
const apiBaseUrl = live || `http://127.0.0.1:${STUB_PORT}`;

// The checks start a console of their own for the restart and unreachable cases.
process.env.MK47APP_VERIFY_UPSTREAM = apiBaseUrl;
process.env.MK47APP_VERIFY_STUB_URL = live ? "" : apiBaseUrl;

const stub = {
  command: "node tests/fixtures/mk47app-api-stub.mjs",
  port: STUB_PORT,
  env: { STUB_PORT: String(STUB_PORT) },
  reuseExistingServer: false,
};

export default defineConfig({
  testDir: "tests/verify",
  outputDir: "coverage/verify",
  // One stand-in holds the queued replies, so the checks run one at a time.
  workers: 1,
  reporter: "list",
  grep: live ? /@live/ : undefined,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${CONSOLE_PORT}`,
  },
  webServer: [
    ...(live ? [] : [stub]),
    {
      command: `npm run build && npm run start -- --port ${CONSOLE_PORT}`,
      url: `http://localhost:${CONSOLE_PORT}/login`,
      env: { MK47APP_API_BASE_URL: apiBaseUrl, LOG_LEVEL: "warn" },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});

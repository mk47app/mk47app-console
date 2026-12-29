/**
 * Sign-in in a real browser (REQ-08; ACT-16). The route's branches, the 10 second
 * boundary and the cookie's attributes are owned by
 * tests/unit/login-route.test.ts; these checks own what the person sees and what
 * the browser is left with.
 */
import { spawn, type ChildProcess } from "node:child_process";

import { expect, test, type BrowserContext, type Page, type Response } from "@playwright/test";

import auth from "../../data/locales/en/auth.json" with { type: "json" };

const MSG_07 = auth.errors.cannotRecord;
const SESSION_COOKIE = "mk47app_console_session";
const OWN_PORT = 3101;

const STUB_URL = process.env.MK47APP_VERIFY_STUB_URL ?? "";
const UPSTREAM_URL = process.env.MK47APP_VERIFY_UPSTREAM ?? "";

// The made-up identity of the CTR-01 examples, or the one set up in a running mk47app-api.
const operator = {
  username: process.env.MK47APP_VERIFY_USERNAME || "test-operator",
  password: process.env.MK47APP_VERIFY_PASSWORD || "example-password",
};

async function stub(path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`${STUB_URL}/__stub/${path}`, {
    method: body === undefined ? "GET" : "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  expect(response.ok).toBe(true);
  return response.json();
}

/** Queues what the stand-in answers to the next sign-ins. */
const answerWith = (...replies: object[]) => stub("login", replies);

const received = async () => (await stub("calls")) as { path: string; body: unknown }[];

const msg07 = (page: Page) => page.getByRole("alert").filter({ hasText: MSG_07 });

const signInButton = (page: Page) => page.getByRole("button", { name: auth.login.submit });

/** Opens the login screen and waits until its scripts answer the form. */
async function openLogin(page: Page, origin = ""): Promise<void> {
  await page.goto(`${origin}/login`, { waitUntil: "networkidle" });
  await expect(signInButton(page)).toBeVisible();
}

async function fill(page: Page, { username, password }: typeof operator): Promise<void> {
  await page.getByLabel(auth.login.username).fill(username);
  await page.getByLabel(auth.login.password).fill(password);
}

/** Presses the button and gives the sign-in route's reply. */
async function submit(page: Page): Promise<Response> {
  const [response] = await Promise.all([
    page.waitForResponse((reply) => reply.url().endsWith("/api/auth/login")),
    signInButton(page).click(),
  ]);
  return response;
}

async function signIn(page: Page, origin = ""): Promise<Response> {
  await openLogin(page, origin);
  await fill(page, operator);
  return submit(page);
}

async function expectOfferScreen(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/offers\/new$/);
  await expect(signInButton(page)).toHaveCount(0);
  await expect(msg07(page)).toHaveCount(0);
}

/** MSG-07 on the login screen, the form still there, no session and no offer screen. */
async function expectRefused(page: Page, context: BrowserContext): Promise<void> {
  await expect(msg07(page)).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  await expect(signInButton(page)).toBeVisible();
  expect(await context.cookies()).toEqual([]);
}

async function expectErrorReply(response: Response, status: number): Promise<void> {
  expect(response.status()).toBe(status);
  const body = (await response.json()) as Record<string, unknown>;
  expect(Object.keys(body)).toEqual(["error"]);
  expect(typeof body.error).toBe("string");
}

/** A console server of this file's own, from the build the checks already made. */
async function startConsole(apiBaseUrl: string): Promise<{ stop: () => Promise<void> }> {
  const origin = `http://localhost:${OWN_PORT}`;
  const answers = () =>
    fetch(`${origin}/login`).then(
      (response) => response.ok,
      () => false,
    );
  expect(await answers(), `port ${OWN_PORT} is already in use`).toBe(false);

  const server: ChildProcess = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", String(OWN_PORT)],
    {
      env: { ...process.env, MK47APP_API_BASE_URL: apiBaseUrl, LOG_LEVEL: "silent" },
      stdio: "ignore",
    },
  );
  const exited = new Promise<void>((resolve) => server.once("exit", () => resolve()));
  const stop = async () => {
    server.kill();
    await exited;
    await expect.poll(answers).toBe(false);
  };
  try {
    await expect.poll(answers, { timeout: 30_000 }).toBe(true);
  } catch (error) {
    await stop();
    throw error;
  }
  return { stop };
}

test.beforeEach(async () => {
  if (STUB_URL) await stub("reset", {});
});

test("TCS-001: sign-in succeeds and reaches the offer screen @live", async ({ page }) => {
  const serverTime = "2027-01-04T10:00:00.123456+05:30";
  // Kept exactly as entered: the space at the start is part of the username.
  const entered = STUB_URL ? { ...operator, username: ` ${operator.username}` } : operator;
  if (STUB_URL) {
    await answerWith({ status: 200, body: { token: "example-token", server_time: serverTime } });
  }

  await openLogin(page);
  await fill(page, entered);
  const response = await submit(page);

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({});
  await expectOfferScreen(page);
  if (STUB_URL) {
    expect(response.headers()["x-server-time"]).toBe(serverTime);
    expect(await received()).toEqual([{ path: "/api/v1/auth/login", body: entered }]);
  }
});

test("TCS-002: ACT-16 a wrong password, then an unreadable reply, each show MSG-07", async ({
  page,
  context,
}) => {
  await answerWith(
    { status: 401, body: { outcome: "refused", problems: [{ code: "UNAUTHORIZED" }] } },
    { status: 200, raw: "<html>not JSON", delayMs: 1_500 },
  );
  await openLogin(page);
  await fill(page, operator);
  await expect(msg07(page)).toHaveCount(0);

  await expectErrorReply(await submit(page), 401);
  await expectRefused(page, context);

  // The second submit puts MSG-07 away, so seeing it again is this reply's doing.
  const second = page.waitForResponse((reply) => reply.url().endsWith("/api/auth/login"));
  await signInButton(page).click();
  await expect(msg07(page)).toHaveCount(0);
  await expectErrorReply(await second, 502);
  await expectRefused(page, context);
  expect(await received()).toHaveLength(2);
});

const SERVER_TIME = "2027-01-04T10:00:00Z";
const notSuccess: [string, number, object][] = [
  ["200 without a token", 200, { server_time: SERVER_TIME }],
  ["200 without server_time", 200, { token: "example-token" }],
  [
    "200 with a server_time that is not valid",
    200,
    { token: "example-token", server_time: "soon" },
  ],
  ["403", 403, {}],
  ["422 with INVALID_REQUEST", 422, { problems: [{ code: "INVALID_REQUEST" }] }],
  ["500", 500, {}],
];

for (const [name, status, body] of notSuccess) {
  test(`TCS-003: a reply of ${name} shows MSG-07`, async ({ page, context }) => {
    await answerWith({ status, body });

    await expectErrorReply(await signIn(page), 502);

    await expectRefused(page, context);
  });
}

test("TCS-004: an unreachable mk47app-api shows MSG-07", async ({ page, context }) => {
  // Nothing listens on port 9 of this machine, so the connection is refused.
  const own = await startConsole("http://127.0.0.1:9");
  try {
    const response = await signIn(page, `http://localhost:${OWN_PORT}`);

    await expectErrorReply(response, 504);
    expect(response.headers()["x-server-time"]).toBeUndefined();
    await expectRefused(page, context);
  } finally {
    await own.stop();
  }
});

test("TCS-004: no reply shows MSG-07 after 10 seconds", async ({ page, context }) => {
  await answerWith({ hang: true });
  await openLogin(page);
  await fill(page, operator);
  const started = Date.now();

  const response = await submit(page);

  const waited = Date.now() - started;
  expect(waited).toBeGreaterThanOrEqual(9_900);
  expect(waited).toBeLessThan(11_000);
  await expectErrorReply(response, 504);
  expect(response.headers()["x-server-time"]).toBeUndefined();
  await expectRefused(page, context);
});

test("TCS-006: sign-in with both fields empty shows MSG-07 @live", async ({ page, context }) => {
  await openLogin(page);

  await expectErrorReply(await submit(page), 401);

  await expectRefused(page, context);
  if (STUB_URL) {
    expect(await received()).toEqual([
      { path: "/api/v1/auth/login", body: { username: "", password: "" } },
    ]);
  }
});

test("TCS-067: the login screen shows its form with a session @live", async ({ page, context }) => {
  await signIn(page);
  await expectOfferScreen(page);
  expect((await context.cookies()).map((cookie) => cookie.name)).toEqual([SESSION_COOKIE]);

  await openLogin(page);

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel(auth.login.username)).toBeVisible();
  await expect(page.getByLabel(auth.login.password)).toBeVisible();
  await fill(page, operator);
  expect((await submit(page)).status()).toBe(200);
  await expectOfferScreen(page);
});

test("TCS-068: nothing the screen can read holds the token @live", async ({ page, context }) => {
  const replies: Response[] = [];
  page.on("response", (reply) => replies.push(reply));

  await signIn(page);
  await expectOfferScreen(page);
  await page.waitForLoadState("networkidle");

  // The token is read where scripts cannot: the httpOnly session cookie.
  const [cookie] = await context.cookies();
  expect(cookie).toMatchObject({ name: SESSION_COOKIE, httpOnly: true, sameSite: "Strict" });
  const { token } = JSON.parse(decodeURIComponent(cookie.value)) as { token: string };
  expect(token).toBeTruthy();

  expect(replies.some((reply) => reply.url().endsWith("/api/auth/login"))).toBe(true);
  for (const reply of replies) {
    // A redirect has no body to read.
    const body = await reply.text().catch(() => "");
    expect(body, `body of ${reply.url()}`).not.toContain(token);
    // Set-Cookie is the one header that carries the session. A browser never
    // shows it to scripts, and the cookie it sets must be httpOnly.
    for (const { name, value } of await reply.headersArray()) {
      if (name.toLowerCase() === "set-cookie") {
        expect(value).toMatch(/;\s*HttpOnly/i);
      } else {
        expect(value, `header ${name} of ${reply.url()}`).not.toContain(token);
      }
    }
  }

  const readable = await page.evaluate(async () =>
    JSON.stringify({
      cookie: document.cookie,
      local: { ...localStorage },
      session: { ...sessionStorage },
      databases: await indexedDB.databases(),
      caches: await caches.keys(),
      url: location.href,
    }),
  );
  expect(readable).not.toContain(token);
  expect(readable).not.toContain(SESSION_COOKIE);
  expect(JSON.parse(readable)).toMatchObject({ databases: [], caches: [] });
});

test("TCS-069: a reload keeps the offer screen, a server restart asks to sign in @live", async ({
  page,
}) => {
  const origin = `http://localhost:${OWN_PORT}`;
  let own = await startConsole(UPSTREAM_URL);
  try {
    await signIn(page, origin);
    await expectOfferScreen(page);

    await page.reload({ waitUntil: "networkidle" });
    await expectOfferScreen(page);

    await own.stop();
    own = await startConsole(UPSTREAM_URL);
    await page.reload({ waitUntil: "networkidle" });

    await expect(page).toHaveURL(/\/login$/);
    await expect(signInButton(page)).toBeVisible();
    await expect(msg07(page)).toHaveCount(0);
  } finally {
    await own.stop();
  }
});

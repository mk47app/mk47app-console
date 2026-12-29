/**
 * Recording an offer in a real browser (REQ-01 to REQ-11), against the stand-in
 * for mk47app-api. The route's reply shaping is owned by
 * tests/unit/offers-route.test.ts, the latest time by keep-by.test.ts, the
 * confirmation and identity rules by offer-state.test.ts and record-offer.test.ts,
 * and the message wording rules by offer-messages.test.ts. These checks own what
 * the person sees, what leaves the browser and what it is left with.
 */
import { spawn, type ChildProcess } from "node:child_process";

import { expect, test, type Locator, type Page } from "@playwright/test";

import auth from "../../data/locales/en/auth.json" with { type: "json" };
import offers from "../../data/locales/en/offers.json" with { type: "json" };

const STUB_URL = process.env.MK47APP_VERIFY_STUB_URL ?? "";
const UPSTREAM_URL = process.env.MK47APP_VERIFY_UPSTREAM ?? "";
const OWN_ORIGIN = "http://localhost:3101";
const SESSION_COOKIE = "mk47app_console_session";
const TOKEN = "example-token";
const ROUTE = "/api/mk47app-api/offers";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UTC_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** The made-up identity of the CTR-01 examples. */
const operator = { username: "test-operator", password: "example-password" };

type Stock = keyof typeof offers.stock;

interface Offer {
  shop: string;
  items: string;
  price_or_discount: string;
  conditions: string;
  start_date: string;
  end_date: string;
  stock_statements: Stock[];
}

/** The wording of each stock statement as TCS-073 states it, not as the locale file has it. */
const STOCK_WORDINGS: Record<Stock, string> = {
  while_stock_lasts: "the offer lasts while stock lasts",
  held_until_end_date: "the shop holds the item in stock until the end date",
};

/** Offer O1 of the test cases. */
const O1: Offer = {
  shop: "Test Shop",
  items: "Rice 5 kg bag",
  price_or_discount: "10% off",
  conditions: "One per customer",
  start_date: "2031-03-05",
  end_date: "2031-04-25",
  stock_statements: ["while_stock_lasts"],
};

const NOTHING: Offer = {
  shop: "",
  items: "",
  price_or_discount: "",
  conditions: "",
  start_date: "",
  end_date: "",
  stock_statements: [],
};

type Sent = Offer & { attempt_id: string; keep_by: string; shop_agreement_confirmed: boolean };

const TEXT_PARTS = [
  "shop",
  "items",
  "price_or_discount",
  "conditions",
  "start_date",
  "end_date",
] as const;

async function stub(path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`${STUB_URL}/__stub/${path}`, {
    method: body === undefined ? "GET" : "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  expect(response.ok).toBe(true);
  return response.json();
}

/** Queues what the stand-in answers to the next record requests. */
const answerWith = (...replies: object[]) => stub("offers", replies);

const release = () => stub("release", {});

/** The record requests the stand-in received. */
async function received(): Promise<Sent[]> {
  const calls = (await stub("calls")) as { path: string; body: Sent }[];
  return calls.filter(({ path }) => path === "/api/v1/offers").map(({ body }) => body);
}

/** `server_time` in the contract's form, some milliseconds from now. */
const serverTime = (ahead = 0) =>
  new Date(Date.now() + ahead).toISOString().replace(/\.\d{3}Z$/, "Z");

const reply = (
  status: number,
  outcome: "recorded" | "refused" | "failed",
  problems: object[] = [],
  time = serverTime(),
) => ({ status, body: { outcome, problems, server_time: time } });

const recorded = () => reply(200, "recorded");
const unavailable = () => reply(503, "failed");
const invalid = () => reply(422, "refused", [{ code: "INVALID_REQUEST" }]);
const tokenRefused = () => reply(401, "refused", [{ code: "UNAUTHORIZED" }]);

const submitButton = (page: Page) => page.getByRole("button", { name: offers.form.submit });
const signInButton = (page: Page) => page.getByRole("button", { name: auth.login.submit });
const msg = (page: Page, id: number) => page.locator(`[data-message="MSG-0${id}"]`);
const msg07 = (page: Page) => page.getByRole("alert").filter({ hasText: auth.errors.cannotRecord });
const box = (page: Page, part: (typeof TEXT_PARTS)[number]) =>
  page.getByLabel(offers.parts[part], { exact: true });
const stockBox = (page: Page, statement: Stock) => page.getByLabel(offers.stock[statement]);
const agreement = (page: Page) => page.getByLabel(offers.agreement.label);

/** Fills the login form already on the page and waits for the offer screen. */
async function signInHere(page: Page): Promise<void> {
  await page.getByLabel(auth.login.username).fill(operator.username);
  await page.getByLabel(auth.login.password).fill(operator.password);
  await signInButton(page).click();
  await expect(submitButton(page)).toBeVisible();
}

async function signIn(page: Page, origin = ""): Promise<void> {
  await page.goto(`${origin}/login`, { waitUntil: "networkidle" });
  await signInHere(page);
}

/** A full load of the offer screen, its scripts running. */
async function load(page: Page, origin = ""): Promise<void> {
  await page.goto(`${origin}/offers/new`, { waitUntil: "networkidle" });
  await expect(submitButton(page)).toBeVisible();
}

async function state(page: Page, offer: Offer = O1, tick = true): Promise<void> {
  for (const part of TEXT_PARTS) await box(page, part).fill(offer[part]);
  for (const statement of offer.stock_statements) await stockBox(page, statement).check();
  if (tick) await agreement(page).check();
}

/** Asks to record and gives the offer route's reply to the screen. */
async function ask(page: Page) {
  const [response] = await Promise.all([
    page.waitForResponse((each) => each.url().endsWith(ROUTE)),
    submitButton(page).click(),
  ]);
  return response;
}

/** Asks while the stand-in holds its reply, and waits until it has the request. */
async function askAndHold(page: Page, held: object): Promise<void> {
  const before = (await received()).length;
  await answerWith({ ...held, hold: true });
  await submitButton(page).click();
  await expect.poll(async () => (await received()).length).toBe(before + 1);
  await expect(msg(page, 4)).toHaveText(offers.messages.waiting);
}

/** An ask that must send nothing shows MSG-05 and leaves the stand-in as it was. */
async function askBlocked(page: Page): Promise<void> {
  const before = (await received()).length;
  const sent: string[] = [];
  const watch = (request: { url: () => string }) => void sent.push(request.url());
  page.on("request", watch);
  await submitButton(page).click();
  await expect(msg(page, 5)).toHaveText(offers.messages.failed, { timeout: 1_000 });
  await page.waitForTimeout(300);
  page.off("request", watch);
  expect(sent.filter((url) => url.endsWith(ROUTE))).toEqual([]);
  expect(await received()).toHaveLength(before);
}

async function expectForm(page: Page, offer: Offer, ticked: boolean): Promise<void> {
  for (const part of TEXT_PARTS) await expect(box(page, part)).toHaveValue(offer[part]);
  for (const statement of Object.keys(offers.stock) as Stock[]) {
    await expect(stockBox(page, statement)).toBeChecked({
      checked: offer.stock_statements.includes(statement),
    });
  }
  await expect(agreement(page)).toBeChecked({ checked: ticked });
}

async function expectLoginForm(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel(auth.login.username)).toBeVisible();
  await expect(page.getByLabel(auth.login.password)).toBeVisible();
  await expect(signInButton(page)).toBeVisible();
}

/** A console server of the test's own, from the build the checks already made. */
async function startConsole(): Promise<{ stop: () => Promise<void>; logs: () => string }> {
  const answers = () =>
    fetch(`${OWN_ORIGIN}/login`).then(
      (response) => response.ok,
      () => false,
    );
  expect(await answers(), "port 3101 is already in use").toBe(false);

  let output = "";
  const server: ChildProcess = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", new URL(OWN_ORIGIN).port],
    { env: { ...process.env, MK47APP_API_BASE_URL: UPSTREAM_URL, LOG_LEVEL: "debug" } },
  );
  server.stdout?.on("data", (chunk) => (output += chunk));
  server.stderr?.on("data", (chunk) => (output += chunk));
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
  return { stop, logs: () => output };
}

/** Everything the browser keeps that its scripts can read, and the address. */
async function readableByScripts(page: Page): Promise<string> {
  return page.evaluate(async () =>
    JSON.stringify({
      cookie: document.cookie,
      local: { ...localStorage },
      session: { ...sessionStorage },
      databases: await indexedDB.databases(),
      caches: await caches.keys(),
      history: history.state,
      url: location.href,
    }),
  );
}

/** Types a date into the box, one key at a time, and checks the year at each. */
async function typeDate(page: Page, input: Locator, keys: string): Promise<string> {
  await input.fill("");
  await input.focus();
  for (const key of keys) {
    await page.keyboard.press(key);
    expect(await input.inputValue()).toMatch(/^(\d{4}-\d{2}-\d{2})?$/);
  }
  return input.inputValue();
}

// The browser's own language sets the order a date box is typed in; the page's
// emulated locale does not. Day, month, year for every check of this file.
test.use({
  launchOptions: { env: { ...process.env, LANG: "en_GB.UTF-8", LANGUAGE: "en_GB" } },
});

test.beforeEach(async () => {
  if (STUB_URL) await stub("reset", {});
});

test("TCS-009: a refused token cannot trap the operator", async ({ page, context }) => {
  await signIn(page);
  await state(page);
  await answerWith(tokenRefused());

  await ask(page);

  await expectLoginForm(page);
  expect((await context.cookies()).map(({ name }) => name)).toContain(SESSION_COOKIE);
  await page.goto("/login", { waitUntil: "networkidle" });
  await expectLoginForm(page);
  await signInHere(page);
  await expect(page).toHaveURL(/\/offers\/new$/);
});

test("TCS-018: each load gets its own time", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page);
  await load(page);
  await state(page);
  await ask(page);
  await expect(msg(page, 1)).toBeVisible();

  await page.waitForTimeout(60_000);
  await load(page);
  await state(page);
  await ask(page);
  await expect(msg(page, 1)).toBeVisible();

  const [first, second] = (await received()).map((each) => Date.parse(each.keep_by));
  expect(second - first).toBeGreaterThanOrEqual(59_000);
  expect(second - first).toBeLessThan(75_000);
});

test("TCS-020: with no held time nothing is sent", async ({ page }) => {
  await signIn(page);
  // The load is served without the time it would hand the page, so none is held.
  let removed = 0;
  await page.route("**/offers/new", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /\[\\"\$\\",\\"\$L\w+\\",null,\{\\"serverTime\\":\\"[^\\"]*\\"\}\]/g,
      () => {
        removed += 1;
        return "null";
      },
    );
    await route.fulfill({ response, body });
  });
  await load(page);
  expect(removed).toBe(1);
  await page.unroute("**/offers/new");
  await state(page);

  await submitButton(page).click();

  await expectLoginForm(page);
  await expect(msg07(page)).toHaveCount(0);
  expect(await received()).toEqual([]);
  await signInHere(page);
  await expectForm(page, O1, true);
});

test("TCS-021: ACT-17 a reload records, a console server restart asks to sign in", async ({
  page,
}) => {
  let own = await startConsole();
  try {
    await signIn(page, OWN_ORIGIN);

    await load(page, OWN_ORIGIN);
    await state(page);
    await ask(page);
    await expect(msg(page, 1)).toBeVisible();
    await expect(signInButton(page)).toHaveCount(0);

    await own.stop();
    own = await startConsole();
    await page.reload({ waitUntil: "networkidle" });

    await expectLoginForm(page);
    await expect(msg07(page)).toHaveCount(0);
  } finally {
    await own.stop();
  }
});

test("TCS-022: the time of an error reply is kept for the next load", async ({ page }) => {
  await signIn(page);
  await state(page);
  const newer = serverTime(3_600_000);
  await answerWith(reply(503, "failed", [], newer));
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();
  const receivedAt = Date.now();
  await page.waitForTimeout(2_000);

  await load(page);
  await state(page);
  const askedAt = Date.now();
  await ask(page);

  const passed = Date.parse((await received())[1].keep_by) - Date.parse(newer) - 8_000;
  expect(passed).toBeGreaterThanOrEqual(1_000);
  expect(passed).toBeLessThanOrEqual(askedAt - receivedAt + 2_000);
});

test("TCS-023: ACT-01 a complete offer is recorded and the parts are sent as typed", async ({
  page,
}) => {
  await signIn(page);
  await state(page);

  const response = await ask(page);

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ outcome: "recorded", problems: [] });
  await expect(msg(page, 1)).toHaveText(offers.messages.recorded);
  await expectForm(page, NOTHING, false);
  const [sent] = await received();
  expect(sent).toEqual({
    ...O1,
    attempt_id: sent.attempt_id,
    keep_by: sent.keep_by,
    shop_agreement_confirmed: true,
  });
});

test("TCS-025: weak input is sent as stated and not judged by the console", async ({ page }) => {
  const weak: Offer = {
    ...O1,
    shop: "   ",
    items: "  ",
    price_or_discount: "abc",
    start_date: "2031-04-25",
    end_date: "2031-03-05",
  };
  await signIn(page);
  await state(page, weak);

  await askAndHold(page, reply(422, "refused", [{ code: "END_BEFORE_START", part: "end_date" }]));

  await expect(page.locator("[data-message]")).toHaveCount(1);
  expect((await received())[0]).toMatchObject({ ...weak, shop_agreement_confirmed: true });
  await release();
  await expect(msg(page, 3)).toContainText(offers.messages.endBeforeStart);
});

test("TCS-028: ACT-03 missing conditions and stock statement are both named", async ({ page }) => {
  const short: Offer = { ...O1, conditions: "", stock_statements: [] };
  await signIn(page);
  await state(page, short);
  await answerWith(
    reply(422, "refused", [
      { code: "MISSING_PART", part: "conditions" },
      { code: "MISSING_PART", part: "stock_statements" },
    ]),
  );

  await ask(page);

  for (const text of [
    offers.messages.notRecorded,
    offers.parts.conditions,
    offers.parts.stock_statements,
    offers.messages.stateAsAgreed,
  ]) {
    await expect(msg(page, 2)).toContainText(text);
  }
  expect((await received())[0]).toMatchObject({ conditions: "", stock_statements: [] });
  await expectForm(page, short, true);
});

test("TCS-030: both stock statements can be ticked and both are sent", async ({ page }) => {
  await signIn(page);
  await state(page, { ...O1, stock_statements: [] }, false);
  for (const statement of ["held_until_end_date", "while_stock_lasts"] as const) {
    await stockBox(page, statement).check();
    await stockBox(page, statement).uncheck();
    await stockBox(page, statement).check();
  }
  await expect(stockBox(page, "while_stock_lasts")).toBeChecked();
  await expect(stockBox(page, "held_until_end_date")).toBeChecked();
  await agreement(page).check();

  await ask(page);

  expect((await received())[0].stock_statements).toEqual([
    "while_stock_lasts",
    "held_until_end_date",
  ]);
  await expect(msg(page, 2)).toContainText(offers.parts.stock_statements);
  await expect(page.locator("[data-message]")).toHaveCount(1);
});

test("TCS-038: while waiting one request is sent and the parts stay editable", async ({ page }) => {
  await signIn(page);
  await state(page);
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url()));

  await askAndHold(page, recorded());

  await expect(submitButton(page)).toBeDisabled();
  for (const part of TEXT_PARTS) await expect(box(page, part)).toBeEditable();
  for (const statement of Object.keys(offers.stock) as Stock[]) {
    await expect(stockBox(page, statement)).toBeEnabled();
  }
  await submitButton(page).click({ force: true });
  await submitButton(page).dispatchEvent("click");
  await box(page, "shop").press("Enter");
  await box(page, "price_or_discount").press("Enter");
  await page.waitForTimeout(500);
  expect(sent.filter((url) => url.endsWith(ROUTE))).toHaveLength(1);
  expect(await received()).toHaveLength(1);
  await expect(msg(page, 4)).toBeVisible();
  await release();
  await expect(msg(page, 1)).toBeVisible();
});

test("TCS-042: a change while waiting is cleared when the outcome is recorded", async ({
  page,
}) => {
  await signIn(page);
  await state(page);
  await askAndHold(page, recorded());

  await box(page, "items").fill("Rice 10 kg bag");
  await expect(agreement(page)).not.toBeChecked();
  await release();

  await expect(msg(page, 1)).toBeVisible();
  await expectForm(page, NOTHING, false);
});

test("TCS-043: a change while waiting stays when the offer is not recorded", async ({ page }) => {
  await signIn(page);
  await state(page);
  await askAndHold(page, unavailable());

  await box(page, "items").fill("Rice 10 kg bag");
  await expect(agreement(page)).not.toBeChecked();
  await release();
  await expect(msg(page, 5)).toBeVisible();
  await expectForm(page, { ...O1, items: "Rice 10 kg bag" }, false);
  await page.waitForTimeout(1_100);
  await agreement(page).check();
  await ask(page);

  const [first, second] = await received();
  expect(second.items).toBe("Rice 10 kg bag");
  expect(second.attempt_id).not.toBe(first.attempt_id);
  expect(Date.parse(second.keep_by)).toBeGreaterThan(Date.parse(first.keep_by));
});

test("TCS-047: ACT-21 a 503, then recorded under the same identity", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(unavailable(), recorded());

  await ask(page);
  await expect(msg(page, 5)).toHaveText(offers.messages.failed);
  await expectForm(page, O1, true);
  await page.waitForTimeout(1_100);
  await ask(page);

  await expect(msg(page, 1)).toBeVisible();
  const [first, second] = await received();
  expect(second).toEqual({ ...first, keep_by: second.keep_by });
  expect(Date.parse(second.keep_by)).toBeGreaterThan(Date.parse(first.keep_by));
});

test("TCS-049: ACT-10 a lost reply and an unchanged repeat", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith({ drop: true });

  await ask(page);
  await expect(msg(page, 5)).toBeVisible();
  await page.waitForTimeout(1_100);
  await ask(page);

  await expect(msg(page, 1)).toBeVisible();
  const [first, second] = await received();
  expect(first.attempt_id).toMatch(UUID);
  expect(second).toEqual({ ...first, keep_by: second.keep_by });
  expect(second.keep_by).not.toBe(first.keep_by);
});

test("TCS-050: ACT-11 a 401 while recording, then sign in again", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(tokenRefused());
  await page.evaluate(() => Object.assign(window, { notReloaded: true }));

  await ask(page);

  await expectLoginForm(page);
  await expect(msg07(page)).toBeVisible();
  await signInHere(page);
  expect(await page.evaluate(() => "notReloaded" in window)).toBe(true);
  await expectForm(page, O1, true);
  await page.waitForTimeout(500);
  expect(await received()).toHaveLength(1);
  await ask(page);
  const [first, second] = await received();
  expect(second).toEqual({ ...first, keep_by: second.keep_by });
});

test("TCS-051: ACT-12 a reload or a closed page loses the attempt", async ({ page, context }) => {
  await signIn(page);
  await state(page);
  await answerWith(unavailable(), unavailable());
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();

  await page.reload({ waitUntil: "networkidle" });
  await expectForm(page, NOTHING, false);
  await page.waitForTimeout(500);
  expect(await received()).toHaveLength(1);
  await state(page);
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();

  await page.close();
  const again = await context.newPage();
  await load(again);
  await expectForm(again, NOTHING, false);
  expect(await received()).toHaveLength(2);
  await state(again);
  await ask(again);

  const identities = (await received()).map((each) => each.attempt_id);
  expect(new Set(identities).size).toBe(3);
});

test("TCS-053: ACT-13 an edit drops the tick", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(unavailable());
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();

  await box(page, "items").fill("Rice 10 kg bag");
  await expect(agreement(page)).not.toBeChecked();
  await ask(page);

  await expect(msg(page, 6)).toHaveText(
    `${offers.messages.notRecorded} ${offers.messages.confirmAgreement}`,
  );
  const [first, second] = await received();
  expect(second.shop_agreement_confirmed).toBe(false);
  expect(second.attempt_id).not.toBe(first.attempt_id);
});

test("TCS-057: ACT-14 after INVALID_REQUEST nothing refused is sent again", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(invalid());

  await ask(page);
  await expect(msg(page, 5)).toHaveText(offers.messages.failed);
  await expectForm(page, O1, true);
  await page.waitForTimeout(500);
  expect(await received()).toHaveLength(1);

  await askBlocked(page);
  await agreement(page).uncheck();
  await agreement(page).check();
  await askBlocked(page);
  await box(page, "items").fill("Rice 10 kg bag");
  await expect(agreement(page)).not.toBeChecked();
  await agreement(page).check();
  await ask(page);

  await expect(msg(page, 1)).toBeVisible();
  const [first, last] = await received();
  expect(last.items).toBe("Rice 10 kg bag");
  expect(last.attempt_id).not.toBe(first.attempt_id);
});

test("TCS-081: a blocked ask shows MSG-05 at once", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(invalid());
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();
  // Notes any MSG-04, however briefly it is on the page.
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.querySelector('[data-message="MSG-04"]')) {
        Object.assign(window, { sawWaiting: true });
      }
    }).observe(document.body, { childList: true, subtree: true });
  });

  await askBlocked(page);
  await askBlocked(page);
  await askBlocked(page);
  await page.waitForTimeout(10_500);

  expect(await page.evaluate(() => "sawWaiting" in window)).toBe(false);
  await expect(msg(page, 5)).toBeVisible();
  await expectForm(page, O1, true);
  expect(await received()).toHaveLength(1);
});

test("TCS-082: the block survives a new sign-in and ends at a reload", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(invalid(), tokenRefused());
  await ask(page);
  await expect(msg(page, 5)).toBeVisible();

  await agreement(page).uncheck();
  await ask(page);
  await expectLoginForm(page);
  await signInHere(page);
  await agreement(page).check();
  await askBlocked(page);

  await page.reload({ waitUntil: "networkidle" });
  await state(page);
  await ask(page);

  await expect(msg(page, 1)).toBeVisible();
  const sent = await received();
  expect(sent).toHaveLength(3);
  expect(sent[2].attempt_id).not.toBe(sent[0].attempt_id);
  expect(sent[2].attempt_id).not.toBe(sent[1].attempt_id);
});

test("TCS-059: ACT-19 nothing recorded is shown, kept or logged", async ({ page, context }) => {
  const marked: Offer = {
    shop: "zzq-shop",
    items: "zzq-items",
    price_or_discount: "zzq-price",
    conditions: "zzq-conditions",
    start_date: "2033-07-19",
    end_date: "2033-08-23",
    stock_statements: ["while_stock_lasts"],
  };
  const consoleLines: string[] = [];
  page.on("console", (line) => consoleLines.push(line.text()));
  const own = await startConsole();
  try {
    await signIn(page, OWN_ORIGIN);
    for (const answer of [recorded(), recorded(), unavailable()]) {
      await state(page, marked);
      await answerWith(answer);
      await ask(page);
      await expect(msg(page, answer.status === 200 ? 1 : 5)).toBeVisible();
    }
    await state(page, marked);
    await answerWith(invalid());
    await ask(page);
    await expect(msg(page, 5)).toBeVisible();

    const offerParts = Object.values(marked).flat();
    const identities = (await received()).map((each) => each.attempt_id);
    expect(identities).toHaveLength(4);
    const hidden = [...offerParts, ...identities, "shop_agreement_confirmed", TOKEN];

    const seen: Record<string, string> = {
      storage: await readableByScripts(page),
      cookies: JSON.stringify(await context.cookies(OWN_ORIGIN)).replaceAll(TOKEN, ""),
      browserConsole: consoleLines.join("\n"),
      // Read before any load: a list held in the page's memory is gone after one.
      "open screen": (await page.locator("body").innerText()) + page.url(),
    };
    for (const path of ["/", "/login", "/offers/new", "/offers", ROUTE]) {
      const response = await page.goto(`${OWN_ORIGIN}${path}`, { waitUntil: "networkidle" });
      seen[`screen ${path}`] = (await page.locator("body").innerText()) + page.url();
      if (path === "/offers") expect(response?.status()).toBe(404);
      // No route reads an offer.
      if (path === ROUTE) expect(response?.status()).toBe(405);
    }
    // The server did log these requests, so the search below is of real lines.
    expect(own.logs()).toContain("mk47app-api-offers-api");
    seen.serverLogs = own.logs();

    for (const [where, text] of Object.entries(seen)) {
      // The page's own markup of an empty form names its fields, not their values.
      for (const value of hidden) expect(text, `${value} in ${where}`).not.toContain(value);
    }
  } finally {
    await own.stop();
  }
});

test("TCS-060: ACT-22 browser storage after a failure and a success", async ({ page }) => {
  await signIn(page);
  await state(page);
  await answerWith(unavailable());

  for (const id of [5, 1]) {
    await ask(page);
    await expect(msg(page, id)).toBeVisible();
    const readable = await readableByScripts(page);
    const [{ attempt_id: identity }] = await received();
    const offerParts = Object.values(O1).flat();
    for (const value of [...offerParts, identity, "shop_agreement_confirmed", TOKEN]) {
      expect(readable).not.toContain(value);
    }
  }
});

test("TCS-062: the browser does not remember the fields", async ({ page }) => {
  await signIn(page);
  await load(page);
  await state(page);
  await ask(page);
  await expect(msg(page, 1)).toBeVisible();

  const fields = page.locator("form input, form textarea, form select");
  await expect(fields).toHaveCount(9);
  for (const field of await fields.all()) {
    await expect(field).toHaveAttribute("autocomplete", "off");
  }
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.goBack({ waitUntil: "networkidle" });

  await expect(submitButton(page)).toBeVisible();
  await expectForm(page, NOTHING, false);
});

test("TCS-074: the browser talks only to the console", async ({ page, baseURL }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url()));

  await signIn(page);
  await state(page);
  await ask(page);
  await expect(msg(page, 1)).toBeVisible();
  await page.waitForLoadState("networkidle");

  expect(await received()).toHaveLength(1);
  expect(sent.some((url) => url.endsWith(ROUTE))).toBe(true);
  expect(new Set(sent.map((url) => new URL(url).origin))).toEqual(new Set([baseURL]));
});

test.describe("in a day/month/year locale outside UTC", () => {
  // Thirteen hours ahead: a date turned into UTC would become the day before.
  test.use({ locale: "en-GB", timezoneId: "Pacific/Auckland" });

  for (const statement of Object.keys(offers.stock) as Stock[]) {
    test(`TCS-073: ACT-27 values go in the contract's forms, ${statement}`, async ({ page }) => {
      await signIn(page);
      await state(page, { ...O1, start_date: "", end_date: "", stock_statements: [] }, false);
      await page.getByLabel(STOCK_WORDINGS[statement]).check();
      // Entering the dates is an edit, so the agreement is given after them.
      expect(await typeDate(page, box(page, "start_date"), "05032031")).toBe("2031-03-05");
      expect(await typeDate(page, box(page, "end_date"), "25042031")).toBe("2031-04-25");
      await agreement(page).check();

      await ask(page);

      const [sent] = await received();
      expect(sent).toMatchObject({
        start_date: "2031-03-05",
        end_date: "2031-04-25",
        stock_statements: [statement],
        shop_agreement_confirmed: true,
      });
      expect(sent.keep_by).toMatch(UTC_DATE_TIME);
      expect(sent.attempt_id).toMatch(UUID);
    });
  }

  test("TCS-031: a date that does not exist is sent empty and named", async ({ page }) => {
    await signIn(page);
    await state(page, { ...O1, end_date: "" });
    expect(await typeDate(page, box(page, "end_date"), "31022031")).toBe("");
    await agreement(page).check();

    await ask(page);

    expect((await received())[0].end_date).toBe("");
    await expect(msg(page, 2)).toContainText(offers.parts.end_date);
  });

  for (const part of ["start_date", "end_date"] as const) {
    test(`TCS-083: ACT-28 no year longer than four digits in the ${part} box`, async ({ page }) => {
      await signIn(page);
      await state(page);
      for (const each of ["start_date", "end_date"] as const) {
        await expect(box(page, each)).toHaveAttribute("max", "9999-12-31");
      }

      const held = await typeDate(page, box(page, part), "0503203112");
      await agreement(page).check();
      await ask(page);
      expect((await received())[0][part]).toBe(held);

      expect(await typeDate(page, box(page, part), "31129999")).toBe("9999-12-31");
      await agreement(page).check();
      await ask(page);
      expect((await received())[1][part]).toBe("9999-12-31");
    });
  }
});

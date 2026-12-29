/**
 * Stand-in for mk47app-api, built from the CTR-01 v1 examples. It serves the
 * browser checks only and holds no real data.
 *
 * The API itself: POST /api/v1/auth/login and POST /api/v1/offers. It keeps no
 * offer: with no queued reply it answers from what that one request holds.
 * Control, for the checks:
 *   POST /__stub/reset    forgets the queued and held replies and the received calls
 *   POST /__stub/login    queues replies, used one for each sign-in, in order
 *   POST /__stub/offers   queues replies, used one for each record request, in order
 *   POST /__stub/release  sends the replies being held
 *   GET  /__stub/calls    the calls received since the last reset
 *
 * A queued reply is { status, body }, { status, raw } (text sent as it is),
 * { hang: true } (no reply) or { drop: true } (the connection is closed with no
 * reply). Any with a status may carry delayMs, or hold: true to wait for release.
 */
import { createServer } from "node:http";

const port = Number(process.env.STUB_PORT ?? 4010);

/** The made-up identity of the contract's examples. */
const OPERATOR = { username: "test-operator", password: "example-password" };

/** The token of the contract's examples. */
const TOKEN = "example-token";

const TEXT_PARTS = ["shop", "items", "price_or_discount", "conditions"];
const DATE_PARTS = ["start_date", "end_date"];

let queued = { login: [], offers: [] };
let held = [];
let calls = [];

/** `server_time` in the contract's form: UTC, whole seconds. */
function serverTime() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** The contract's `signed_in` and `refused` examples. */
function contractReply(sent) {
  if (sent?.username === OPERATOR.username && sent?.password === OPERATOR.password) {
    return { status: 200, body: { token: TOKEN, server_time: serverTime() } };
  }
  return {
    status: 401,
    body: { outcome: "refused", problems: [{ code: "UNAUTHORIZED" }], server_time: serverTime() },
  };
}

/** A real date written as YYYY-MM-DD; anything else counts as not stated. */
function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** What CTR-01 finds wrong in one offer, as far as the request alone can show. */
function offerProblems(offer) {
  const missing = [
    ...TEXT_PARTS.filter((part) => !String(offer?.[part] ?? "").trim()),
    ...DATE_PARTS.filter((part) => !isDate(offer?.[part])),
    ...(offer?.stock_statements?.length === 1 ? [] : ["stock_statements"]),
  ];
  const problems = missing.map((part) => ({ code: "MISSING_PART", part }));
  const { start_date: start, end_date: end } = offer ?? {};
  if (isDate(end)) {
    if (isDate(start) && end < start) problems.push({ code: "END_BEFORE_START", part: "end_date" });
    if (end < serverTime().slice(0, 10)) {
      problems.push({ code: "END_DATE_PAST", part: "end_date" });
    }
  }
  if (offer?.shop_agreement_confirmed !== true) {
    problems.push({ code: "AGREEMENT_NOT_CONFIRMED" });
  }
  return problems;
}

/** The contract's `recorded`, `refused` and token-refused replies. */
function offerReply(sent, authorization) {
  const problems =
    authorization === `Bearer ${TOKEN}` ? offerProblems(sent) : [{ code: "UNAUTHORIZED" }];
  const refusedStatus = problems[0]?.code === "UNAUTHORIZED" ? 401 : 422;
  return {
    status: problems.length ? refusedStatus : 200,
    body: {
      outcome: problems.length ? "refused" : "recorded",
      problems,
      server_time: serverTime(),
    },
  };
}

async function readJson(request) {
  let text = "";
  for await (const chunk of request) text += chunk;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function send(response, status, text) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(text);
}

function deliver(response, reply) {
  if (reply.drop) return response.destroy();
  setTimeout(
    () => send(response, reply.status, reply.raw ?? JSON.stringify(reply.body)),
    reply.delayMs ?? 0,
  );
}

createServer(async (request, response) => {
  const route = `${request.method} ${request.url}`;
  const sent = await readJson(request);

  if (route === "POST /__stub/reset") {
    queued = { login: [], offers: [] };
    held.forEach((each) => each.response.destroy());
    held = [];
    calls = [];
    return send(response, 200, "{}");
  }
  if (route === "POST /__stub/login" || route === "POST /__stub/offers") {
    queued[route.split("/").pop()].push(...sent);
    return send(response, 200, "{}");
  }
  if (route === "POST /__stub/release") {
    held.forEach((each) => deliver(each.response, each.reply));
    held = [];
    return send(response, 200, "{}");
  }
  if (route === "GET /__stub/calls") {
    return send(response, 200, JSON.stringify(calls));
  }

  let reply;
  if (route === "POST /api/v1/auth/login") {
    reply = queued.login.shift() ?? contractReply(sent);
  } else if (route === "POST /api/v1/offers") {
    reply = queued.offers.shift() ?? offerReply(sent, request.headers.authorization);
  } else {
    return send(response, 404, "{}");
  }

  calls.push({ path: request.url, body: sent });
  if (reply.hang) return;
  if (reply.hold) return held.push({ response, reply });
  deliver(response, reply);
}).listen(port, "127.0.0.1");

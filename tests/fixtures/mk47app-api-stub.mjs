/**
 * Stand-in for mk47app-api, built from the CTR-01 v1 examples. It serves the
 * browser checks only and holds no real data.
 *
 * The API itself: POST /api/v1/auth/login.
 * Control, for the checks:
 *   POST /__stub/reset   forgets the queued replies and the received calls
 *   POST /__stub/login   queues replies, used one for each sign-in, in order
 *   GET  /__stub/calls   the calls received since the last reset
 *
 * A queued reply is { status, body }, { status, raw } (text sent as it is) or
 * { hang: true } (no reply). Any of them may carry delayMs.
 */
import { createServer } from "node:http";

const port = Number(process.env.STUB_PORT ?? 4010);

/** The made-up identity of the contract's examples. */
const OPERATOR = { username: "test-operator", password: "example-password" };

let queued = [];
let calls = [];

/** `server_time` in the contract's form: UTC, whole seconds. */
function serverTime() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** The contract's `signed_in` and `refused` examples. */
function contractReply(sent) {
  if (sent?.username === OPERATOR.username && sent?.password === OPERATOR.password) {
    return { status: 200, body: { token: "example-token", server_time: serverTime() } };
  }
  return {
    status: 401,
    body: { outcome: "refused", problems: [{ code: "UNAUTHORIZED" }], server_time: serverTime() },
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

createServer(async (request, response) => {
  const route = `${request.method} ${request.url}`;
  const sent = await readJson(request);

  if (route === "POST /__stub/reset") {
    queued = [];
    calls = [];
    return send(response, 200, "{}");
  }
  if (route === "POST /__stub/login") {
    queued.push(...sent);
    return send(response, 200, "{}");
  }
  if (route === "GET /__stub/calls") {
    return send(response, 200, JSON.stringify(calls));
  }
  if (route !== "POST /api/v1/auth/login") return send(response, 404, "{}");

  calls.push({ path: request.url, body: sent });
  const reply = queued.shift() ?? contractReply(sent);
  if (reply.hang) return;
  setTimeout(
    () => send(response, reply.status, reply.raw ?? JSON.stringify(reply.body)),
    reply.delayMs ?? 0,
  );
}).listen(port, "127.0.0.1");

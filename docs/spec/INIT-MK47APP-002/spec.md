---
contract-version: "3"
skill: write-spec
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: tech-lead
lane: spec
act: author
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-sonnet-5-6
---

# Spec — INIT-MK47APP-002: mk47app-console

The console is the screen where the test operator signs in and records an offer for a shop. It calls mk47app-api over CTR-01 (contract: recording an offer) v1, only from its server. Nothing is deployed. There is no existing application code.

## Open for the owner

**Accepted.** At the sign-off of round 2 the owner confirmed the six console answers (`decisions.md`) and accepted the limits listed to them (the `review` record in this spec's work-manifest, `manifest.yaml`). The listed limits are:

1. If a reply is lost and the operator reloads or closes the page, then enters the offer again, it is saved twice. It is to be settled again before real shops are used.
2. The same happens if they untick and tick the shop's agreement again after a lost reply.
3. In a rare fault case (a later repeat of a kept offer answered INVALID_REQUEST) the screen may never confirm an offer that was saved, and if they then change something and record again both are kept.
4. After a reply that the request is broken (INVALID_REQUEST), only editing a detail lets them try again; ticking again does not.
5. No "please wait" (MSG-04) shows on such a blocked try.

**Not among the listed limits.** One reading of the decision behind limit 4 stands in this spec (SDC-06) and was not listed to the owner as a limit. The tick is part of what was sent. After a refused ticked sending, asking with the tick off is the usual ask without agreement (MSG-06). After a refused unticked sending, ticking and asking sends.

## behaviour

The messages are the PRD's. Their wording lives in the locale files and says what this table says.

| Message | What it tells the person |
|---|---|
| MSG-01 | the offer was recorded and nothing more is needed for it |
| MSG-02 | the offer was not recorded; each missing part, including the shop or a date; state it as the shop agreed |
| MSG-03 | the offer was not recorded; whether the end date is before the start date or already past; give the dates the shop agreed |
| MSG-04 | the offer is being recorded; wait |
| MSG-05 | the offer was not recorded; try again |
| MSG-06 | the offer was not recorded; confirm the shop's agreement, once the shop has given it |
| MSG-07 | this person cannot record an offer; ask the local operator to record it |
| MSG-08 | the offer was not recorded because the shop is not known; state a shop the product knows |

### BEH-01 — Record a complete offer (REQ-01)

The operator states the shop by name, items, price or discount, conditions, start date, end date and the stock statement, ticks the shop's agreement and asks to record. The console sends the parts exactly as stated. Only on outcome `recorded` it shows MSG-01 and clears the parts, the confirmation and the attempt identity.

Negative path: Any other reply never shows MSG-01, including a 200 without outcome `recorded`.

### BEH-02 — Missing part (REQ-02)

The console checks no part itself (SLD-03). An unstated text or date part is sent as an empty string and the stock statements as the list of the ticked ones, so none or both can be sent. It shows MSG-02 naming every part CTR-01 returns under MISSING_PART.

Negative path: Nothing is shown as recorded; the parts stay.

### BEH-03 — Refused dates (REQ-03)

It shows MSG-03, saying 'the end date is before the start date' for END_BEFORE_START and 'the end date is already past' for END_DATE_PAST, and says to give the dates the shop agreed. Dates are entered with date inputs, so an unreal date leaves the part empty and is a missing part. The date box only allows four-digit years (SDC-09): each date input has `max="9999-12-31"`, and a browser check shows that no longer year can be typed into it.

Negative path: Nothing is shown as recorded; the parts stay.

### BEH-04 — Waiting (REQ-04)

From the ask until the outcome, the screen shows MSG-04 and the record button is disabled. The parts stay editable; a change drops the confirmation (SLD-04). If the outcome is then `recorded`, the form is cleared, the change made while waiting included. The wait ends at 10 seconds at the latest.

Negative path: At 10 seconds without a reply the attempt has failed (REQ-05); MSG-05 shows, the parts stay, and a later reply is ignored as a whole.

### BEH-05 — Failed attempt (REQ-05)

A 503, an unreadable reply, an unreachable service, a timeout or INVALID_REQUEST shows MSG-05. Each sending carries `keep_by`, 8 seconds after the ask on mk47app-api's clock. Parts stay.

After INVALID_REQUEST the parts and the tick stay (SDC-06). Until a part is edited, an ask with the tick as it was in the refused sending sends nothing and shows MSG-05 again. An edit to any part ends this, also an edit that restores the earlier value and an edit made while that sending was waiting. Unticking and ticking again does not end it. An ask with the tick off after a refused ticked sending is the ask without agreement of BEH-07.

Negative path: A kept offer whose reply is lost stays recorded although MSG-05 was shown (accepted by the owner for this item, SLD-02). See Open for the owner for the paths that follow from it.

### BEH-06 — One attempt, one record (REQ-06)

The console creates the attempt identity (a UUID). A repeat with nothing changed sends the same identity and parts with a new `keep_by`, except after INVALID_REQUEST, where it sends nothing (BEH-05). The record button cannot send a second request while one is waiting. Nothing is sent by itself.

Negative path: A change to a part, a new confirmation or a recorded outcome ends the identity.

### BEH-07 — Agreement confirmation (REQ-07)

The confirmation is a tick the operator gives. Any edit to any part unticks it, also when the edit restores the earlier value. Ticking again is a new confirmation and a new attempt. Without it the request is sent with `shop_agreement_confirmed: false` and an identity used for that sending only, and MSG-06 is shown.

Negative path: A tick given again after INVALID_REQUEST with no part edited sends nothing (BEH-05).

### BEH-08 — Sign-in (REQ-08)

The operator signs in with username and password. A sign-in that does not succeed for any reason, and a record answered 401, show MSG-07. After a 401 the app moves to the login screen without reloading, and the open page's holder tells that screen to show MSG-07; after sign-in it returns to the offer screen with parts, confirmation and identity as they were, and sends nothing by itself. The offer screen is not reachable without a session. The login screen shows its form also when a session cookie is still there, so a refused token cannot trap the operator.

Negative path: A visit without a session, and a sign-in forced only because the time cannot be measured, show the login screen without MSG-07.

### BEH-09 — Who and when (REQ-09)

Every record request carries the signed-in token from the server session in the Authorization header. mk47app-api keeps who and when; the console sends and keeps no name of its own.

Negative path: Without a session the route answers 401 and calls nothing.

### BEH-10 — Nothing read back (REQ-10)

No screen, route, store or log of the console shows a recorded offer, a history or who did what. The parts are cleared after a recorded outcome.

Negative path: There is no route that reads an offer.

### BEH-11 — Unknown shop (REQ-11)

The shop is stated as text. On UNKNOWN_SHOP the console shows MSG-08.

Negative path: Nothing is shown as recorded; the parts stay.

## interfaces

The console consumes CTR-01 v1. The provider's interface is `mk47app-api`, `contracts/INIT-MK47APP-002-CTR-01/v1/` (`contract.md`, `openapi.yaml`); it is cited, not restated. mk47app-api has no spec for this item on its integration branch yet. The routes below are the console's own, called by its screens with relative URLs. The upstream address is `MK47APP_API_BASE_URL`, server only.

### What the console sends to mk47app-api

The signed contract is the authority; the values a builder needs are repeated here. Each path is added to `MK47APP_API_BASE_URL`, keeping any path prefix that address has. Bodies are JSON.

| Call | Sent | Answered |
|---|---|---|
| `POST /api/v1/auth/login` | `username`, `password` (strings) | 200 with `token` and `server_time`, or 401 |
| `POST /api/v1/offers`, `Authorization: Bearer <token>` | the record body below | 200, 401, 422 or 503, with `outcome` (`recorded`, `refused`, `failed`), `problems` (each `code`, and `part` where given) and `server_time` |

| Field | Format |
|---|---|
| `attempt_id` | a UUID, such as `3f2b8c1a-9d4e-4b7a-8c21-5e6f7a8b9c0d` |
| `keep_by` | a date-time (RFC 3339) in UTC, such as `2027-01-04T10:00:38Z`; `server_time` in replies has the same form |
| `shop`, `items`, `price_or_discount`, `conditions` | strings as typed |
| `start_date`, `end_date` | `YYYY-MM-DD`, such as `2027-01-05`; empty when not stated. The route passes any string on unchanged; mk47app-api counts a string that is not a real date in this form as not stated (`MISSING_PART`), and answers `INVALID_REQUEST` only for a value that is not a string |
| `stock_statements` | a list of the ticked values: `while_stock_lasts` (the offer lasts while stock lasts) and `held_until_end_date` (the shop holds the item in stock until the end date), neither one repeated |
| `shop_agreement_confirmed` | `true` or `false` |

A `part` in a reply is one of `shop`, `items`, `price_or_discount`, `conditions`, `start_date`, `end_date`, `stock_statements`. The problem codes are `MISSING_PART`, `UNKNOWN_SHOP`, `END_BEFORE_START`, `END_DATE_PAST`, `AGREEMENT_NOT_CONFIRMED`, `INVALID_REQUEST` and `UNAUTHORIZED`.

### Sign-in: `POST /api/auth/login`

Body `{ "username", "password" }`, passed to CTR-01 `login`. The login screen uses plain `fetch`.

| mk47app-api | The route answers | The screen |
|---|---|---|
| 200 with `token` and a valid `server_time` | 200 `{}`, sets the session | goes to the offer screen |
| 401 | 401 `{ error }` | MSG-07 |
| 200 without a token or a valid `server_time`, any other status, unreadable | 502 `{ error }` | MSG-07 (SLD-01: a person who cannot sign in) |
| unreachable, or no reply in 10 seconds | 504 `{ error }` | MSG-07 |
| (a body to this route that is not JSON; nothing is called) | 400 `{ error }` | MSG-07 |

### Record: `POST /api/mk47app-api/offers`

Body: the CTR-01 `recordOffer` body, field for field: `attempt_id`, `keep_by`, `shop`, `items`, `price_or_discount`, `conditions`, `start_date`, `end_date`, `stock_statements`, `shop_agreement_confirmed`. Text and date parts are strings, empty when not stated, never `null`, never trimmed or changed. The route passes only these fields, adds `Authorization: Bearer <token>` from the session, and decides no refusal itself. The screen calls it through `authFetch`. With no session the route answers 401 and calls nothing. A body that is not JSON is answered 400.

| mk47app-api | The route answers | The screen | Confirmation and identity |
|---|---|---|---|
| 200 with `outcome: recorded` | 200 `{ outcome: "recorded", problems: [] }` | MSG-01, parts cleared | cleared |
| 422 with offer problems | 200 `{ outcome: "refused", problems: [{ code, part? }] }` | a message for each | kept |
| 422 with INVALID_REQUEST among its problems | 422 `{ error }` | MSG-05; nothing refused is sent again (BEH-05) | tick kept; the refused identity is not sent again |
| 401 | 401 `{ error }` | login, MSG-07 | kept |
| 503 | 503 `{ error }` | MSG-05 | kept |
| any other or unreadable reply, a 200 without `recorded`, a refusal with no known problem | 502 `{ error }` | MSG-05 | kept |
| unreachable or too slow | 504 `{ error }` | MSG-05 | kept |
| (no reply to the screen at 10 seconds) | none | MSG-05 | kept |

Messages for problems: `MISSING_PART` to MSG-02 naming each `part`; `UNKNOWN_SHOP` to MSG-08; `END_BEFORE_START` and `END_DATE_PAST` to MSG-03 with its wording for each; `AGREEMENT_NOT_CONFIRMED` to MSG-06. All that apply are shown together. CTR-01 makes `INVALID_REQUEST` the only problem in its reply; a reply that breaks this by adding others is still the `INVALID_REQUEST` row. A problem code outside CTR-01's closed list shows no message of its own; a refusal with none of the listed codes is the 502 row.

The screen reads `outcome`; a 200 alone never means recorded. It tells INVALID_REQUEST by status 422, which `mapUpstreamStatus` gives for no other case. Errors are built with `bffError(status, i18nKey)`.

### Response header `x-server-time`

Set, on both routes, on every reply that follows a readable mk47app-api reply with a valid `server_time`, with that value unchanged: recorded, refused and error replies. It is set on the response `bffError` returns. Without a valid value there is no header; the console's own clock is never put there. One shared client function (`lib/server-time.ts`) reads it for both screens, before any 401 handling discards the reply.

### Latest time

`keep_by` = held `server_time` + time from the receipt of that reply to the operator's ask + 8 seconds. Time is measured on the screen's forward-only timer (`performance.now()`), so a change to the device clock does not move it. Rounding is downwards. Each sending gets a new value. The screen waits 10 seconds from the ask, shows MSG-04 meanwhile, and ignores a reply that comes later. The server's call to mk47app-api is also limited to 10 seconds. With no held time the screen sends nothing and goes to login without MSG-07, keeping the parts.

### Versioning and existing interfaces

CTR-01 v1 is the first version. The console changes no existing interface.

## data

| Data | Where | Holds | Lifetime |
|---|---|---|---|
| Session | httpOnly, SameSite=Strict cookie, Secure in production, written only by route handlers | the token; the newest `server_time`; the identifier of the console server's timer run; that timer's reading when the reply arrived | the browser session |
| Stated parts, confirmation, attempt identity, and whether a ticked or an unticked sending of these parts was answered INVALID_REQUEST | the open page's memory, in a holder in the root layout, above the login screen and outside the guarded layout | the offer as typed; two flags that an edit to a part clears | until recorded, reload or closing the page |
| Held time | the open page's memory | `server_time` and its receipt on the screen's timer | the open page |

The console keeps no offer and has no database, so there is no migration. No offer part, confirmation or attempt identity goes into a URL, cookie, browser storage or log. The token never reaches the browser's scripts. The console does not read the token's content. The offer form's fields have `autocomplete` off, so that the browser does not keep their values or offer or restore them later.

**Time on a load.** The offer page is rendered per request and never cached. If the session's timer run is the server's current one, it hands the screen `server_time` plus the time passed on the server's forward-only timer (`process.hrtime.bigint()`), rounded down. The screen uses it only if it holds no time, and measures from its own receipt. Another run (a restart or another instance), a missing or a malformed value means the time cannot be measured: the operator signs in again, without MSG-07. A console server restart therefore forces a new sign-in. The run identifier is held once per server process, on `globalThis`, so that route handlers and pages read the same one. The wall clock is never used. Where there is a session, its time pair is rewritten on every reply with a valid `server_time`, errors included; a reply never creates a session without a token.

**Attempt identity.** A UUID made with `crypto.randomUUID()`, which needs a secure context (`localhost` or HTTPS). It is made at the first sending under a confirmation and kept until a part is edited, the confirmation is given anew or the offer is recorded. A sending without a confirmation uses an identity of its own.

**Logging.** As `constitution/nextjs-bff-route-handlers.mdc` asks, without parts, confirmation, attempt identity, password, token or user id. An INVALID_REQUEST is logged as an error. Nothing retries by itself.

## decisions

| Id | Kind | Disposition | Decision | Why | Asked |
|---|---|---|---|---|---|
| SDC-01 | interface | spec-only | The upstream service name is mk47app-api. The offer route is app/api/mk47app-api/offers/route.ts, sign-in is app/api/auth/login/route.ts, and the address is the server-only setting MK47APP_API_BASE_URL with no NEXT_PUBLIC_ form. | It is the one name the contract and the programme use. | Q1 |
| SDC-02 | interface | adr-required | A 422 with offer problems is answered 200 with outcome refused and the full problems list. 401, a failed or unreadable reply, no reply in time and INVALID_REQUEST stay non-2xx errors { error: string } through bffError. Client code reads outcome; a 200 alone never means recorded. | It carries every problem and keeps the mandatory error shape. Treating a 422 refusal as not an upstream error is an interpretation the constitution does not state. | Q2 |
| SDC-03 | interface | spec-only | Every reply of the sign-in and offer routes that follows a readable mk47app-api reply with a valid server_time carries it unchanged in the header x-server-time; bodies do not change. The screen holds the newest value and its receipt on a forward-only timer. keep_by = held time + time from that receipt to the operator's ask + 8 seconds, new on each sending. The screen stops waiting at 10 seconds. | The latest reply's time is used on failures too without changing the error shape. Reading a header as compliant with the error-shape rule is an interpretation. | Q3 |
| SDC-04 | data-model | spec-only | The httpOnly session holds the token, the newest server_time, an identifier of the console server's timer run and that timer's reading at receipt. A loaded offer screen starts from the time plus the time passed; if that cannot be measured the operator signs in again, without MSG-07. | A reload stays signed in without deciding new product behaviour, and the limit errs early. | Q4 |
| SDC-05 | interface | spec-only | Parts, confirmation and attempt identity are held only in the open page's memory, above the login and offer screens. A 401 moves to login in the app without reloading, after x-server-time is read; nothing is sent by itself. A reload or closing the page loses all three. | It meets the answer on keeping the offer across a new sign-in and stores no offer text. Treating an in-app redirect as meeting the constitution's 401 rule is an interpretation. | Q5 |
| SDC-06 | interface | spec-only | On a readable INVALID_REQUEST the route answers 422 through bffError, used for this case only. The screen shows MSG-05, sends nothing by itself and keeps the parts and the tick; the refused identity is not sent again. Until a part is edited, an ask with the tick as it was in the refused sending sends nothing and shows MSG-05 again. | The owner's decision: "The tick stays. Trying again with nothing changed sends nothing and shows 'not recorded, try again' until a detail changes." It also keeps CTR-01's rule that the request is not sent again unchanged. | Q6 |
| SDC-07 | test-policy | spec-only | Unit tests with Vitest in tests/unit for the routes and the logic in lib. Browser acceptance checks with Playwright in tests/verify against a stand-in for mk47app-api built from the CTR-01 examples, and by hand against a running mk47app-api. Scripts: lint, typecheck, format:check, test:unit, build, test:verify. | These are the two layers and the checks constitution/testing-verify-flows.mdc asks for. | not needed |
| SDC-08 | wave-split | spec-only | Two waves: the application and sign-in; recording. Each wave carries its browser checks and its documents. | Each wave ends in something that can be run and checked, and constitution/spec-driven-development.mdc asks for code, tests and documents to change together. | not needed |
| SDC-09 | interface | spec-only | The date box only allows four-digit years. | The owner's decision. It is local to the offer form and easily changed. | Q7 |


ADR for SDC-02: `docs/specification/adr/adr-0001-refusal-is-an-outcome.md` (accepted).

## acceptance-tests

| Id | REQ | Given | When | Then | Proof |
|---|---|---|---|---|---|
| ACT-01 | REQ-01 | a signed-in operator has stated every part and ticked the agreement | they ask to record and the stand-in answers recorded | MSG-01 is shown, the form and tick are empty, and the stand-in received the parts exactly as typed | live |
| ACT-02 | REQ-01 | a 200 reply without outcome recorded | the client reads it | MSG-01 is not shown and the attempt counts as failed | unit |
| ACT-03 | REQ-02 | conditions are empty and no stock statement is ticked | the operator asks to record | MSG-02 names both parts, says the offer was not recorded and to state them as the shop agreed, and nothing is cleared | live |
| ACT-04 | REQ-02 | a 422 with several problems | the offer route answers and the screen reads it | it answers 200 refused with every code and part, and a message is picked for each | unit |
| ACT-05 | REQ-03 | END_BEFORE_START, then END_DATE_PAST | each reply is shown | MSG-03 says which of the two it is | unit |
| ACT-06 | REQ-04 | no reply arrives | 10 seconds pass | MSG-04 gives way to MSG-05 | unit |
| ACT-07 | REQ-05 | a held server time and a measured wait before the ask | the request is built, with the device wall clock then changed | keep_by is never later than the held time plus the time passed plus 8 seconds and does not move with the wall clock | unit |
| ACT-08 | REQ-05 | an error reply carries a newer x-server-time | the operator asks again | the new keep_by is measured from that time | unit |
| ACT-09 | REQ-05 | mk47app-api sends no valid server_time | the route answers | there is no x-server-time header and the screen keeps measuring from the last time it held | unit |
| ACT-10 | REQ-06 | the reply to a kept offer is lost | the operator asks again with nothing changed | the same identity and parts are sent and MSG-01 is shown | live |
| ACT-11 | REQ-06 | a record is refused 401 | the operator signs in again and asks with nothing changed | MSG-07 showed, the parts and tick are still there, nothing was sent by itself and the identity is the same | live |
| ACT-12 | REQ-06 | parts are stated | the page is reloaded | the form is empty and the next attempt has a new identity | live |
| ACT-13 | REQ-07 | the agreement is ticked | a part is edited and the operator asks to record | the tick is gone, false is sent with another identity and MSG-06 is shown | live |
| ACT-14 | REQ-05 | the stand-in answers INVALID_REQUEST to a ticked offer | the operator asks again with nothing changed, then unticks, ticks and asks, then edits a part, ticks and asks | MSG-05 shows with parts and tick kept; the next two asks send nothing and show MSG-05; the edit unticks, and the last ask is sent under a new identity | live |
| ACT-15 | REQ-07 | a 503, no reply, an unreadable reply, a 401 or INVALID_REQUEST | the state is updated and the operator asks again with nothing changed | the tick is kept in every case; after the first four the same identity is sent; after INVALID_REQUEST nothing is sent | unit |
| ACT-16 | REQ-08 | a wrong password, and then an unreadable sign-in reply | the person signs in | MSG-07 is shown each time | live |
| ACT-17 | REQ-08 | a signed-in screen is reloaded, and then the console server is restarted and it is reloaded | the screen loads | the first reload records normally; the second shows login without MSG-07 | live |
| ACT-18 | REQ-09 | a signed-in session | the offer route calls mk47app-api | the Authorization header carries the session's token, and no reply to the screen carries it | unit |
| ACT-19 | REQ-10 | offers have been recorded | the screens, routes, browser storage, URLs and logs are inspected | none holds or shows a recorded offer, a history, an offer part, the confirmation or the attempt identity | inspection |
| ACT-20 | REQ-11 | UNKNOWN_SHOP | the reply is shown | MSG-08 is shown | unit |
| ACT-21 | REQ-05 | the stand-in answers 503, then recorded | the operator asks, then asks again with nothing changed | MSG-05 shows with parts and tick kept; then MSG-01, the same identity and a later keep_by | live |
| ACT-22 | REQ-10 | a failed attempt, then a recorded one | the URL, cookies readable by scripts and browser storage are read | none holds an offer part, the confirmation, the attempt identity or the token | live |
| ACT-23 | REQ-08 | no session | the offer route is called, and the offer screen is visited | the route answers 401 and calls nothing; the visit shows login without MSG-07 | unit |
| ACT-24 | REQ-10 | the stand-in answers INVALID_REQUEST | the offer route logs it | an error is logged with no part, confirmation, attempt identity or token | unit |
| ACT-25 | REQ-05 | a session with a time pair, then another timer run, then a missing value | a load works out the time | it is never later than server_time plus the time passed; the last two answer 'cannot measure' | unit |
| ACT-26 | REQ-05 | a sending was answered INVALID_REQUEST, in turn a ticked and an unticked one | a part is edited (also back to its value, also while the sending waited), or the tick alone is changed | an edit lets the next ask be sent; without one, an ask with the tick as sent sends nothing; an unticked ask after a ticked refusal is sent with false, and a ticked ask after an unticked refusal is sent with true | unit |
| ACT-27 | REQ-01 | a signed-in session and an offer with dates and one stock statement, each statement in turn | the sign-in and offer routes call mk47app-api | the paths are `/api/v1/auth/login` and `/api/v1/offers`, the stock value is `while_stock_lasts` or `held_until_end_date`, the dates are `YYYY-MM-DD` and `keep_by` is a UTC date-time | unit |
| ACT-28 | REQ-02 | the offer screen | the operator types more than four digits into the year of either date box and asks to record | the box holds no year of more than four digits, and the date sent is `YYYY-MM-DD` or empty | live |


## waves

1. **Application and sign-in** (TSK-W1-01 to 04). The repo has nothing to run yet, so the application, its checks and the test runner come first, then the server pieces, then sign-in with a guarded offer page that is still empty, then the browser checks and documents for sign-in. It proves that a person signs in or sees MSG-07.
2. **Recording** (TSK-W2-01 to 04). The route, the attempt rules as plain logic, the screen, then the browser checks and documents for recording. It proves every outcome and message.

mk47app-api merges first and the two are then tried together (signed solution, order). That trial includes an attempt held back past its latest time with the two clocks set apart: it must not be kept.

The task list, files, context and proofs are in `manifest.yaml`.

## manifest

```json
{
  "prd": "INIT-MK47APP-002",
  "grounding": "docs/grounding/INIT-MK47APP-002/report.md",
  "round": 3,
  "read": [
    "../mk47app-meta/docs/prd/INIT-MK47APP-002.md",
    "docs/grounding/INIT-MK47APP-002/report.md",
    "docs/grounding/INIT-MK47APP-002/questions.md",
    "docs/grounding/INIT-MK47APP-002/solution.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/openapi.yaml",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
    ".harness/profile.yaml",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/spec-driven-development.mdc",
    ".claude/skills/write-spec/SKILL.md",
    ".claude/skills/write-spec/references/adr.md",
    ".claude/skills/write-spec/references/spec-schema.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/question-message.md",
    "prayog-skills/references/sources.md",
    "prayog-skills/references/assumptions.md",
    "prayog-skills/references/manifest-core.md",
    "docs/spec/INIT-MK47APP-002/review.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "prayog-skills/references/escalation.md",
    "prayog-skills/references/decision-packet.md",
    "docs/spec/INIT-MK47APP-002/decisions.md"
  ],
  "sources": [
    {
      "artifact": "grounding-report",
      "repo": "mk47app/mk47app-console",
      "path": "docs/grounding/INIT-MK47APP-002/report.md",
      "commit": "56fb17042c1244f420a5a4a46f7438c9bc87225b",
      "status": "unsigned"
    },
    {
      "artifact": "solution",
      "repo": "mk47app/mk47app-design",
      "path": "docs/solution/INIT-MK47APP-002.md",
      "commit": "650a00a72bcbde59b85066c8a7cf5f96b482742d",
      "status": "signed"
    },
    {
      "artifact": "contract",
      "repo": "mk47app/mk47app-api",
      "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
      "commit": "c0a2b9c33ef387439ce8fc8766657e41c33c1664",
      "status": "signed"
    },
    {
      "artifact": "prd",
      "repo": "mk47app/mk47app-meta",
      "path": "docs/prd/INIT-MK47APP-002.md",
      "commit": "fafcc55302955ca25a6f3ae30084f20f0962225c",
      "status": "signed"
    }
  ],
  "callouts": [
    {
      "source": "questions",
      "ref": "Q6",
      "what": "accepted by the owner at the round 2 sign-off: if an offer was kept, its reply lost and a later repeat answered INVALID_REQUEST, asking again sends nothing; if the operator then changes a part and records, both offers stay (limit 3 of the spec)",
      "effect": "MSG-01 is never shown for the kept offer"
    },
    {
      "source": "questions",
      "ref": "Q6",
      "what": "'until a detail changes' is read as until a stated part is edited. The owner accepted that ticking again does not let them try again (limit 4); that a change of the tick against the refused sending is sent was not listed to them",
      "effect": "another reading changes what a try after INVALID_REQUEST sends"
    },
    {
      "source": "prd",
      "what": "the signed PRD states nothing about an invalid request; the owner decided the behaviour for this spec and accepted that a try with nothing changed shows MSG-05 with no MSG-04, unlike the wording of JRN-03 step 3",
      "effect": "the PRD is unchanged; a reviewer may still read this as a product item"
    },
    {
      "source": "questions",
      "ref": "Q5",
      "what": "accepted by the owner at the round 2 sign-off: if a reply is lost and the operator reloads or closes the page, then enters and confirms the offer again, both copies stay recorded (limit 1 of the spec). It is to be settled again before real shops are used",
      "effect": "two identical offers can be recorded for one agreement"
    },
    {
      "source": "author",
      "what": "three readings of the constitution are interpretations it does not state: a 422 refusal is not an upstream error; a response header is compatible with the error shape; an in-app redirect meets the 401 rule",
      "effect": "a reviewer may read the rules more strictly"
    },
    {
      "source": "author",
      "what": "a loaded screen takes its starting time from the session, not from a reply it received itself",
      "effect": "this extends the rule decided in Q3 for loads only; it errs early"
    },
    {
      "source": "contract",
      "what": "CTR-01 says the console does not read the token's content, so logs carry no user id, unlike the example in constitution/nextjs-bff-route-handlers.mdc",
      "effect": "log lines name no operator"
    },
    {
      "source": "contract",
      "what": "mk47app-api has no docs/spec for this item on its integration branch",
      "effect": "this repo's interfaces rest on the signed contract alone"
    },
    {
      "source": "code",
      "what": "the constitution asks CI to run lint, types, format check, unit tests and build; .github/ is the human's to change and no task edits it",
      "effect": "the scripts exist but CI does not run them until the human adds them"
    },
    {
      "source": "prd",
      "what": "the test shop's name and the test operator's username and password are not set",
      "effect": "a trial against a running mk47app-api needs them"
    },
    {
      "source": "assumption",
      "ref": "ASM-16",
      "what": "nobody has checked that the operator can record offers in a web console",
      "effect": "if false, another surface is needed"
    },
    {
      "source": "assumption",
      "ref": "ASM-18",
      "what": "nobody has checked that mk47app-api's clock is not reset between a reply and the next attempt; accepted by the owner for this item only until release",
      "effect": "if false, the latest time does not hold"
    },
    {
      "source": "grounding-report",
      "what": "the grounding report is read from this lane's branch and is not on the integration branch",
      "effect": "it is this lane's own input"
    },
    {
      "source": "contract",
      "ref": "CTR-01",
      "what": "unticking and ticking the agreement again after a lost reply takes a new identity, as CTR-01 says, and records a second copy; the owner accepted this at the round 2 sign-off (limit 2 of the spec)",
      "effect": "two identical offers can be recorded for one agreement"
    },
    {
      "source": "author",
      "what": "the PRD was read from mk47app-meta's origin/develop at the commit in sources; prayog upstream prints no line for the PRD, and develop is taken as its integration branch because the printed solution and contract commits are the heads of origin/develop in their repos",
      "effect": "if the meta repo names another integration branch, the PRD must be read again"
    },
    {
      "source": "author",
      "what": "this run had the bot team's rules file, CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, the task message from the coordinator session and the user's messages to that session copied into it; they are outside the read scope and are not in the read list",
      "effect": "the content of the spec rests on them only through the recorded answer to Q7 and the request to fix the review findings"
    },
    {
      "source": "questions",
      "ref": "Q6",
      "what": "the owner answered in the coordinator session, choosing option A of a two-option message put there, not the letters of the Q6 table; this run has the answer through the coordinator's task message and did not see the chat. Q6 was amended in place; the earlier acting answer is in git history",
      "effect": "the recorded answer is that option's wording about the behaviour, with nothing added"
    },
    {
      "source": "questions",
      "what": "Q1 to Q5 of the question log were first answered by someone acting for the tech lead; the owner confirmed them in the decision packet (decisions.md)",
      "effect": "they are no longer provisional, and the ADR is accepted"
    },
    {
      "source": "questions",
      "ref": "Q7",
      "what": "the owner was shown the question and the suggested answer 'The box only allows four-digit years' and replied 'yes. accept all', relayed by the coordinator session; this run did not see the chat. The second option in the Q7 record and the disposition spec-only were not put to them",
      "effect": "the recorded answer is the suggested one; that no ADR is written for it is the author's reading of the ADR test"
    }
  ],
  "code_access": [
    "workspace"
  ],
  "behaviour": [
    {
      "id": "BEH-01",
      "req": "REQ-01"
    },
    {
      "id": "BEH-02",
      "req": "REQ-02"
    },
    {
      "id": "BEH-03",
      "req": "REQ-03"
    },
    {
      "id": "BEH-04",
      "req": "REQ-04"
    },
    {
      "id": "BEH-05",
      "req": "REQ-05"
    },
    {
      "id": "BEH-06",
      "req": "REQ-06"
    },
    {
      "id": "BEH-07",
      "req": "REQ-07"
    },
    {
      "id": "BEH-08",
      "req": "REQ-08"
    },
    {
      "id": "BEH-09",
      "req": "REQ-09"
    },
    {
      "id": "BEH-10",
      "req": "REQ-10"
    },
    {
      "id": "BEH-11",
      "req": "REQ-11"
    }
  ],
  "acceptance": [
    {
      "id": "ACT-01",
      "req": "REQ-01",
      "proof": "live"
    },
    {
      "id": "ACT-02",
      "req": "REQ-01",
      "proof": "unit"
    },
    {
      "id": "ACT-03",
      "req": "REQ-02",
      "proof": "live"
    },
    {
      "id": "ACT-04",
      "req": "REQ-02",
      "proof": "unit"
    },
    {
      "id": "ACT-05",
      "req": "REQ-03",
      "proof": "unit"
    },
    {
      "id": "ACT-06",
      "req": "REQ-04",
      "proof": "unit"
    },
    {
      "id": "ACT-07",
      "req": "REQ-05",
      "proof": "unit"
    },
    {
      "id": "ACT-08",
      "req": "REQ-05",
      "proof": "unit"
    },
    {
      "id": "ACT-09",
      "req": "REQ-05",
      "proof": "unit"
    },
    {
      "id": "ACT-10",
      "req": "REQ-06",
      "proof": "live"
    },
    {
      "id": "ACT-11",
      "req": "REQ-06",
      "proof": "live"
    },
    {
      "id": "ACT-12",
      "req": "REQ-06",
      "proof": "live"
    },
    {
      "id": "ACT-13",
      "req": "REQ-07",
      "proof": "live"
    },
    {
      "id": "ACT-14",
      "req": "REQ-05",
      "proof": "live"
    },
    {
      "id": "ACT-15",
      "req": "REQ-07",
      "proof": "unit"
    },
    {
      "id": "ACT-16",
      "req": "REQ-08",
      "proof": "live"
    },
    {
      "id": "ACT-17",
      "req": "REQ-08",
      "proof": "live"
    },
    {
      "id": "ACT-18",
      "req": "REQ-09",
      "proof": "unit"
    },
    {
      "id": "ACT-19",
      "req": "REQ-10",
      "proof": "inspection"
    },
    {
      "id": "ACT-20",
      "req": "REQ-11",
      "proof": "unit"
    },
    {
      "id": "ACT-21",
      "req": "REQ-05",
      "proof": "live"
    },
    {
      "id": "ACT-22",
      "req": "REQ-10",
      "proof": "live"
    },
    {
      "id": "ACT-23",
      "req": "REQ-08",
      "proof": "unit"
    },
    {
      "id": "ACT-24",
      "req": "REQ-10",
      "proof": "unit"
    },
    {
      "id": "ACT-25",
      "req": "REQ-05",
      "proof": "unit"
    },
    {
      "id": "ACT-26",
      "req": "REQ-05",
      "proof": "unit"
    },
    {
      "id": "ACT-27",
      "req": "REQ-01",
      "proof": "unit"
    },
    {
      "id": "ACT-28",
      "req": "REQ-02",
      "proof": "live"
    }
  ],
  "interfaces": [
    {
      "ctr": "CTR-01",
      "role": "consumer",
      "operation": "login, recordOffer"
    }
  ],
  "decisions": [
    {
      "id": "SDC-01",
      "kind": "interface",
      "disposition": "spec-only",
      "refs": [
        "CTR-01"
      ],
      "decision": "The upstream service name is mk47app-api. The offer route is app/api/mk47app-api/offers/route.ts, sign-in is app/api/auth/login/route.ts, and the address is the server-only setting MK47APP_API_BASE_URL with no NEXT_PUBLIC_ form.",
      "rationale": "It is the one name the contract and the programme use.",
      "q": "Q1",
      "resolves": [
        "GRI-06"
      ]
    },
    {
      "id": "SDC-02",
      "kind": "interface",
      "disposition": "adr-required",
      "refs": [
        "CTR-01",
        "REQ-02"
      ],
      "decision": "A 422 with offer problems is answered 200 with outcome refused and the full problems list. 401, a failed or unreadable reply, no reply in time and INVALID_REQUEST stay non-2xx errors { error: string } through bffError. Client code reads outcome; a 200 alone never means recorded.",
      "rationale": "It carries every problem and keeps the mandatory error shape. Treating a 422 refusal as not an upstream error is an interpretation the constitution does not state.",
      "q": "Q2",
      "adr": "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
      "resolves": [
        "GRI-03"
      ]
    },
    {
      "id": "SDC-03",
      "kind": "interface",
      "disposition": "spec-only",
      "refs": [
        "CTR-01",
        "REQ-05"
      ],
      "decision": "Every reply of the sign-in and offer routes that follows a readable mk47app-api reply with a valid server_time carries it unchanged in the header x-server-time; bodies do not change. The screen holds the newest value and its receipt on a forward-only timer. keep_by = held time + time from that receipt to the operator's ask + 8 seconds, new on each sending. The screen stops waiting at 10 seconds.",
      "rationale": "The latest reply's time is used on failures too without changing the error shape. Reading a header as compliant with the error-shape rule is an interpretation.",
      "q": "Q3",
      "resolves": [
        "GRI-05"
      ]
    },
    {
      "id": "SDC-04",
      "kind": "data-model",
      "disposition": "spec-only",
      "refs": [
        "CTR-01",
        "REQ-08"
      ],
      "decision": "The httpOnly session holds the token, the newest server_time, an identifier of the console server's timer run and that timer's reading at receipt. A loaded offer screen starts from the time plus the time passed; if that cannot be measured the operator signs in again, without MSG-07.",
      "rationale": "A reload stays signed in without deciding new product behaviour, and the limit errs early.",
      "q": "Q4"
    },
    {
      "id": "SDC-05",
      "kind": "interface",
      "disposition": "spec-only",
      "refs": [
        "CTR-01",
        "REQ-06",
        "REQ-08"
      ],
      "decision": "Parts, confirmation and attempt identity are held only in the open page's memory, above the login and offer screens. A 401 moves to login in the app without reloading, after x-server-time is read; nothing is sent by itself. A reload or closing the page loses all three.",
      "rationale": "It meets the answer on keeping the offer across a new sign-in and stores no offer text. Treating an in-app redirect as meeting the constitution's 401 rule is an interpretation.",
      "q": "Q5",
      "resolves": [
        "GRI-04"
      ]
    },
    {
      "id": "SDC-06",
      "kind": "interface",
      "disposition": "spec-only",
      "refs": [
        "CTR-01",
        "REQ-05",
        "REQ-06",
        "REQ-07"
      ],
      "decision": "On a readable INVALID_REQUEST the route answers 422 through bffError, used for this case only. The screen shows MSG-05, sends nothing by itself and keeps the parts and the tick; the refused identity is not sent again. Until a part is edited, an ask with the tick as it was in the refused sending sends nothing and shows MSG-05 again.",
      "rationale": "The owner's decision in Q6, and CTR-01's rule that the request is not sent again unchanged.",
      "q": "Q6"
    },
    {
      "id": "SDC-07",
      "kind": "test-policy",
      "disposition": "spec-only",
      "refs": [
        "REQ-01",
        "REQ-04"
      ],
      "decision": "Unit tests with Vitest in tests/unit for the routes and the logic in lib. Browser acceptance checks with Playwright in tests/verify against a stand-in for mk47app-api built from the CTR-01 examples, and by hand against a running mk47app-api. Scripts: lint, typecheck, format:check, test:unit, build, test:verify.",
      "rationale": "These are the two layers and the checks constitution/testing-verify-flows.mdc asks for.",
      "resolves": [
        "GRI-02"
      ]
    },
    {
      "id": "SDC-08",
      "kind": "wave-split",
      "disposition": "spec-only",
      "refs": [
        "REQ-01",
        "REQ-08"
      ],
      "decision": "Two waves: the application and sign-in; recording. Each wave carries its browser checks and its documents.",
      "rationale": "Each wave ends in something that can be run and checked, and constitution/spec-driven-development.mdc asks for code, tests and documents to change together."
    },
    {
      "id": "SDC-09",
      "kind": "interface",
      "disposition": "spec-only",
      "refs": [
        "CTR-01",
        "REQ-02"
      ],
      "decision": "The date box only allows four-digit years.",
      "rationale": "The owner's decision in Q7. It is local to the offer form and easily changed.",
      "q": "Q7"
    }
  ],
  "traces": [
    {
      "req": "REQ-01",
      "behaviour": [
        "BEH-01"
      ],
      "tasks": [
        "TSK-W1-01",
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-01",
        "ACT-02",
        "ACT-27"
      ]
    },
    {
      "req": "REQ-02",
      "behaviour": [
        "BEH-02"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-03",
        "ACT-04",
        "ACT-28"
      ]
    },
    {
      "req": "REQ-03",
      "behaviour": [
        "BEH-03"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-05"
      ]
    },
    {
      "req": "REQ-04",
      "behaviour": [
        "BEH-04"
      ],
      "tasks": [
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-06"
      ]
    },
    {
      "req": "REQ-05",
      "behaviour": [
        "BEH-05"
      ],
      "tasks": [
        "TSK-W1-02",
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-07",
        "ACT-08",
        "ACT-09",
        "ACT-14",
        "ACT-21",
        "ACT-25",
        "ACT-26"
      ]
    },
    {
      "req": "REQ-06",
      "behaviour": [
        "BEH-06"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-10",
        "ACT-11",
        "ACT-12"
      ]
    },
    {
      "req": "REQ-07",
      "behaviour": [
        "BEH-07"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-13",
        "ACT-15"
      ]
    },
    {
      "req": "REQ-08",
      "behaviour": [
        "BEH-08"
      ],
      "tasks": [
        "TSK-W1-02",
        "TSK-W1-03",
        "TSK-W1-04",
        "TSK-W2-01",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-16",
        "ACT-17",
        "ACT-23"
      ]
    },
    {
      "req": "REQ-09",
      "behaviour": [
        "BEH-09"
      ],
      "tasks": [
        "TSK-W1-02",
        "TSK-W2-01",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-18"
      ]
    },
    {
      "req": "REQ-10",
      "behaviour": [
        "BEH-10"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-19",
        "ACT-22",
        "ACT-24"
      ]
    },
    {
      "req": "REQ-11",
      "behaviour": [
        "BEH-11"
      ],
      "tasks": [
        "TSK-W2-01",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "acceptance": [
        "ACT-20"
      ]
    }
  ],
  "assumptions": [
    {
      "id": "ASM-16",
      "assumption": "the local operator can record offers in a web console where they work",
      "kind": "bet",
      "evidence": "assumed",
      "kills_shape": false,
      "confirm_by": {
        "who": "PM",
        "stage": "release"
      },
      "status": "accepted-risk",
      "status_note": "Carried from the impact map and the solution; code cannot settle it",
      "if_false": "a phone surface is needed and mk47app-web or mk47app-shopper comes in",
      "shown_false_by": "the operator cannot record an offer in the console from where they meet the shop"
    },
    {
      "id": "ASM-18",
      "assumption": "mk47app-api's clock is not reset between the reply mk47app-console took its time from and the keeping of the offer",
      "kind": "bet",
      "evidence": "assumed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "release"
      },
      "status": "accepted-risk",
      "status_note": "Accepted by the owner for this item only until release (solution decision packet Q5); this repo's code cannot settle it",
      "if_false": "the time limit is measured another way, such as holding the offer until a second call",
      "shown_false_by": "an offer is kept after the console reported failure for lateness, or an attempt sent in time is refused as late"
    },
    {
      "id": "ASM-19",
      "assumption": "mk47app-console's rules allow a token held in a server session and send a refused request to the login page",
      "kind": "code",
      "evidence": "observed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "spec"
      },
      "status": "confirmed",
      "status_note": "constitution/nextjs-bff-server-auth.mdc: httpOnly session cookie set by a route handler; authFetch redirects to login on 401. Checked by the tech-lead agent in this run",
      "if_false": "the spec has to define where the token is held"
    },
    {
      "id": "ASM-20",
      "assumption": "mk47app-console has no existing behaviour, name, state or limit that the solution or CTR-01 would change",
      "kind": "code",
      "evidence": "observed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "spec"
      },
      "status": "confirmed",
      "status_note": "git ls-files on this branch shows no application code (only .github, .gitmodules, constitution and empty docs folders, apart from harness files). Checked by the tech-lead agent in this run",
      "if_false": "the existing code has to be assessed for impact"
    }
  ],
  "review": {
    "cycle": 1,
    "status": "resolved",
    "entries": [],
    "comments": "The owner's reply, verbatim: 'Yes, open the API spec pull request. I confirm the six console answers and accept the listed limits. I have reviewed the console spec; comment: fix the three review findings before the build. Open the console pull request once its review passes.' The limits shown to the owner as accepted by confirming: (1) if a reply is lost and they reload or close the page then enter the offer again, it is saved twice; (2) the same if they untick and retick the agreement after a lost reply; (3) in a rare fault case the screen may never confirm an offer that was saved, and if they then change something and record again both are kept; (4) after a 'request is broken' reply only editing a detail lets them try again, reticking does not; (5) no 'please wait' shows. The three findings shown as open: one test expects the wrong reply for a badly formed date; some screen tests sit on tasks that cannot run them; two notes in the spec are out of date. The reply was relayed by the coordinator session; this run did not see the chat. On the packet cap of five, the owner was asked 'How should the six console confirmations get past the limit of five?' with the suggested answer 'Keep the whole feature, and mark the six as defaults that may be accepted together, which is how you accepted them. This is how the API sign-off passed' and the note that the rule's own suggestion, to deliver sign-in only, was not recommended. The owner's reply, verbatim: 'yes. accept all'. The six packet entries are therefore marked blocks: false. Relayed by the coordinator session."
  },
  "handoff": {
    "stage": "write-spec",
    "outcome": "pass"
  }
}
```

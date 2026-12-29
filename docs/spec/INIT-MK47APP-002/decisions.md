---
contract-version: "3"
skill: resolve-spec
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: tech-lead
lane: spec
act: decide
actor: claude-code
actor-type: agent
model: claude-sonnet-5-6
on-behalf-of: kmanoj845
---

# Decisions — INIT-MK47APP-002

- status: resolved
- cycle: 1
- checked-at: 2026-12-29T04:21:14Z

## Q1 — Stated parts after the sign-in is refused · round 1, 1 of 6

- question: When the operator asks to record and the sign-in has expired or is refused, what happens to the offer they had stated, once they sign in again?
- scenario: The operator states every part, confirms the shop's agreement and asks to record; the reply says the token is no longer accepted, so they see MSG-07 (this person cannot record an offer) and sign in again. The signed papers do not say whether what they typed is still there.
- example: When a request to record is answered that the sign-in is expired or refused, the console shows MSG-07 and asks the operator to sign in again; the stated parts and the confirmation are still there while the page stays open, and asking again with nothing changed is the same attempt.
- recommendation: A — It behaves like trying again after any other failed attempt, and it adds no second record. This item has one test operator and test data only, so the parts left on screen expose little.
- rests-on: a refused or expired token records nothing from that sending, and the console shows MSG-07 and has the operator sign in again [observed: contract CTR-01 v1 errors]; a repeat with the same attempt identity and parts records nothing more, and a new confirmation takes a new identity [observed: contract CTR-01 v1 operations]; the console's rules send a refused request to the login page, so keeping the parts has to be built [observed: constitution/nextjs-bff-server-auth.mdc]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | The parts and the confirmation are still there after sign-in; asking again with nothing changed is the same attempt | Nothing is typed twice; an offer already kept under that attempt is not recorded a second time | Whoever signs in next on that open screen sees the unrecorded parts |
| **B** | The parts are still there, but the operator confirms the shop's agreement again | Nothing is typed twice; the agreement is confirmed by the person now signed in | A new confirmation is a new attempt, so an offer whose reply was lost earlier can be recorded twice |
| **C** | The form is empty after sign-in | Nothing stated is left on the screen; least to build | The operator types everything again; an offer whose reply was lost earlier can be recorded twice |

- raiser: tech-lead
- blocks: false
- kind: user-visible
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: after signing in again on the same page, the typed offer and the agreement tick are still there. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-01
- from: grounding-questions Q1
- provisional: A. When the operator asks to record and the sign-in has expired or is refused, they see MSG-07 and nothing from that sending is recorded. After they sign in again on the same open screen, the stated parts and the shop-agreement confirmation are still there. Nothing is sent by itself: the operator asks to record again. If no part and no confirmation has changed, it is the same attempt, with the same identity and a new latest time. If any part is changed, the confirmation drops and must be given again, and it is a new attempt. This holds for this item only, with test data and one test operator.

## Q2 — Route paths and upstream name · round 1, 2 of 6

- question: Under which upstream service name does the console's server expose its offer route, and do we record this as spec-only (in the spec, with no ADR, an architecture decision record)?
- scenario: The test operator states an offer and asks to record it. The browser calls this app's server, which calls mk47app-api over CTR-01 (contract: recording an offer). The repo's rules name the route folder after the upstream service as written in docs/specification/product/, which does not exist yet, so no paper gives the name (grounding item GRI-06: upstream name, routes and address setting).
- example: The browser signs in at POST /api/auth/login and records at POST /api/mk47app-api/offers, both on this app. Only the server calls mk47app-api, at the address in MK47APP_API_BASE_URL. The spec creates docs/specification/product/ with this route map, and the as-built file.
- recommendation: A — mk47app-api is the one name the contract and the programme already use, so nothing is invented. It is spec-only because the ADR test fails: two options exist, but behaviour differs only in a path string and the choice is easy to reverse.
- rests-on: the rules name route folders by upstream service module name, taken from docs/specification/product/ [observed: constitution/nextjs-repository-layout.mdc]; docs/specification/ does not exist [observed: docs/grounding/INIT-MK47APP-002/report.md as-built]; mk47app-api is the only provider the console calls [observed: contract CTR-01 v1 manifest]; upstream addresses stay server-only [observed: constitution/nextjs-bff-server-auth.mdc]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | Name it mk47app-api: the browser posts the offer to /api/mk47app-api/offers, the server reads the address from the server-only setting MK47APP_API_BASE_URL; spec-only | The folder, the setting and the repo that owns the service carry one name | A longer path; a rename of that service means renaming the folder |
| **B** | Name it offers: the browser posts to /api/offers/offers, the server reads OFFERS_API_BASE_URL; spec-only | The name says what the service does here | No paper calls the service that, and its sign-in does not fit under the name |

- raiser: tech-lead
- blocks: false
- kind: interface
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: the console's server calls the API service by its own name, mk47app-api. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-02
- from: spec-questions Q1
- provisional: A. The upstream service name is mk47app-api: route app/api/mk47app-api/offers/route.ts (browser posts to /api/mk47app-api/offers), server-only setting MK47APP_API_BASE_URL with no NEXT_PUBLIC_ form. Spec only, no ADR. Notes from the same answer: sign-in may sit under app/api/auth/ per the layout rule; the spec still lists a product document under docs/specification/product/ naming mk47app-api as the upstream.

## Q3 — How refusals reach the screen · round 1, 3 of 6

- question: How does the console's offer route tell the screen about several things wrong at once, and do we record this as an ADR (architecture decision record)?
- scenario: The operator asks to record an offer with empty conditions and a shop the product does not know. Over CTR-01 (contract: recording an offer), mk47app-api answers 422 with both problems, and the screen must show MSG-02 (message: a part is missing) naming conditions, and MSG-08 (message: the shop is not known). The repo's rules say every error from the console's routes is `{ error: string }`, which holds one text (grounding item GRI-03: several problems against one error text).
- example: POST /api/mk47app-api/offers answers 200 `{ "outcome": "refused", "problems": [{ "code": "MISSING_PART", "part": "conditions" }, { "code": "UNKNOWN_SHOP", "part": "shop" }] }`, and the screen shows MSG-02 and MSG-08 together. A recorded offer answers 200 `{ "outcome": "recorded", "problems": [] }`. A failed attempt answers through bffError, and the screen shows MSG-05 (message: not recorded, try again).
- recommendation: A — It gives the screen every problem without breaking the mandatory error shape. It passes the ADR test: A and C both meet the PRD and CTR-01, the status and body differ at run time, later routes with several reasons must stay consistent and changing it then means reworking route, screen and tests, and it is one concern (a cross-cutting convention) with no ADR on it yet.
- rests-on: every error from a route handler is `{ error: string }` [observed: constitution/nextjs-bff-route-handlers.mdc]; one 422 reply can carry several problems and the console shows a message for each [observed: contract CTR-01 v1 errors]; mk47app-api decides every refusal and the console words it [observed: docs/grounding/INIT-MK47APP-002/solution.md SLD-03]; the repo has no route helpers or ADRs yet [observed: docs/grounding/INIT-MK47APP-002/report.md as-built]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | A refusal is an outcome, not a route error: the route answers 200 with `outcome` and the list `problems`; a lapsed sign-in, a failed or unreadable reply and INVALID_REQUEST stay `{ error }` errors; ADR | Keeps the error shape as written; the screen shows every message from one list; later routes have a record to follow | A refusal no longer keeps the upstream status, against the usual habit of mapping upstream errors to a status |
| **B** | The same behaviour as A, spec-only | The same, with one file less | A later initiative can miss why a refusal answers 200 and pick another way |
| **C** | The route keeps status 422 and answers `{ error, problems }`; ADR recording the departure from the rule | The status says the offer was refused; the list travels whole | Departs from a mandatory rule; the shared error handling expects only `error` |

- raiser: tech-lead
- blocks: false
- kind: interface
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: a refused offer comes back as a normal reply listing every problem, not as an error, recorded as an architecture decision. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-03
- from: spec-questions Q2
- provisional: A. When mk47app-api answers 422 with offer problems, the console's offer route answers 200 with outcome "refused" and the full problems list (each code, and part where the contract gives one). The screen shows a message for each. These stay errors with a non-2xx status through bffError, shape { error: string }: a lapsed or refused sign-in (401), a failed or unreadable reply, no reply in time, and INVALID_REQUEST. One ADR, concern cross-cutting-convention: a business refusal is an outcome, not a route error. For the spec and ADR: say openly that treating a 422 refusal as not an upstream error is an interpretation the constitution does not state; client code reads outcome, a 200 alone never means recorded, MSG-01 only for recorded, with a test.

## Q4 — The latest time after an error reply · round 1, 4 of 6

- question: How does mk47app-api's time reach the screen when the console's route answers with an error, so that the screen can set the latest time the offer may be kept?
- scenario: The operator asks to record, and mk47app-api answers 503 (failed) with its current time, `server_time`. They ask again. The screen holds the last `server_time` it received, measures the time since, and sets the latest time 8 seconds after the operator asks; it shows MSG-05 (message: not recorded, try again) if no reply has arrived at 10 seconds. CTR-01 (contract: recording an offer) says to work from the latest reply, but the route's error body holds only `error` (grounding item GRI-05: where the time is held and measured).
- example: Sign-in and every offer reply from this app carry `x-server-time`. The screen keeps the newest value and when it arrived, on a clock that only counts forward. On record it sends `keepBy` = that time + the time passed up to the operator asking + 8 seconds. At 10 seconds without a reply it stops waiting and shows MSG-05. A repeat gets a new `keepBy`.
- recommendation: A — It follows the contract's latest reply on failures too without changing the error shape, so one late refusal does not leave the screen working from an old time. It is spec-only: the two options differ at run time, but no later initiative is known to need the record and only this route and sign-in use the time.
- rests-on: the latest time is worked out from `server_time` in the latest reply plus the time measured since, every reply carries it, and the console reports failure at 10 seconds [observed: contract CTR-01 v1 operations and fields]; the latest time is 8 seconds after the operator asks on the screen, not after the console's server receives the request [observed: docs/grounding/INIT-MK47APP-002/solution.md SLD-02]; every error body is `{ error: string }` [observed: constitution/nextjs-bff-route-handlers.mdc]; the browser cannot call mk47app-api [observed: constitution/nextjs-app-router-stack.mdc]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | Every reply of the console's routes that follows a reply from mk47app-api, errors included, carries its time in a response header `x-server-time`; bodies stay as decided in Q2; spec-only | The error shape is untouched; the screen reads the time from one place for every reply | A header is easy to leave off a new error path, so each path needs a test |
| **B** | The time is a body field: `{ error, serverTime }` on errors and `serverTime` beside `outcome` otherwise; an ADR for the departure | The time is visible in the body with the rest of the reply | Departs from the mandatory error shape; a second ADR for a value only this route uses |

- raiser: tech-lead
- blocks: false
- kind: interface
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: the server time reaches the screen in a reply header. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-05
- from: spec-questions Q3
- provisional: A. Every reply of the console's sign-in and offer routes that follows a readable mk47app-api reply with a valid server_time carries that value, unchanged, in the response header x-server-time, on recorded, refused and error replies. Bodies do not change: errors stay { error: string } through bffError, and the header is set on the response it returns. Spec only, no ADR. Spec points: no valid server_time from mk47app-api means no header, never the console's clock, and the screen keeps measuring from the last time it held; keep_by = held server_time + time measured since that reply reached the screen up to the operator's ask + 8 seconds, on a timer that device clock changes do not affect, new on each sending; one shared client place reads the header before any 401 handling discards the reply; tests for every path and for the absent header; say that reading a header as compliant with the error-shape rule is an interpretation.

## Q5 — The session, and the time after a reload · round 1, 5 of 6

- question: What does the console's server session hold, so that a reloaded offer screen can still set the latest time an offer may be kept?
- scenario: The operator signs in, then reloads the offer screen. The sign-in stays in the session cookie, but the time the screen held is gone, and CTR-01 (contract: recording an offer) has no call that only asks mk47app-api its time. Without a time the screen cannot set the latest time for the next record. The papers leave reload undecided.
- example: The session cookie is httpOnly and holds the token, mk47app-api's last `server_time` and the console's timer reading for it, and no part of an offer. A screen that loads is given `server_time` plus the time passed, and measures from there as decided in Q3. If the console cannot measure the time passed, the operator is asked to sign in again. The console's wall clock is never used.
- recommendation: A — It leaves the usual signed-in behaviour after a reload alone, so no product behaviour is decided here; B would add a sign-in the PRD never asked for. It is spec-only: the choice stays inside this repo and the rules already record how a session is held.
- rests-on: the console keeps the token in its server session [observed: docs/grounding/INIT-MK47APP-002/solution.md SLD-01]; the session is an httpOnly cookie set by a route handler [observed: constitution/nextjs-bff-server-auth.mdc]; only the sign-in and record calls return a time [observed: contract CTR-01 v1 operations]; what a reload does is not decided [observed: docs/grounding/INIT-MK47APP-002/report.md Q1 callout]; time not counted between a reply and its use only makes the limit earlier [observed: docs/grounding/INIT-MK47APP-002/solution.md SLD-05]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | The httpOnly session holds the token, the newest `server_time` and the console server's forward-only timer reading when it arrived; a loaded screen starts from that time plus the time passed on that timer; spec-only | A reload stays signed in and records as before; nothing new for the operator | More to build and test: the session is rewritten on replies, and after a console server restart the operator must sign in again |
| **B** | The session holds only the token; a screen that loads with no held time shows sign-in before it can record; spec-only | Least to build; the time always comes from a reply the screen itself received | The operator signs in again after every reload, which no paper asks for |

- raiser: tech-lead
- blocks: false
- kind: data-model
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: the sign-in session also keeps the server time, so a reload does not force a new sign-in. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-01
- from: spec-questions Q4
- provisional: A. The httpOnly session holds the token, the newest server_time received from mk47app-api and the console server's forward-only timer reading when that reply arrived. A loaded offer screen starts from that time plus the time passed since. If the console cannot measure the time passed, the operator signs in again. Spec only, no ADR. Spec points: err early, never late, never a wall clock; store something identifying the timer run (restart, another instance, missing value = cannot measure); server works out the time per load, never cached, screen measures from receipt on its own forward-only timer; rewrite the pair on every reply with a valid server_time, errors included; only the time reaches the browser, never the token; a sign-in forced only by the time shows no MSG-07, and say a console restart forces sign-in; tests for reload, latest time never later than allowed, wall-clock change, restart, error reply refreshing the time.

## Q6 — Keeping the offer through sign-in and reload · round 1, 6 of 6

- question: Where does the console hold the stated parts, the confirmation and the attempt identity, and how does the operator sign in again without losing them?
- scenario: The operator asks to record, the reply is lost, and they see MSG-05 (message: not recorded, try again) although mk47app-api kept the offer. Asking again with nothing changed sends the same attempt identity, so it is recorded once (requirement REQ-06: one attempt records once). A lapsed sign-in must keep the offer on the same open screen (Q1), but the repo's rules send a refused request to the login page. A reload is different: what is held only by the open page is gone, the operator types and confirms again, that is a new attempt, and a second copy is recorded.
- example: The parts, the confirmation and the attempt identity live only in the open page. A refused sign-in moves to the login page inside the app, which shows MSG-07 (message: this person cannot record an offer), and signing in returns to the offer as it was; nothing is sent by itself. A reload empties the form. An offer typed and confirmed again is a new attempt, even if an earlier one was kept.
- recommendation: A — It meets Q1 inside the repo's rules, and a new confirmation is already a new attempt under CTR-01 (contract: recording an offer), so requirement REQ-06 still holds. The second copy after a reload is real and the owner's accepted miss of REQ-05 (a failed attempt records nothing) does not clearly cover it, so the spec says so for the owner to accept or send back at the gate rather than deciding reload behaviour here.
- rests-on: a new confirmation or a change to a part takes a new attempt identity [observed: contract CTR-01 v1 operations]; an identical offer sent as a new attempt is recorded as a separate offer [observed: contract CTR-01 v1 operations]; the owner accepted the lost-reply miss, described with a changed part and not with a reload [observed: docs/grounding/INIT-MK47APP-002/solution.md SLD-02]; the parts survive a new sign-in on the same open screen and reload is not decided [observed: docs/grounding/INIT-MK47APP-002/questions.md Q1]; a 401 can redirect to the login page [observed: constitution/nextjs-bff-server-auth.mdc]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | Held in the open page's memory, above both screens; a refused sign-in moves to the login page without reloading, then back; reload loses all three; spec-only, with the second copy after a reload named as a risk | Follows the redirect rule and Q1; no offer text is stored in the browser | A lost reply, then a reload and retype, records the offer twice |
| **B** | Held the same way, but sign-in is a panel on the offer screen itself; ADR for departing from the redirect rule | The operator never leaves the offer | Departs from the repo's rule and still loses all three on reload |
| **C** | As A, and also kept in the browser's tab storage so a reload keeps them; goes to the product manager first | A retry after a reload is the same attempt, so no second copy | Changes what the operator sees after a reload, which no paper decides; offer text is stored in the browser |

- raiser: tech-lead
- blocks: false
- kind: interface
- answer: A. Confirmed, as put to the owner in one line and relayed by the coordinator session: what was typed is held only in the open page, so a reload clears it. The owner's reply to the six: 'I confirm the six console answers and accept the listed limits.'
- answered-by: owner
- round: 1
- applies-to: 1
- targets: SLD-02, SLD-04
- from: spec-questions Q5
- provisional: A. The stated parts, the confirmation and the attempt identity are held only in the open page's memory, above both the login and offer screens. On a refused sign-in the app moves to login without reloading and shows MSG-07; after sign-in it returns to the offer screen with everything still there, and nothing is sent by itself. Asking again with nothing changed uses the same attempt identity and a new latest time. A reload or closing the page loses all three; stating and confirming again is a new attempt. Spec only. Spec points: holder in a layout shared by login and offer, outside the guarded layout; in-app navigation only, x-server-time read before the 401 is handled; no offer part, confirmation or identity in URL, cookie, browser storage or log; changing a part drops the confirmation and the new one takes a new identity, as does another record after a recorded outcome; parts stay after MSG-05, MSG-07 or a refusal; a sign-in forced only by a missing time shows no MSG-07 and keeps parts if no reload; no reload warning or new message; say that in-app redirect meeting the constitution's 401 rule is an interpretation; tests for 401 then unchanged repeat, lost reply then unchanged repeat (MSG-01), reload gives empty form and new identity, nothing in storage or URL. Callout, open for the owner, never marked accepted: "If a reply is lost and the operator reloads or closes the page, then states and confirms the offer again, both copies stay recorded. The first copy is the REQ-05 miss the owner accepted for this item. The reload path was not named in that acceptance; carrying it is an acting decision. The owner accepts or rejects it at this spec's sign-off. It is to be settled again before real shops are used."

---
contract-version: "3"
skill: write-tests
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: quality-engineer
lane: spec
act: author
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-sonnet-5-6
---

# Test cases — INIT-MK47APP-002: mk47app-console

## cases

The stand-in is the stand-in for mk47app-api built from the CTR-01 examples (SDC-07). Offer O1 is test data: shop "Test Shop" (known to the stand-in), items "Rice 5 kg bag", price or discount "10% off", conditions "One per customer", start date and end date in the future with the end after the start, one stock statement ticked. A message is checked for what the spec's message table says it tells the person.

### Sign-in and access (REQ-08)

**TCS-001 — Sign-in succeeds** (happy, CTR-01; TSK-W1-03)

- Given: No session. The stand-in answers login with 200, a token and a valid server_time S.
- When: The operator enters the username and password on the login screen and submits.
- Then: The stand-in receives that username and password as entered. POST /api/auth/login answers 200 with body {} and x-server-time equal to S unchanged. The offer screen is shown. No MSG-07.

**TCS-002 — Wrong password, then unreadable sign-in reply** (negative, BEH-08; ACT-16, TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in answers the first login with 401 and the second with a reply that cannot be read.
- When: The operator signs in twice in a browser.
- Then: Each time MSG-07 is shown (this person cannot record an offer; ask the local operator to record it), the login form stays, no session is set and the offer screen is not reached. The route answers 401 and then 502, each with a body of the form { error }.

**TCS-003 — Sign-in reply that is not a success** (negative, CTR-01; TSK-W1-03)

- Given: No session. The stand-in answers login, one run each, with: 200 without a token; 200 without server_time; 200 with a server_time that is not valid; 403; 500.
- When: POST /api/auth/login is called and the login screen shows the outcome.
- Then: Each run: the route answers 502 { error }, sets no session, and the screen shows MSG-07.

**TCS-004 — Sign-in unreachable or too slow** (negative, CTR-01; TSK-W1-03)

- Given: No session. In one run mk47app-api is unreachable; in the other it sends no reply.
- When: POST /api/auth/login is called; time is advanced past 10 seconds in the second run.
- Then: Each run: the route answers 504 { error } no later than 10 seconds, without x-server-time, sets no session, and the screen shows MSG-07.

**TCS-005 — Sign-in body is not JSON** (negative, BEH-08; TSK-W1-03)

- Given: No session.
- When: POST /api/auth/login is called with a body that is not JSON.
- Then: The route answers 400 { error }, the stand-in receives no call and no session is set.

**TCS-006 — Sign-in with empty fields** (negative, CTR-01; TSK-W1-03)

- Given: No session. The stand-in refuses a login whose username or password is empty with 401.
- When: The operator submits the login form with both fields empty.
- Then: The operator is not signed in and MSG-07 is shown.

**TCS-007 — No session: route and screen refused** (negative, BEH-08; ACT-23, TSK-W1-03)

- Given: No session.
- When: POST /api/mk47app-api/offers is called with a complete offer, and the offer screen address is visited.
- Then: The route answers 401 and the stand-in receives no call. The visit shows the login screen, not the offer form, without MSG-07.

**TCS-008 — Caller-supplied token is not a sign-in** (negative, BEH-08; TSK-W1-03)

- Given: No session.
- When: POST /api/mk47app-api/offers is called with its own Authorization: Bearer header and a complete offer.
- Then: The route answers 401 and the stand-in receives no call.

**TCS-009 — Refused token cannot trap the operator** (negative, BEH-08; TSK-W1-03)

- Given: A session whose token the stand-in now refuses with 401; the session cookie is still in the browser.
- When: The operator asks to record and is taken to login, and also opens the login address directly.
- Then: The login screen shows its form both times, and a successful sign-in returns the operator to the offer screen.

**TCS-010 — Session cookie attributes** (happy, BEH-08; TSK-W1-02, TSK-W1-03)

- Given: A successful sign-in, once in a production run and once outside production.
- When: The reply headers and the cookies are read.
- Then: The session cookie is HttpOnly and SameSite=Strict, ends with the browser session, and is Secure in the production run. Scripts on the page cannot read it.

**TCS-011 — Token sent from the session only** (happy, CTR-01; ACT-18, TSK-W1-03)

- Given: A signed-in session with token T.
- When: The offer route calls mk47app-api, and every reply the console gives the screen (sign-in, recorded, refused, error) is read.
- Then: The request to mk47app-api carries Authorization: Bearer T. T appears in no reply body and no reply header the screen can read. The body sent to mk47app-api holds no name of a person.

### Time from mk47app-api and the latest time (REQ-05)

**TCS-012 — x-server-time passed on unchanged** (happy, CTR-01; TSK-W1-02, TSK-W1-03, TSK-W2-01)

- Given: A session where one is needed. The stand-in answers with a valid server_time S, one run each for: login 200; recorded; refused; INVALID_REQUEST; 401; 503; 500; 200 without outcome recorded.
- When: The matching console route is called.
- Then: Every run: the console reply carries x-server-time equal to S, unchanged.

**TCS-013 — No valid server_time, no header** (negative, CTR-01; ACT-09, TSK-W1-03, TSK-W2-01)

- Given: The screen holds a time S0. The stand-in answers with no server_time, then with one that is not valid, for a recorded, a refused and a 503 reply.
- When: The route answers and the operator asks again.
- Then: No reply carries x-server-time (the console never puts its own clock there). The next keep_by is still measured from S0 and its receipt.

**TCS-014 — keep_by from held time and time passed** (happy, BEH-05; ACT-07, TSK-W2-02)

- Given: The screen received server time S and then 30.0 seconds pass on its forward-only timer before the ask. The device wall clock is then moved one day forward in one run and one day back in another.
- When: The operator asks to record.
- Then: keep_by is never later than S + 30 seconds + 8 seconds, is within rounding downwards of it, and is the same whatever the wall clock says.

**TCS-015 — keep_by rounds downwards** (negative, BEH-05; TSK-W2-02)

- Given: The screen holds server time S and the time passed up to the ask has a fraction smaller than the unit keep_by is written in.
- When: The request is built.
- Then: keep_by is not later than the exact value held time + time passed + 8 seconds.

**TCS-016 — A newer time on an error reply is used** (happy, CTR-01; ACT-08, TSK-W2-02)

- Given: The screen holds S1. A record ask is answered 503 with x-server-time S2 later than S1.
- When: Some seconds later the operator asks again.
- Then: The new keep_by is S2 + time passed since that reply was received + 8 seconds.

**TCS-017 — Time worked out for a load** (negative, BEH-08; ACT-25, TSK-W1-02)

- Given: A session holding a time pair. Three runs: same console server timer run; another timer run; a missing value. A fourth with a malformed value.
- When: A load works out the time.
- Then: Run one: a time never later than server_time plus the time passed, rounded down, unchanged by a wall-clock change. Runs two to four answer that the time cannot be measured.

**TCS-018 — Each load gets its own time** (happy, BEH-08; TSK-W1-02, TSK-W1-03)

- Given: A signed-in session. The offer screen is loaded, 60 seconds pass, and it is loaded again.
- When: The operator asks to record after each load.
- Then: The second keep_by reflects the 60 seconds: it is not a cached value from the first load.

**TCS-019 — A held time is not replaced by a load time** (happy, BEH-08; TSK-W2-02)

- Given: The open page already holds a time received from a reply.
- When: The offer screen is shown again inside the app with a load time that differs, and the operator asks to record.
- Then: keep_by is measured from the held time and its receipt.

**TCS-020 — No held time: nothing is sent** (negative, BEH-08; TSK-W2-02)

- Given: The open page holds no time and none can be measured; the parts are stated and ticked.
- When: The operator asks to record.
- Then: No record request is sent. The login screen is shown without MSG-07. After sign-in without a reload the parts are still there.

**TCS-021 — Reload, then console server restart** (negative, BEH-08; ACT-17, TSK-W1-03, TSK-W2-04)

- Given: A signed-in operator on the offer screen.
- When: The page is reloaded and an offer is recorded; then the console server is restarted and the page reloaded.
- Then: After the first reload the record succeeds with MSG-01 and no new sign-in. After the restart the login screen is shown without MSG-07.

**TCS-022 — Session time pair rewritten, never created** (happy, BEH-08; TSK-W1-02, TSK-W2-01)

- Given: A signed-in session. A record ask is answered 503 with a newer server_time S2. Separately, with no session, a sign-in is refused 401 with a valid server_time.
- When: In the first run the page is reloaded and the operator asks to record. In the second the cookies are read.
- Then: First run: keep_by is measured from S2 and the time passed. Second run: no session exists.

### Recording a complete offer (REQ-01)

**TCS-023 — Complete offer recorded** (happy, BEH-01; ACT-01, TSK-W2-04, TSK-W2-03)

- Given: A signed-in operator has stated offer O1 and ticked the agreement. The stand-in answers recorded.
- When: They ask to record.
- Then: MSG-01 is shown (recorded, nothing more needed), every part and the tick are empty, and the stand-in received the parts exactly as typed with shop_agreement_confirmed true.

**TCS-024 — Request carries only the contract fields, unchanged** (happy, CTR-01; TSK-W2-01)

- Given: A signed-in session.
- When: POST /api/mk47app-api/offers is called with attempt_id, keep_by, shop, items, price_or_discount, conditions, start_date, end_date, stock_statements, shop_agreement_confirmed, and two extra fields; texts carry leading and trailing spaces, line breaks, markup characters, non-Latin characters and several thousand characters.
- Then: The stand-in receives exactly the ten named fields with identical values: nothing trimmed, escaped, shortened or added. The extra fields are not sent.

**TCS-025 — Weak input is sent as stated, not judged by the console** (negative, CTR-01; TSK-W2-02, TSK-W2-03)

- Given: A signed-in operator. Shop and items are only spaces; price is "abc"; end date is before start date; the agreement is ticked.
- When: They ask to record.
- Then: The request is sent with those values unchanged; the console shows no refusal of its own and waits for the reply of mk47app-api.

**TCS-026 — 200 without outcome recorded is a failure** (negative, CTR-01; ACT-02, TSK-W2-01, TSK-W2-03)

- Given: A stated and ticked offer. The stand-in answers 200 with no outcome, and in another run with another outcome value.
- When: The operator asks to record.
- Then: The route answers 502 { error }. MSG-01 is not shown, MSG-05 is shown, and parts, tick and identity are kept.

**TCS-027 — Screen reads the outcome, not the status** (negative, BEH-01; TSK-W2-03)

- Given: A stated and ticked offer.
- When: The screen receives from the offer route a 200 reply without outcome recorded.
- Then: MSG-01 is not shown, nothing is cleared and the attempt counts as failed.

### Refusals (REQ-02, REQ-03, REQ-11, REQ-07)

**TCS-028 — Missing conditions and stock statement** (negative, BEH-02; ACT-03, TSK-W2-03, TSK-W2-04)

- Given: A signed-in operator stated all parts except conditions, ticked no stock statement and ticked the agreement. The stand-in answers MISSING_PART for both.
- When: They ask to record.
- Then: The request carries conditions as an empty string and stock_statements as an empty list. MSG-02 names both parts, says the offer was not recorded and to state them as the shop agreed. Nothing is cleared.

**TCS-029 — Every part missing, shop and dates included** (negative, BEH-02; TSK-W2-02, TSK-W2-03)

- Given: A signed-in operator stated nothing and ticked nothing but the agreement. The stand-in answers MISSING_PART for each part.
- When: They ask to record.
- Then: Every text and date part is sent as an empty string (never null or absent) and stock_statements as an empty list. MSG-02 names every part returned, the shop and both dates included.

**TCS-030 — Both stock statements ticked** (negative, CTR-01; TSK-W2-02, TSK-W2-03)

- Given: A stated and ticked offer with both stock statements ticked.
- When: The operator asks to record.
- Then: Both can be ticked, and stock_statements carries both. The console shows only what mk47app-api answers.

**TCS-031 — A date that does not exist** (negative, BEH-03; TSK-W2-03)

- Given: The operator enters an unreal date (31 February) as the end date in the date input. The stand-in answers MISSING_PART for end_date.
- When: They ask to record.
- Then: end_date is sent as an empty string and MSG-02 names the end date.

**TCS-032 — Several problems at once** (negative, CTR-01; ACT-04, TSK-W2-01, TSK-W2-03)

- Given: mk47app-api answers 422 with MISSING_PART (conditions), UNKNOWN_SHOP, END_BEFORE_START and AGREEMENT_NOT_CONFIRMED.
- When: The offer route answers and the screen reads it.
- Then: The route answers 200 { outcome: "refused", problems } holding every code, and part where given. MSG-02, MSG-08, MSG-03 and MSG-06 are all shown together; MSG-01 and MSG-05 are not. Parts, tick and identity are kept.

**TCS-033 — Which date rule failed** (negative, BEH-03; ACT-05, TSK-W2-03)

- Given: A refused reply with END_BEFORE_START, then one with END_DATE_PAST.
- When: Each reply is shown.
- Then: MSG-03 says "the end date is before the start date" for the first and "the end date is already past" for the second, says the offer was not recorded and to give the dates the shop agreed. The parts stay.

**TCS-034 — Unknown shop** (negative, BEH-11; ACT-20, TSK-W2-03)

- Given: A stated and ticked offer. The stand-in answers UNKNOWN_SHOP.
- When: The reply is shown.
- Then: MSG-08 is shown: not recorded because the shop is not known; state a shop the product knows. Nothing is cleared.

**TCS-035 — Asking without the agreement** (negative, BEH-07; TSK-W2-02, TSK-W2-03)

- Given: A stated offer, not ticked. The stand-in answers AGREEMENT_NOT_CONFIRMED.
- When: The operator asks twice with nothing changed, then ticks and asks.
- Then: The first two requests carry shop_agreement_confirmed false, each with an identity used for that sending only. MSG-06 is shown (not recorded; confirm once the shop has given its agreement). The third carries true and an identity different from both.

**TCS-036 — Unknown problem code beside a known one** (negative, CTR-01; TSK-W2-01, TSK-W2-03)

- Given: mk47app-api answers 422 with UNKNOWN_SHOP and a code outside the closed list of CTR-01.
- When: The operator asks to record.
- Then: MSG-08 is shown; the unknown code shows no message of its own and no raw code or text from mk47app-api. Nothing is shown as recorded.

**TCS-037 — Refusal with no known problem** (negative, CTR-01; TSK-W2-01, TSK-W2-03)

- Given: mk47app-api answers 422 with only unknown codes, and in another run with an empty problem list.
- When: The operator asks to record.
- Then: The route answers 502 { error } and MSG-05 is shown; parts, tick and identity are kept.

### Waiting (REQ-04)

**TCS-038 — While waiting** (happy, BEH-04; TSK-W2-02, TSK-W2-03)

- Given: A stated and ticked offer; the stand-in holds its reply.
- When: The operator asks to record and then presses record again, repeatedly and with the keyboard.
- Then: MSG-04 (being recorded; wait) is shown, the record button is disabled, the parts stay editable, and the stand-in receives exactly one request.

**TCS-039 — The 10 second limit** (negative, BEH-04; ACT-06, TSK-W2-02)

- Given: A stated and ticked offer and no reply.
- When: Time passes to just under 10 seconds, then to 10 seconds.
- Then: Just under: MSG-04 still shows. At 10 seconds: MSG-05 replaces MSG-04, the button is enabled, parts, tick and identity are kept, and no further request is sent by itself.

**TCS-040 — Reply just inside the limit** (happy, BEH-04; TSK-W2-02)

- Given: A stated and ticked offer.
- When: A recorded reply arrives just under 10 seconds after the ask.
- Then: MSG-01 is shown and the form is cleared; no MSG-05 appears afterwards.

**TCS-041 — A late reply is ignored as a whole** (negative, BEH-04; TSK-W2-02)

- Given: An ask has failed at 10 seconds. The late reply is, one run each: recorded; refused; 401; a 503 with a newer x-server-time.
- When: The late reply arrives.
- Then: MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before.

**TCS-042 — Change while waiting, outcome recorded** (negative, BEH-04; TSK-W2-02, TSK-W2-03)

- Given: An ask is waiting.
- When: The operator changes a part, and then a recorded reply arrives.
- Then: The tick drops at the change. On recorded, MSG-01 is shown and the whole form is cleared, the change included.

**TCS-043 — Change while waiting, outcome not recorded** (negative, BEH-04; TSK-W2-02, TSK-W2-03)

- Given: An ask is waiting.
- When: The operator changes a part, and then a 503 arrives, and the operator ticks and asks again.
- Then: The changed parts stay, the tick was dropped, and the new request carries the changed part, a new identity and a new keep_by.

**TCS-044 — Server call limited to 10 seconds** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session; mk47app-api sends no reply.
- When: The offer route is called and time passes beyond 10 seconds.
- Then: The route answers 504 { error } no later than 10 seconds and does not call mk47app-api again.

### Failed attempts (REQ-05)

**TCS-045 — Every failing reply of mk47app-api** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session. mk47app-api answers, one run each: 503; 500; 409; an unreadable body; unreachable.
- When: The offer route is called.
- Then: It answers 503 for 503, 502 for 500, 409 and unreadable, and 504 for unreachable, each as { error }; never 422 and never outcome recorded; and sends mk47app-api nothing a second time.

**TCS-046 — Screen on each failure** (negative, BEH-05; TSK-W2-02, TSK-W2-03)

- Given: A stated and ticked offer. The route answers, one run each: 502; 503; 504; a body that cannot be read; the console cannot be reached.
- When: The operator asks to record and waits.
- Then: MSG-05 (not recorded, try again) is shown, parts, tick and identity are kept, MSG-01 is not shown, and nothing is sent again by itself.

**TCS-047 — 503 then recorded** (negative, BEH-05; ACT-21, TSK-W2-04)

- Given: A stated and ticked offer. The stand-in answers 503, then recorded.
- When: The operator asks, then asks again with nothing changed.
- Then: MSG-05 shows with parts and tick kept; then MSG-01. Both requests carry the same identity and parts, and the second keep_by is later than the first.

**TCS-048 — Offer route body is not JSON** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session.
- When: POST /api/mk47app-api/offers is called with a body that is not JSON.
- Then: The route answers 400 { error } and mk47app-api receives no call.

### One attempt, one record, and the agreement (REQ-06, REQ-07)

**TCS-049 — Lost reply, unchanged repeat** (happy, BEH-06; ACT-10, TSK-W2-04)

- Given: The stand-in keeps an offer and its reply is lost.
- When: The operator sees MSG-05 and asks again with nothing changed.
- Then: The same identity, a UUID, and the same parts are sent with a new keep_by, and MSG-01 is shown.

**TCS-050 — 401 while recording, then sign in again** (negative, BEH-08; ACT-11, TSK-W2-04)

- Given: A stated and ticked offer; the stand-in answers the record with 401.
- When: The operator asks to record, signs in again, and then asks with nothing changed.
- Then: Login is reached without a page reload and shows MSG-07. After sign-in the offer screen holds the same parts and tick; the stand-in received no request between the 401 and the new ask; the new request has the same identity and parts.

**TCS-051 — Reload loses the attempt** (negative, BEH-06; ACT-12, TSK-W2-04)

- Given: Parts are stated and ticked and one attempt has failed.
- When: The page is reloaded, and in another run closed and opened again; the operator states the same offer, ticks and asks.
- Then: The form is empty and unticked after loading, nothing is sent by itself, and the request has a new identity.

**TCS-052 — A recorded outcome ends the identity** (happy, BEH-06; TSK-W2-02)

- Given: An offer has just been recorded.
- When: The operator states the identical offer again, ticks and asks.
- Then: The request carries a new identity.

**TCS-053 — An edit drops the tick** (negative, BEH-07; ACT-13, TSK-W2-04)

- Given: The agreement is ticked.
- When: A part is edited and the operator asks to record.
- Then: The tick is gone, false is sent with an identity other than any sent before, and MSG-06 is shown.

**TCS-054 — Any part, and an edit that restores the value** (negative, BEH-07; TSK-W2-02, TSK-W2-03)

- Given: A stated and ticked offer whose attempt under identity X failed. One run for each of shop, items, price or discount, conditions, start date, end date and each stock statement.
- When: That part is changed and then set back to its earlier value.
- Then: The tick is off in every run. Ticking again and asking sends an identity other than X.

**TCS-055 — Agreement given again** (negative, BEH-07; TSK-W2-02)

- Given: A stated and ticked offer whose attempt under identity X failed.
- When: The operator unticks and ticks with no part changed, and asks.
- Then: The request carries an identity other than X.

**TCS-056 — Failures keep the tick and identity** (happy, BEH-07; ACT-15, TSK-W2-02)

- Given: A stated and ticked offer with identity X.
- When: The attempt ends, one run each, in a 503, no reply, an unreadable reply or a 401.
- Then: The tick stays on and the next ask with nothing changed sends identity X.

**TCS-057 — INVALID_REQUEST needs a new confirmation** (negative, BEH-07; ACT-14, TSK-W2-04)

- Given: A stated and ticked offer. The stand-in answers INVALID_REQUEST to the first request and AGREEMENT_NOT_CONFIRMED to an unconfirmed one.
- When: The operator asks, asks again without ticking, then ticks and asks.
- Then: First: MSG-05, parts kept, tick dropped, nothing sent by itself. Then MSG-06 under an identity other than the dropped one. Then a new identity is sent, with no part changed.

**TCS-058 — Route status 422 means INVALID_REQUEST only** (negative, CTR-01; TSK-W1-02, TSK-W2-01)

- Given: A signed-in session. mk47app-api answers 422 with INVALID_REQUEST; then 422 with offer problems; then every other failing status including an unreadable 422.
- When: The offer route is called.
- Then: It answers 422 { error } for INVALID_REQUEST only; offer problems answer 200 refused and the rest never answer 422.

### Nothing read back, storage and logs (REQ-10)

**TCS-059 — Inspection: nothing recorded is shown or kept** (negative, BEH-10; ACT-19, TSK-W2-04, TSK-W2-03)

- Given: Several offers have been recorded and one attempt has failed, with distinctive text in every part.
- When: Screens, routes, browser storage, URLs, cookies and logs are inspected.
- Then: None holds or shows a recorded offer, a history, who did what, an offer part, the confirmation or the attempt identity; no screen offers a list of offers.

**TCS-060 — Browser storage after failure and success** (negative, BEH-10; ACT-22, TSK-W2-04)

- Given: A failed attempt and then a recorded one.
- When: The URL, cookies readable by scripts and browser storage are read after each.
- Then: None holds an offer part, the confirmation, the attempt identity or the token.

**TCS-061 — No way to read an offer** (negative, BEH-10; TSK-W2-01)

- Given: A signed-in session and a recorded offer.
- When: The offer route is called with GET.
- Then: No offer, history or name is returned and mk47app-api receives no call.

**TCS-062 — The browser does not remember the fields** (negative, BEH-10; TSK-W2-03)

- Given: The offer screen, after an offer was recorded.
- When: The fields are examined, and the operator leaves and uses the browser back button.
- Then: Every field of the offer form has autocomplete off and no earlier value is offered or restored.

**TCS-063 — INVALID_REQUEST is logged without content** (negative, BEH-10; ACT-24, TSK-W2-01)

- Given: The stand-in answers INVALID_REQUEST.
- When: The offer route handles it.
- Then: An error is logged, with no offer part, confirmation, attempt identity or token.

**TCS-064 — No log of any outcome holds secrets or content** (negative, BEH-10; TSK-W1-02, TSK-W1-03, TSK-W2-01)

- Given: Distinctive values for password, token and every part. One run each of sign-in success and failure, and of every record outcome.
- When: The server log output is read.
- Then: No line holds a part, the confirmation, the attempt identity, the password, the token or a user id.

## coverage

| Item | Cases |
|---|---|
| ACT-01 | TCS-023 |
| ACT-02 | TCS-026 |
| ACT-03 | TCS-028 |
| ACT-04 | TCS-032 |
| ACT-05 | TCS-033 |
| ACT-06 | TCS-039 |
| ACT-07 | TCS-014 |
| ACT-08 | TCS-016 |
| ACT-09 | TCS-013 |
| ACT-10 | TCS-049 |
| ACT-11 | TCS-050 |
| ACT-12 | TCS-051 |
| ACT-13 | TCS-053 |
| ACT-14 | TCS-057 |
| ACT-15 | TCS-056 |
| ACT-16 | TCS-002 |
| ACT-17 | TCS-021 |
| ACT-18 | TCS-011 |
| ACT-19 | TCS-059 |
| ACT-20 | TCS-034 |
| ACT-21 | TCS-047 |
| ACT-22 | TCS-060 |
| ACT-23 | TCS-007 |
| ACT-24 | TCS-063 |
| ACT-25 | TCS-017 |
| TSK-W1-01 | not covered (see manifest) |
| TSK-W1-02 | TCS-010, TCS-012, TCS-017, TCS-018, TCS-022, TCS-058, TCS-064 |
| TSK-W1-03 | TCS-001, TCS-002, TCS-003, TCS-004, TCS-005, TCS-006, TCS-007, TCS-008, TCS-009, TCS-010, TCS-011, TCS-012, TCS-013, TCS-018, TCS-021, TCS-064 |
| TSK-W1-04 | TCS-002 |
| TSK-W2-01 | TCS-012, TCS-013, TCS-022, TCS-024, TCS-026, TCS-032, TCS-036, TCS-037, TCS-044, TCS-045, TCS-048, TCS-058, TCS-061, TCS-063, TCS-064 |
| TSK-W2-02 | TCS-014, TCS-015, TCS-016, TCS-019, TCS-020, TCS-025, TCS-029, TCS-030, TCS-035, TCS-038, TCS-039, TCS-040, TCS-041, TCS-042, TCS-043, TCS-046, TCS-052, TCS-054, TCS-055, TCS-056 |
| TSK-W2-03 | TCS-023, TCS-025, TCS-026, TCS-027, TCS-028, TCS-029, TCS-030, TCS-031, TCS-032, TCS-033, TCS-034, TCS-035, TCS-036, TCS-037, TCS-038, TCS-042, TCS-043, TCS-046, TCS-054, TCS-059, TCS-062 |
| TSK-W2-04 | TCS-021, TCS-023, TCS-028, TCS-047, TCS-049, TCS-050, TCS-051, TCS-053, TCS-057, TCS-059, TCS-060 |

## manifest

```json
{
  "spec": "docs/spec/INIT-MK47APP-002/spec.md",
  "round": 1,
  "read": [
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/grounding/INIT-MK47APP-002/report.md",
    "docs/grounding/INIT-MK47APP-002/questions.md",
    "docs/grounding/INIT-MK47APP-002/solution.md",
    ".claude/skills/write-tests/SKILL.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/sources.md"
  ],
  "sources": [
    {
      "artifact": "spec",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/spec.md",
      "commit": "349a5769d8132dc9ad2cd397c3752a5fdfa9c4f6",
      "status": "unsigned"
    },
    {
      "artifact": "work-manifest",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "commit": "349a5769d8132dc9ad2cd397c3752a5fdfa9c4f6",
      "status": "unsigned"
    },
    {
      "artifact": "grounding-report",
      "repo": "mk47app/mk47app-console",
      "path": "docs/grounding/INIT-MK47APP-002/report.md",
      "commit": "56fb17042c1244f420a5a4a46f7438c9bc87225b",
      "status": "unsigned"
    }
  ],
  "callouts": [
    {
      "source": "spec",
      "what": "the spec is this lane's own input and is not on the integration branch",
      "effect": "the cases follow round 1 of the spec and change with it"
    },
    {
      "source": "work-manifest",
      "what": "the work-manifest is this lane's own input and is not on the integration branch",
      "effect": "the task coverage changes with it"
    },
    {
      "source": "grounding-report",
      "what": "the grounding report is this lane's own input and is not on the integration branch",
      "effect": "used only for how tests run here: there is no test command yet"
    },
    {
      "source": "author",
      "what": "the PRD and the CTR-01 contract are outside this step's read scope and were not read; the cases rest on the spec's statement of them",
      "effect": "wording of messages, part and stock statement names on the wire, and anything the spec leaves out of them are not checked here"
    },
    {
      "source": "author",
      "what": "parts of some task exit criteria are not observable at a boundary and have no case: the documents of TSK-W1-04 and TSK-W2-04, and the header and content slots of TSK-W2-03",
      "effect": "these are left to the task's own proof and to review"
    },
    {
      "source": "author",
      "what": "this run had CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, and the coordinator's task message in context; they are outside the read scope",
      "effect": "no case rests on them"
    }
  ],
  "cases": [
    {
      "id": "TCS-001",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "No session. The stand-in answers login with 200, a token and a valid server_time S.",
      "when": "The operator enters the username and password on the login screen and submits.",
      "then": "The stand-in receives that username and password as entered. POST /api/auth/login answers 200 with body {} and x-server-time equal to S unchanged. The offer screen is shown. No MSG-07."
    },
    {
      "id": "TCS-002",
      "covers": [
        "ACT-16",
        "TSK-W1-03",
        "TSK-W1-04"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session. The stand-in answers the first login with 401 and the second with a reply that cannot be read.",
      "when": "The operator signs in twice in a browser.",
      "then": "Each time MSG-07 is shown (this person cannot record an offer; ask the local operator to record it), the login form stays, no session is set and the offer screen is not reached. The route answers 401 and then 502, each with a body of the form { error }."
    },
    {
      "id": "TCS-003",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "No session. The stand-in answers login, one run each, with: 200 without a token; 200 without server_time; 200 with a server_time that is not valid; 403; 500.",
      "when": "POST /api/auth/login is called and the login screen shows the outcome.",
      "then": "Each run: the route answers 502 { error }, sets no session, and the screen shows MSG-07."
    },
    {
      "id": "TCS-004",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "No session. In one run mk47app-api is unreachable; in the other it sends no reply.",
      "when": "POST /api/auth/login is called; time is advanced past 10 seconds in the second run.",
      "then": "Each run: the route answers 504 { error } no later than 10 seconds, without x-server-time, sets no session, and the screen shows MSG-07."
    },
    {
      "id": "TCS-005",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session.",
      "when": "POST /api/auth/login is called with a body that is not JSON.",
      "then": "The route answers 400 { error }, the stand-in receives no call and no session is set."
    },
    {
      "id": "TCS-006",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "No session. The stand-in refuses a login whose username or password is empty with 401.",
      "when": "The operator submits the login form with both fields empty.",
      "then": "The operator is not signed in and MSG-07 is shown."
    },
    {
      "id": "TCS-007",
      "covers": [
        "ACT-23",
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session.",
      "when": "POST /api/mk47app-api/offers is called with a complete offer, and the offer screen address is visited.",
      "then": "The route answers 401 and the stand-in receives no call. The visit shows the login screen, not the offer form, without MSG-07."
    },
    {
      "id": "TCS-008",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session.",
      "when": "POST /api/mk47app-api/offers is called with its own Authorization: Bearer header and a complete offer.",
      "then": "The route answers 401 and the stand-in receives no call."
    },
    {
      "id": "TCS-009",
      "covers": [
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A session whose token the stand-in now refuses with 401; the session cookie is still in the browser.",
      "when": "The operator asks to record and is taken to login, and also opens the login address directly.",
      "then": "The login screen shows its form both times, and a successful sign-in returns the operator to the offer screen."
    },
    {
      "id": "TCS-010",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "happy",
      "given": "A successful sign-in, once in a production run and once outside production.",
      "when": "The reply headers and the cookies are read.",
      "then": "The session cookie is HttpOnly and SameSite=Strict, ends with the browser session, and is Secure in the production run. Scripts on the page cannot read it."
    },
    {
      "id": "TCS-011",
      "covers": [
        "ACT-18",
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A signed-in session with token T.",
      "when": "The offer route calls mk47app-api, and every reply the console gives the screen (sign-in, recorded, refused, error) is read.",
      "then": "The request to mk47app-api carries Authorization: Bearer T. T appears in no reply body and no reply header the screen can read. The body sent to mk47app-api holds no name of a person."
    },
    {
      "id": "TCS-012",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03",
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A session where one is needed. The stand-in answers with a valid server_time S, one run each for: login 200; recorded; refused; INVALID_REQUEST; 401; 503; 500; 200 without outcome recorded.",
      "when": "The matching console route is called.",
      "then": "Every run: the console reply carries x-server-time equal to S, unchanged."
    },
    {
      "id": "TCS-013",
      "covers": [
        "ACT-09",
        "TSK-W1-03",
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "The screen holds a time S0. The stand-in answers with no server_time, then with one that is not valid, for a recorded, a refused and a 503 reply.",
      "when": "The route answers and the operator asks again.",
      "then": "No reply carries x-server-time (the console never puts its own clock there). The next keep_by is still measured from S0 and its receipt."
    },
    {
      "id": "TCS-014",
      "covers": [
        "ACT-07",
        "TSK-W2-02"
      ],
      "boundary": "BEH-05",
      "path": "happy",
      "given": "The screen received server time S and then 30.0 seconds pass on its forward-only timer before the ask. The device wall clock is then moved one day forward in one run and one day back in another.",
      "when": "The operator asks to record.",
      "then": "keep_by is never later than S + 30 seconds + 8 seconds, is within rounding downwards of it, and is the same whatever the wall clock says."
    },
    {
      "id": "TCS-015",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "The screen holds server time S and the time passed up to the ask has a fraction smaller than the unit keep_by is written in.",
      "when": "The request is built.",
      "then": "keep_by is not later than the exact value held time + time passed + 8 seconds."
    },
    {
      "id": "TCS-016",
      "covers": [
        "ACT-08",
        "TSK-W2-02"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "The screen holds S1. A record ask is answered 503 with x-server-time S2 later than S1.",
      "when": "Some seconds later the operator asks again.",
      "then": "The new keep_by is S2 + time passed since that reply was received + 8 seconds."
    },
    {
      "id": "TCS-017",
      "covers": [
        "ACT-25",
        "TSK-W1-02"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A session holding a time pair. Three runs: same console server timer run; another timer run; a missing value. A fourth with a malformed value.",
      "when": "A load works out the time.",
      "then": "Run one: a time never later than server_time plus the time passed, rounded down, unchanged by a wall-clock change. Runs two to four answer that the time cannot be measured."
    },
    {
      "id": "TCS-018",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "happy",
      "given": "A signed-in session. The offer screen is loaded, 60 seconds pass, and it is loaded again.",
      "when": "The operator asks to record after each load.",
      "then": "The second keep_by reflects the 60 seconds: it is not a cached value from the first load."
    },
    {
      "id": "TCS-019",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-08",
      "path": "happy",
      "given": "The open page already holds a time received from a reply.",
      "when": "The offer screen is shown again inside the app with a load time that differs, and the operator asks to record.",
      "then": "keep_by is measured from the held time and its receipt."
    },
    {
      "id": "TCS-020",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "The open page holds no time and none can be measured; the parts are stated and ticked.",
      "when": "The operator asks to record.",
      "then": "No record request is sent. The login screen is shown without MSG-07. After sign-in without a reload the parts are still there."
    },
    {
      "id": "TCS-021",
      "covers": [
        "ACT-17",
        "TSK-W1-03",
        "TSK-W2-04"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A signed-in operator on the offer screen.",
      "when": "The page is reloaded and an offer is recorded; then the console server is restarted and the page reloaded.",
      "then": "After the first reload the record succeeds with MSG-01 and no new sign-in. After the restart the login screen is shown without MSG-07."
    },
    {
      "id": "TCS-022",
      "covers": [
        "TSK-W1-02",
        "TSK-W2-01"
      ],
      "boundary": "BEH-08",
      "path": "happy",
      "given": "A signed-in session. A record ask is answered 503 with a newer server_time S2. Separately, with no session, a sign-in is refused 401 with a valid server_time.",
      "when": "In the first run the page is reloaded and the operator asks to record. In the second the cookies are read.",
      "then": "First run: keep_by is measured from S2 and the time passed. Second run: no session exists."
    },
    {
      "id": "TCS-023",
      "covers": [
        "ACT-01",
        "TSK-W2-04",
        "TSK-W2-03"
      ],
      "boundary": "BEH-01",
      "path": "happy",
      "given": "A signed-in operator has stated offer O1 and ticked the agreement. The stand-in answers recorded.",
      "when": "They ask to record.",
      "then": "MSG-01 is shown (recorded, nothing more needed), every part and the tick are empty, and the stand-in received the parts exactly as typed with shop_agreement_confirmed true."
    },
    {
      "id": "TCS-024",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A signed-in session.",
      "when": "POST /api/mk47app-api/offers is called with attempt_id, keep_by, shop, items, price_or_discount, conditions, start_date, end_date, stock_statements, shop_agreement_confirmed, and two extra fields; texts carry leading and trailing spaces, line breaks, markup characters, non-Latin characters and several thousand characters.",
      "then": "The stand-in receives exactly the ten named fields with identical values: nothing trimmed, escaped, shortened or added. The extra fields are not sent."
    },
    {
      "id": "TCS-025",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in operator. Shop and items are only spaces; price is \"abc\"; end date is before start date; the agreement is ticked.",
      "when": "They ask to record.",
      "then": "The request is sent with those values unchanged; the console shows no refusal of its own and waits for the reply of mk47app-api."
    },
    {
      "id": "TCS-026",
      "covers": [
        "ACT-02",
        "TSK-W2-01",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers 200 with no outcome, and in another run with another outcome value.",
      "when": "The operator asks to record.",
      "then": "The route answers 502 { error }. MSG-01 is not shown, MSG-05 is shown, and parts, tick and identity are kept."
    },
    {
      "id": "TCS-027",
      "covers": [
        "TSK-W2-03"
      ],
      "boundary": "BEH-01",
      "path": "negative",
      "given": "A stated and ticked offer.",
      "when": "The screen receives from the offer route a 200 reply without outcome recorded.",
      "then": "MSG-01 is not shown, nothing is cleared and the attempt counts as failed."
    },
    {
      "id": "TCS-028",
      "covers": [
        "ACT-03",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "boundary": "BEH-02",
      "path": "negative",
      "given": "A signed-in operator stated all parts except conditions, ticked no stock statement and ticked the agreement. The stand-in answers MISSING_PART for both.",
      "when": "They ask to record.",
      "then": "The request carries conditions as an empty string and stock_statements as an empty list. MSG-02 names both parts, says the offer was not recorded and to state them as the shop agreed. Nothing is cleared."
    },
    {
      "id": "TCS-029",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-02",
      "path": "negative",
      "given": "A signed-in operator stated nothing and ticked nothing but the agreement. The stand-in answers MISSING_PART for each part.",
      "when": "They ask to record.",
      "then": "Every text and date part is sent as an empty string (never null or absent) and stock_statements as an empty list. MSG-02 names every part returned, the shop and both dates included."
    },
    {
      "id": "TCS-030",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A stated and ticked offer with both stock statements ticked.",
      "when": "The operator asks to record.",
      "then": "Both can be ticked, and stock_statements carries both. The console shows only what mk47app-api answers."
    },
    {
      "id": "TCS-031",
      "covers": [
        "TSK-W2-03"
      ],
      "boundary": "BEH-03",
      "path": "negative",
      "given": "The operator enters an unreal date (31 February) as the end date in the date input. The stand-in answers MISSING_PART for end_date.",
      "when": "They ask to record.",
      "then": "end_date is sent as an empty string and MSG-02 names the end date."
    },
    {
      "id": "TCS-032",
      "covers": [
        "ACT-04",
        "TSK-W2-01",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "mk47app-api answers 422 with MISSING_PART (conditions), UNKNOWN_SHOP, END_BEFORE_START and AGREEMENT_NOT_CONFIRMED.",
      "when": "The offer route answers and the screen reads it.",
      "then": "The route answers 200 { outcome: \"refused\", problems } holding every code, and part where given. MSG-02, MSG-08, MSG-03 and MSG-06 are all shown together; MSG-01 and MSG-05 are not. Parts, tick and identity are kept."
    },
    {
      "id": "TCS-033",
      "covers": [
        "ACT-05",
        "TSK-W2-03"
      ],
      "boundary": "BEH-03",
      "path": "negative",
      "given": "A refused reply with END_BEFORE_START, then one with END_DATE_PAST.",
      "when": "Each reply is shown.",
      "then": "MSG-03 says \"the end date is before the start date\" for the first and \"the end date is already past\" for the second, says the offer was not recorded and to give the dates the shop agreed. The parts stay."
    },
    {
      "id": "TCS-034",
      "covers": [
        "ACT-20",
        "TSK-W2-03"
      ],
      "boundary": "BEH-11",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers UNKNOWN_SHOP.",
      "when": "The reply is shown.",
      "then": "MSG-08 is shown: not recorded because the shop is not known; state a shop the product knows. Nothing is cleared."
    },
    {
      "id": "TCS-035",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-07",
      "path": "negative",
      "given": "A stated offer, not ticked. The stand-in answers AGREEMENT_NOT_CONFIRMED.",
      "when": "The operator asks twice with nothing changed, then ticks and asks.",
      "then": "The first two requests carry shop_agreement_confirmed false, each with an identity used for that sending only. MSG-06 is shown (not recorded; confirm once the shop has given its agreement). The third carries true and an identity different from both."
    },
    {
      "id": "TCS-036",
      "covers": [
        "TSK-W2-01",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "mk47app-api answers 422 with UNKNOWN_SHOP and a code outside the closed list of CTR-01.",
      "when": "The operator asks to record.",
      "then": "MSG-08 is shown; the unknown code shows no message of its own and no raw code or text from mk47app-api. Nothing is shown as recorded."
    },
    {
      "id": "TCS-037",
      "covers": [
        "TSK-W2-01",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "mk47app-api answers 422 with only unknown codes, and in another run with an empty problem list.",
      "when": "The operator asks to record.",
      "then": "The route answers 502 { error } and MSG-05 is shown; parts, tick and identity are kept."
    },
    {
      "id": "TCS-038",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-04",
      "path": "happy",
      "given": "A stated and ticked offer; the stand-in holds its reply.",
      "when": "The operator asks to record and then presses record again, repeatedly and with the keyboard.",
      "then": "MSG-04 (being recorded; wait) is shown, the record button is disabled, the parts stay editable, and the stand-in receives exactly one request."
    },
    {
      "id": "TCS-039",
      "covers": [
        "ACT-06",
        "TSK-W2-02"
      ],
      "boundary": "BEH-04",
      "path": "negative",
      "given": "A stated and ticked offer and no reply.",
      "when": "Time passes to just under 10 seconds, then to 10 seconds.",
      "then": "Just under: MSG-04 still shows. At 10 seconds: MSG-05 replaces MSG-04, the button is enabled, parts, tick and identity are kept, and no further request is sent by itself."
    },
    {
      "id": "TCS-040",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-04",
      "path": "happy",
      "given": "A stated and ticked offer.",
      "when": "A recorded reply arrives just under 10 seconds after the ask.",
      "then": "MSG-01 is shown and the form is cleared; no MSG-05 appears afterwards."
    },
    {
      "id": "TCS-041",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-04",
      "path": "negative",
      "given": "An ask has failed at 10 seconds. The late reply is, one run each: recorded; refused; 401; a 503 with a newer x-server-time.",
      "when": "The late reply arrives.",
      "then": "MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before."
    },
    {
      "id": "TCS-042",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-04",
      "path": "negative",
      "given": "An ask is waiting.",
      "when": "The operator changes a part, and then a recorded reply arrives.",
      "then": "The tick drops at the change. On recorded, MSG-01 is shown and the whole form is cleared, the change included."
    },
    {
      "id": "TCS-043",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-04",
      "path": "negative",
      "given": "An ask is waiting.",
      "when": "The operator changes a part, and then a 503 arrives, and the operator ticks and asks again.",
      "then": "The changed parts stay, the tick was dropped, and the new request carries the changed part, a new identity and a new keep_by."
    },
    {
      "id": "TCS-044",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session; mk47app-api sends no reply.",
      "when": "The offer route is called and time passes beyond 10 seconds.",
      "then": "The route answers 504 { error } no later than 10 seconds and does not call mk47app-api again."
    },
    {
      "id": "TCS-045",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session. mk47app-api answers, one run each: 503; 500; 409; an unreadable body; unreachable.",
      "when": "The offer route is called.",
      "then": "It answers 503 for 503, 502 for 500, 409 and unreadable, and 504 for unreachable, each as { error }; never 422 and never outcome recorded; and sends mk47app-api nothing a second time."
    },
    {
      "id": "TCS-046",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A stated and ticked offer. The route answers, one run each: 502; 503; 504; a body that cannot be read; the console cannot be reached.",
      "when": "The operator asks to record and waits.",
      "then": "MSG-05 (not recorded, try again) is shown, parts, tick and identity are kept, MSG-01 is not shown, and nothing is sent again by itself."
    },
    {
      "id": "TCS-047",
      "covers": [
        "ACT-21",
        "TSK-W2-04"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers 503, then recorded.",
      "when": "The operator asks, then asks again with nothing changed.",
      "then": "MSG-05 shows with parts and tick kept; then MSG-01. Both requests carry the same identity and parts, and the second keep_by is later than the first."
    },
    {
      "id": "TCS-048",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session.",
      "when": "POST /api/mk47app-api/offers is called with a body that is not JSON.",
      "then": "The route answers 400 { error } and mk47app-api receives no call."
    },
    {
      "id": "TCS-049",
      "covers": [
        "ACT-10",
        "TSK-W2-04"
      ],
      "boundary": "BEH-06",
      "path": "happy",
      "given": "The stand-in keeps an offer and its reply is lost.",
      "when": "The operator sees MSG-05 and asks again with nothing changed.",
      "then": "The same identity, a UUID, and the same parts are sent with a new keep_by, and MSG-01 is shown."
    },
    {
      "id": "TCS-050",
      "covers": [
        "ACT-11",
        "TSK-W2-04"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A stated and ticked offer; the stand-in answers the record with 401.",
      "when": "The operator asks to record, signs in again, and then asks with nothing changed.",
      "then": "Login is reached without a page reload and shows MSG-07. After sign-in the offer screen holds the same parts and tick; the stand-in received no request between the 401 and the new ask; the new request has the same identity and parts."
    },
    {
      "id": "TCS-051",
      "covers": [
        "ACT-12",
        "TSK-W2-04"
      ],
      "boundary": "BEH-06",
      "path": "negative",
      "given": "Parts are stated and ticked and one attempt has failed.",
      "when": "The page is reloaded, and in another run closed and opened again; the operator states the same offer, ticks and asks.",
      "then": "The form is empty and unticked after loading, nothing is sent by itself, and the request has a new identity."
    },
    {
      "id": "TCS-052",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-06",
      "path": "happy",
      "given": "An offer has just been recorded.",
      "when": "The operator states the identical offer again, ticks and asks.",
      "then": "The request carries a new identity."
    },
    {
      "id": "TCS-053",
      "covers": [
        "ACT-13",
        "TSK-W2-04"
      ],
      "boundary": "BEH-07",
      "path": "negative",
      "given": "The agreement is ticked.",
      "when": "A part is edited and the operator asks to record.",
      "then": "The tick is gone, false is sent with an identity other than any sent before, and MSG-06 is shown."
    },
    {
      "id": "TCS-054",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-07",
      "path": "negative",
      "given": "A stated and ticked offer whose attempt under identity X failed. One run for each of shop, items, price or discount, conditions, start date, end date and each stock statement.",
      "when": "That part is changed and then set back to its earlier value.",
      "then": "The tick is off in every run. Ticking again and asking sends an identity other than X."
    },
    {
      "id": "TCS-055",
      "covers": [
        "TSK-W2-02"
      ],
      "boundary": "BEH-07",
      "path": "negative",
      "given": "A stated and ticked offer whose attempt under identity X failed.",
      "when": "The operator unticks and ticks with no part changed, and asks.",
      "then": "The request carries an identity other than X."
    },
    {
      "id": "TCS-056",
      "covers": [
        "ACT-15",
        "TSK-W2-02"
      ],
      "boundary": "BEH-07",
      "path": "happy",
      "given": "A stated and ticked offer with identity X.",
      "when": "The attempt ends, one run each, in a 503, no reply, an unreadable reply or a 401.",
      "then": "The tick stays on and the next ask with nothing changed sends identity X."
    },
    {
      "id": "TCS-057",
      "covers": [
        "ACT-14",
        "TSK-W2-04"
      ],
      "boundary": "BEH-07",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers INVALID_REQUEST to the first request and AGREEMENT_NOT_CONFIRMED to an unconfirmed one.",
      "when": "The operator asks, asks again without ticking, then ticks and asks.",
      "then": "First: MSG-05, parts kept, tick dropped, nothing sent by itself. Then MSG-06 under an identity other than the dropped one. Then a new identity is sent, with no part changed."
    },
    {
      "id": "TCS-058",
      "covers": [
        "TSK-W1-02",
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session. mk47app-api answers 422 with INVALID_REQUEST; then 422 with offer problems; then every other failing status including an unreadable 422.",
      "when": "The offer route is called.",
      "then": "It answers 422 { error } for INVALID_REQUEST only; offer problems answer 200 refused and the rest never answer 422."
    },
    {
      "id": "TCS-059",
      "covers": [
        "ACT-19",
        "TSK-W2-04",
        "TSK-W2-03"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "Several offers have been recorded and one attempt has failed, with distinctive text in every part.",
      "when": "Screens, routes, browser storage, URLs, cookies and logs are inspected.",
      "then": "None holds or shows a recorded offer, a history, who did what, an offer part, the confirmation or the attempt identity; no screen offers a list of offers."
    },
    {
      "id": "TCS-060",
      "covers": [
        "ACT-22",
        "TSK-W2-04"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "A failed attempt and then a recorded one.",
      "when": "The URL, cookies readable by scripts and browser storage are read after each.",
      "then": "None holds an offer part, the confirmation, the attempt identity or the token."
    },
    {
      "id": "TCS-061",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "A signed-in session and a recorded offer.",
      "when": "The offer route is called with GET.",
      "then": "No offer, history or name is returned and mk47app-api receives no call."
    },
    {
      "id": "TCS-062",
      "covers": [
        "TSK-W2-03"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "The offer screen, after an offer was recorded.",
      "when": "The fields are examined, and the operator leaves and uses the browser back button.",
      "then": "Every field of the offer form has autocomplete off and no earlier value is offered or restored."
    },
    {
      "id": "TCS-063",
      "covers": [
        "ACT-24",
        "TSK-W2-01"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "The stand-in answers INVALID_REQUEST.",
      "when": "The offer route handles it.",
      "then": "An error is logged, with no offer part, confirmation, attempt identity or token."
    },
    {
      "id": "TCS-064",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03",
        "TSK-W2-01"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "Distinctive values for password, token and every part. One run each of sign-in success and failure, and of every record outcome.",
      "when": "The server log output is read.",
      "then": "No line holds a part, the confirmation, the attempt identity, the password, the token or a user id."
    }
  ],
  "not_covered": [
    {
      "id": "TSK-W1-01",
      "why": "its exit criteria are about the repository's own scripts, settings example and lint scope; none is a behaviour observable at a contract or a BEH, so it is proved by the task's own proof command and by review"
    }
  ],
  "handoff": {
    "stage": "write-tests",
    "outcome": "pass"
  }
}
```

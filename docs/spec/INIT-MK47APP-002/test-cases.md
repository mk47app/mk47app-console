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

The stand-in is the stand-in for mk47app-api built from the CTR-01 examples (SDC-07). Offer O1 is test data: shop "Test Shop" (known to the stand-in), items "Rice 5 kg bag", price or discount "10% off", conditions "One per customer", start date and end date in the future with the end after the start, one stock statement ticked. A message is checked for what the spec's message table says it tells the person. The values and forms sent to mk47app-api are those of the spec's interfaces.

### Sign-in and access (REQ-08, REQ-09)

**TCS-001 — Sign-in succeeds** (happy, CTR-01; TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in answers login with 200, a token and a valid server_time S.
- When: The operator enters the username and password on the login screen and submits.
- Then: The stand-in receives that username and password as entered. POST /api/auth/login answers 200 with body {} and x-server-time equal to S unchanged. The offer screen is shown. No MSG-07.

**TCS-002 — Wrong password, then unreadable sign-in reply** (negative, BEH-08; ACT-16, TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in answers the first login with 401 and the second with a reply that cannot be read.
- When: The operator signs in twice in a browser.
- Then: Each time MSG-07 is shown (this person cannot record an offer; ask the local operator to record it), the login form stays, no session is set and the offer screen is not reached. The route answers 401 and then 502, each with a body of the form { error }.

**TCS-003 — Sign-in reply that is not a success** (negative, CTR-01; TSK-W1-02, TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in answers login, one run each, with: 200 without a token; 200 without server_time; 200 with a server_time that is not valid; 403; 422 with INVALID_REQUEST; 500.
- When: POST /api/auth/login is called and the login screen shows the outcome.
- Then: Each run: the route answers 502 { error } (never 422), sets no session, and the screen shows MSG-07.

**TCS-004 — Sign-in unreachable or too slow** (negative, CTR-01; TSK-W1-03, TSK-W1-04)

- Given: No session. In one run mk47app-api is unreachable; in the other it sends no reply.
- When: POST /api/auth/login is called; time is advanced past 10 seconds in the second run.
- Then: Each run: the route answers 504 { error } no later than 10 seconds, without x-server-time, sets no session, and the screen shows MSG-07.

**TCS-005 — Sign-in body is not JSON** (negative, BEH-08; TSK-W1-03)

- Given: No session.
- When: POST /api/auth/login is called with a body that is not JSON.
- Then: The route answers 400 { error }, the stand-in receives no call and no session is set.

**TCS-006 — Sign-in with empty fields** (negative, CTR-01; TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in refuses a login whose username or password is empty with 401.
- When: The operator submits the login form with both fields empty.
- Then: The operator is not signed in and MSG-07 is shown.

**TCS-007 — No session: the offer route refuses** (negative, BEH-08; ACT-23, TSK-W2-01)

- Given: No session.
- When: POST /api/mk47app-api/offers is called with a complete offer.
- Then: The route answers 401 and the stand-in receives no call.

**TCS-008 — Caller-supplied token is not a sign-in** (negative, BEH-08; TSK-W2-01)

- Given: No session.
- When: POST /api/mk47app-api/offers is called with its own Authorization: Bearer header and a complete offer.
- Then: The route answers 401 and the stand-in receives no call.

**TCS-009 — Refused token cannot trap the operator** (negative, BEH-08; TSK-W2-04)

- Given: A session whose token the stand-in now refuses with 401; the session cookie is still in the browser.
- When: The operator asks to record and is taken to login, and also opens the login address directly.
- Then: The login screen shows its form both times, and a successful sign-in returns the operator to the offer screen.

**TCS-010 — Session cookie attributes** (happy, BEH-08; TSK-W1-02, TSK-W1-03)

- Given: A successful sign-in, once in a production run and once outside production.
- When: The reply headers and the cookies are read.
- Then: The session cookie is HttpOnly and SameSite=Strict, ends with the browser session, and is Secure in the production run. Scripts on the page cannot read it.

**TCS-011 — The offer call carries the session's token** (happy, CTR-01; ACT-18, TSK-W2-01)

- Given: A signed-in session with token T.
- When: The offer route calls mk47app-api, and every reply the offer route gives the screen (recorded, refused, error) is read.
- Then: The request to mk47app-api carries Authorization: Bearer T. T appears in no reply body and no reply header the screen can read. The body sent to mk47app-api holds no name of a person.

**TCS-065 — x-server-time on sign-in replies** (happy, CTR-01; TSK-W1-02, TSK-W1-03)

- Given: No session. The stand-in answers login, one run each, with: 200, 401 and 500 carrying a valid server_time S; 401 with no server_time; 401 with a server_time that is not valid.
- When: POST /api/auth/login is called.
- Then: The first three replies carry x-server-time equal to S unchanged. The last two carry no x-server-time. No refused or failed run sets a session.

**TCS-066 — No session: the offer screen is refused** (negative, BEH-08; ACT-23, TSK-W1-03)

- Given: No session.
- When: The offer screen address is visited.
- Then: The login screen is shown, not the offer form, without MSG-07.

**TCS-067 — The login screen shows its form with a session** (negative, BEH-08; TSK-W1-03, TSK-W1-04)

- Given: A signed-in session; the session cookie is in the browser.
- When: The login address is opened directly.
- Then: The login screen shows its form, and a new sign-in can be made.

**TCS-068 — Sign-in gives the token to nothing the screen can read** (negative, CTR-01; TSK-W1-03, TSK-W1-04)

- Given: No session. The stand-in answers login with token T.
- When: The operator signs in and the reply body, the reply headers, script-readable cookies and browser storage are read.
- Then: T appears in none of them.

**TCS-069 — Load after a reload and after a server restart** (negative, BEH-08; TSK-W1-02, TSK-W1-03, TSK-W1-04)

- Given: A signed-in operator on the offer screen.
- When: The page is reloaded; then the console server is restarted and the page reloaded.
- Then: The first reload shows the offer screen. The second shows the login screen without MSG-07.

**TCS-071 — Sign-in path and body** (happy, CTR-01; ACT-27, TSK-W1-03)

- Given: MK47APP_API_BASE_URL is set, in one run with a path prefix.
- When: POST /api/auth/login is called with a username and password.
- Then: The stand-in receives POST at the base address followed by /api/v1/auth/login, with a JSON body holding username and password as strings.

### Time from mk47app-api and the latest time (REQ-05)

**TCS-012 — x-server-time passed on by the offer route** (happy, CTR-01; TSK-W2-01)

- Given: A signed-in session. The stand-in answers with a valid server_time S, one run each for: recorded; refused; INVALID_REQUEST; 401; 503; 500; 200 without outcome recorded; a refusal with no known problem.
- When: POST /api/mk47app-api/offers is called.
- Then: Every run: the route's reply, error replies included, carries x-server-time equal to S, unchanged, and the session's time pair is rewritten: a later load of the offer screen works its time out from S and the time since it was received.

**TCS-013 — No valid server_time, no header** (negative, CTR-01; ACT-09, TSK-W2-01, TSK-W2-02)

- Given: The screen holds a time S0. The stand-in answers with no server_time, then with one that is not valid, one run each for: recorded; refused; INVALID_REQUEST; 401; 503; 500. In a further run mk47app-api is unreachable.
- When: The route answers and the operator asks again.
- Then: No reply of the offer route carries x-server-time (the console never puts its own clock there). The next keep_by the screen sends is still measured from S0 and its receipt, and a later load of the offer screen still works its time out from the last valid server_time the session received.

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

**TCS-086 — The time on a 401 reply is read before the 401 is handled** (negative, CTR-01; TSK-W1-03, TSK-W2-02)

- Given: The screen holds S1 and a stated and ticked offer. A record ask is answered 401 with x-server-time S2 later than S1.
- When: The 401 is handled and, with no reload and no later reply that carries a time, the open page builds its next request.
- Then: The new keep_by is S2 + time passed since the 401 reply was received + 8 seconds.

**TCS-017 — Time worked out for a load** (negative, BEH-08; ACT-25, TSK-W1-02)

- Given: A session holding a time pair. Three runs: same console server timer run; another timer run; a missing value. A fourth with a malformed value.
- When: A load works out the time.
- Then: Run one: a time never later than server_time plus the time passed, rounded down, unchanged by a wall-clock change. Runs two to four answer that the time cannot be measured.

**TCS-018 — Each load gets its own time** (happy, BEH-08; TSK-W2-04)

- Given: A signed-in session. The offer screen is loaded, 60 seconds pass, and it is loaded again.
- When: The operator asks to record after each load.
- Then: The second keep_by reflects the 60 seconds: it is not a cached value from the first load.

**TCS-019 — A held time is not replaced by a load time** (happy, BEH-08; TSK-W2-02)

- Given: The open page already holds a time received from a reply.
- When: The offer screen is shown again inside the app with a load time that differs, and the operator asks to record.
- Then: keep_by is measured from the held time and its receipt.

**TCS-020 — No held time: nothing is sent** (negative, BEH-08; TSK-W2-02, TSK-W2-04)

- Given: The open page holds no time and none can be measured; the parts are stated and ticked.
- When: The operator asks to record.
- Then: No record request is sent. The login screen is shown without MSG-07. After sign-in without a reload the parts are still there.

**TCS-021 — Reload, then console server restart** (negative, BEH-08; ACT-17, TSK-W2-04)

- Given: A signed-in operator on the offer screen.
- When: The page is reloaded and an offer is recorded; then the console server is restarted and the page reloaded.
- Then: After the first reload the record succeeds with MSG-01 and no new sign-in. After the restart the login screen is shown without MSG-07.

**TCS-022 — Session time pair rewritten on an error reply** (happy, BEH-08; TSK-W2-01, TSK-W2-04)

- Given: A signed-in session. A record ask is answered 503 with a newer server_time S2.
- When: The page is reloaded and the operator states an offer and asks to record.
- Then: keep_by is measured from S2 and the time passed since.

### Recording a complete offer and what is sent (REQ-01)

**TCS-023 — Complete offer recorded** (happy, BEH-01; ACT-01, TSK-W2-04, TSK-W2-03, TSK-W2-01)

- Given: A signed-in operator has stated offer O1 and ticked the agreement. The stand-in answers recorded.
- When: They ask to record.
- Then: MSG-01 is shown (recorded, nothing more needed), every part and the tick are empty, and the stand-in received the parts exactly as typed with shop_agreement_confirmed true. The offer route answers 200 with outcome recorded and an empty problems list.

**TCS-024 — Request carries only the contract fields, unchanged** (happy, CTR-01; TSK-W2-01)

- Given: A signed-in session.
- When: POST /api/mk47app-api/offers is called with attempt_id, keep_by, shop, items, price_or_discount, conditions, start_date, end_date, stock_statements, shop_agreement_confirmed, and two extra fields; texts carry leading and trailing spaces, line breaks, markup characters, non-Latin characters and several thousand characters.
- Then: The stand-in receives exactly the ten named fields with identical values: nothing trimmed, escaped, shortened or added. The extra fields are not sent.

**TCS-025 — Weak input is sent as stated, not judged by the console** (negative, CTR-01; TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: A signed-in operator. Shop and items are only spaces; price is "abc"; end date is before start date; the agreement is ticked.
- When: They ask to record.
- Then: The request is sent with those values unchanged; the console shows no refusal of its own and waits for the reply of mk47app-api.

**TCS-026 — 200 without outcome recorded is a failure** (negative, CTR-01; ACT-02, TSK-W2-01, TSK-W2-03, TSK-W2-02)

- Given: A stated and ticked offer. The stand-in answers 200 with no outcome, and in another run with another outcome value.
- When: The operator asks to record.
- Then: The route answers 502 { error }. MSG-01 is not shown, MSG-05 is shown, and parts, tick and identity are kept.

**TCS-027 — Screen reads the outcome, not the status** (negative, BEH-01; TSK-W2-03, TSK-W2-02)

- Given: A stated and ticked offer.
- When: The screen receives from the offer route a 200 reply without outcome recorded.
- Then: MSG-01 is not shown, nothing is cleared and the attempt counts as failed.

**TCS-072 — Offer path, method and field forms** (happy, CTR-01; ACT-27, TSK-W2-01)

- Given: A signed-in session. MK47APP_API_BASE_URL is set, in one run with a path prefix. An offer with both dates and one stock statement, one run for while_stock_lasts and one for held_until_end_date.
- When: POST /api/mk47app-api/offers is called.
- Then: The stand-in receives POST at the base address followed by /api/v1/offers, with Authorization: Bearer and a JSON body: the stock value unchanged, the dates as YYYY-MM-DD, keep_by as sent, shop_agreement_confirmed as a boolean.

**TCS-073 — The screen writes values in the contract's forms** (happy, BEH-01; ACT-27, TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: A browser whose locale shows dates as day/month/year and whose time zone is not UTC. A stated and ticked offer with both dates entered in the date inputs; one run for each stock statement.
- When: The operator asks to record.
- Then: The request holds start_date and end_date as the YYYY-MM-DD of the days entered, the stock list holds exactly while_stock_lasts for "the offer lasts while stock lasts" and held_until_end_date for "the shop holds the item in stock until the end date", keep_by is an RFC 3339 date-time in UTC, attempt_id is a UUID and shop_agreement_confirmed is a boolean.

**TCS-074 — The browser talks only to the console** (negative, BEH-09; TSK-W2-04)

- Given: A signed-in operator. MK47APP_API_BASE_URL points at the stand-in.
- When: The operator signs in and records an offer while the browser's requests are watched.
- Then: Every request goes to the console's own origin. None goes to the mk47app-api address.

**TCS-075 — A date not in the contract's form is refused as not stated** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session. As CTR-01 has it, the stand-in counts a date string that is not a real date in the form YYYY-MM-DD as not stated: it answers 422 MISSING_PART with that date's part, not INVALID_REQUEST.
- When: POST /api/mk47app-api/offers is called, one run each for start_date and for end_date, with 05/01/2027, 2027-1-5, 2027-01-05T00:00:00Z and 2027-02-31.
- Then: The stand-in receives the value unchanged. The route answers 200 with outcome refused and the problem MISSING_PART with that date's part. No reply has outcome recorded.

**TCS-085 — A date that is not a string** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session. As CTR-01 has it, the stand-in answers 422 INVALID_REQUEST to a date that is not a string.
- When: POST /api/mk47app-api/offers is called, one run each for start_date and for end_date, with the number 20270105 and with null.
- Then: The stand-in receives the value unchanged: the route decides no refusal itself. The route answers 422 { error } and no reply has outcome recorded.

### Refusals (REQ-02, REQ-03, REQ-11, REQ-07)

**TCS-028 — Missing conditions and stock statement** (negative, BEH-02; ACT-03, TSK-W2-03, TSK-W2-04)

- Given: A signed-in operator stated all parts except conditions, ticked no stock statement and ticked the agreement. The stand-in answers MISSING_PART for both.
- When: They ask to record.
- Then: The request carries conditions as an empty string and stock_statements as an empty list. MSG-02 names both parts, says the offer was not recorded and to state them as the shop agreed. Nothing is cleared.

**TCS-029 — Every part missing, shop and dates included** (negative, BEH-02; TSK-W2-02, TSK-W2-03)

- Given: A signed-in operator stated nothing and ticked nothing but the agreement. The stand-in answers MISSING_PART once for each of shop, items, price_or_discount, conditions, start_date, end_date and stock_statements.
- When: They ask to record.
- Then: Every text and date part is sent as an empty string (never null or absent) and stock_statements as an empty list. MSG-02 names all seven parts.

**TCS-030 — Both stock statements ticked** (negative, CTR-01; TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: A stated and ticked offer with both stock statements ticked.
- When: The operator asks to record.
- Then: Both can be ticked, and stock_statements carries both, each once, also after each box has been ticked, unticked and ticked again. The console shows only what mk47app-api answers.

**TCS-031 — A date that does not exist** (negative, BEH-03; TSK-W2-03, TSK-W2-04)

- Given: The operator enters an unreal date (31 February) as the end date in the date input. The stand-in answers MISSING_PART for end_date.
- When: They ask to record.
- Then: end_date is sent as an empty string and MSG-02 names the end date.

**TCS-083 — No year longer than four digits** (negative, BEH-03; ACT-28, TSK-W2-03, TSK-W2-04)

- Given: A signed-in operator on the offer screen in a browser, the other parts stated and ticked. The stand-in answers as CTR-01 does for the date it receives.
- When: The operator types more than four digits into the year of the start date box in one run and of the end date box in another, and asks to record. In a further run they enter 31 December 9999.
- Then: Each date input has max 9999-12-31. No date box ever holds a year of more than four digits, and the date sent is YYYY-MM-DD or an empty string. In the further run the date is accepted by the box and sent as 9999-12-31.

**TCS-032 — Several problems at once** (negative, CTR-01; ACT-04, TSK-W2-01, TSK-W2-03)

- Given: mk47app-api answers 422 with MISSING_PART (conditions), UNKNOWN_SHOP, END_BEFORE_START and AGREEMENT_NOT_CONFIRMED.
- When: The offer route answers and the screen reads it.
- Then: The route answers 200 { outcome: "refused", problems } holding every code, and part where given. MSG-02, MSG-08, MSG-03 and MSG-06 are all shown together; MSG-01 and MSG-05 are not. Parts, tick and identity are kept.

**TCS-033 — Which date rule failed** (negative, BEH-03; ACT-05, TSK-W2-03)

- Given: A refused reply with END_BEFORE_START, then one with END_DATE_PAST, then one with both.
- When: Each reply is shown.
- Then: MSG-03 says "the end date is before the start date" for the first and "the end date is already past" for the second, and says both for the third. Each time it says the offer was not recorded and to give the dates the shop agreed. The parts stay.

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

**TCS-038 — While waiting** (happy, BEH-04; TSK-W2-02, TSK-W2-03, TSK-W2-04)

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

- Given: An ask has failed at 10 seconds. The late reply is, one run each: recorded; refused; 401; a 503 with a newer x-server-time; INVALID_REQUEST.
- When: The late reply arrives.
- Then: MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before. In the INVALID_REQUEST run the next ask with nothing changed is sent, with the same identity.

**TCS-042 — Change while waiting, outcome recorded** (negative, BEH-04; TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: An ask is waiting.
- When: The operator changes a part, and then a recorded reply arrives.
- Then: The tick drops at the change. On recorded, MSG-01 is shown and the whole form is cleared, the change included.

**TCS-043 — Change while waiting, outcome not recorded** (negative, BEH-04; TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: An ask is waiting.
- When: The operator changes a part, and then a 503 arrives, and the operator ticks and asks again.
- Then: The changed parts stay, the tick was dropped, and the new request carries the changed part, a new identity and a new keep_by.

**TCS-044 — Server call limited to 10 seconds** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session; mk47app-api sends no reply.
- When: The offer route is called and time passes beyond 10 seconds.
- Then: The route answers 504 { error } no later than 10 seconds and does not call mk47app-api again.

### Failed attempts (REQ-05)

**TCS-045 — Every failing reply of mk47app-api** (negative, CTR-01; TSK-W2-01)

- Given: A signed-in session. mk47app-api answers, one run each: 503; 401; 500; 409; an unreadable body; unreachable.
- When: The offer route is called.
- Then: It answers 503 for 503, 401 for 401, 502 for 500, 409 and unreadable, and 504 for unreachable, each as { error }; never 422 and never outcome recorded; and sends mk47app-api nothing a second time.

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

- Given: The agreement is ticked. The stand-in answers AGREEMENT_NOT_CONFIRMED to an unconfirmed request.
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
- When: The attempt ends, one run each, in a 503, no reply, an unreadable reply, a 401 or INVALID_REQUEST.
- Then: The tick stays on in every run. After the 503, no reply, unreadable reply and 401 the next ask with nothing changed sends identity X. After INVALID_REQUEST the next ask with nothing changed sends nothing.

### Invalid request (REQ-05, SDC-06)

**TCS-057 — INVALID_REQUEST: the tick stays and nothing refused is sent again** (negative, BEH-05; ACT-14, TSK-W2-04)

- Given: A stated and ticked offer. The stand-in answers INVALID_REQUEST to the first request and recorded to the next.
- When: The operator asks; asks again with nothing changed; unticks, ticks and asks; then edits a part, ticks and asks.
- Then: First: MSG-05 shows, parts and tick are kept, nothing is sent by itself. The second and third asks send the stand-in nothing and show MSG-05. The edit unticks. The last ask is sent with the edited part and a new identity, and MSG-01 is shown.

**TCS-058 — Route status 422 means INVALID_REQUEST only** (negative, CTR-01; TSK-W1-02, TSK-W2-01)

- Given: A signed-in session. mk47app-api answers 422 with INVALID_REQUEST; then 422 with offer problems; then every other failing status including an unreadable 422.
- When: The offer route is called.
- Then: It answers 422 { error } for INVALID_REQUEST only; offer problems answer 200 refused and the rest never answer 422.

**TCS-084 — INVALID_REQUEST with other problems beside it** (negative, CTR-01; TSK-W2-01, TSK-W2-02, TSK-W2-03)

- Given: A stated and ticked offer. The stand-in answers 422 with INVALID_REQUEST together with UNKNOWN_SHOP and MISSING_PART (conditions), in one run with INVALID_REQUEST first and in another last.
- When: The operator asks to record, then asks again with nothing changed.
- Then: The route answers 422 { error }, never 200 refused. MSG-05 is shown and no MSG-02 or MSG-08. Parts and tick are kept. The second ask sends nothing and shows MSG-05.

**TCS-076 — An edit ends the block after INVALID_REQUEST** (happy, BEH-05; ACT-26, TSK-W2-02)

- Given: A sending with identity X was answered INVALID_REQUEST, in one set of runs a ticked one and in another an unticked one. One run for an edit to each of shop, items, price or discount, conditions, start date, end date and each stock statement; in each, one variant sets the part back to its earlier value.
- When: The operator makes the edit, ticks and asks.
- Then: The request is sent in every run and variant, with shop_agreement_confirmed true and an identity other than X.

**TCS-077 — An edit made while the refused sending waited** (happy, BEH-05; ACT-26, TSK-W2-02)

- Given: An offer is waiting for its reply, in one run sent ticked and in another sent unticked.
- When: The operator edits a part (in one run setting it back), INVALID_REQUEST arrives, and the operator ticks and asks.
- Then: MSG-05 shows on the reply; the next ask is sent, under a new identity.

**TCS-078 — After a ticked refusal, asking with the tick off** (negative, BEH-05; ACT-26, TSK-W2-02, TSK-W2-03)

- Given: A ticked offer was answered INVALID_REQUEST. The stand-in answers AGREEMENT_NOT_CONFIRMED to an unconfirmed request.
- When: The operator unticks and asks, then ticks and asks, with no part edited.
- Then: The first ask is sent with shop_agreement_confirmed false and an identity other than the refused one, and MSG-06 is shown. The second sends nothing and shows MSG-05.

**TCS-079 — After an unticked refusal, asking with the tick on** (negative, BEH-05; ACT-26, TSK-W2-02, TSK-W2-03)

- Given: An unticked offer was answered INVALID_REQUEST. The stand-in then answers recorded.
- When: The operator asks again unticked, then ticks and asks; after MSG-01 states the identical offer, ticks and asks.
- Then: The unticked ask sends nothing and shows MSG-05. The ticked ask is sent with true, under an identity other than the refused one, and recorded. The later identical offer is sent: the block ended with the recorded outcome.

**TCS-080 — Refused both ticked and unticked** (negative, BEH-05; ACT-26, TSK-W2-02)

- Given: An unticked sending was answered INVALID_REQUEST, then a ticked sending of the same parts was answered INVALID_REQUEST too.
- When: The operator asks with the tick on, then with the tick off, with no part edited.
- Then: Neither ask sends anything; each shows MSG-05.

**TCS-081 — A blocked ask shows MSG-05 at once** (negative, BEH-05; TSK-W2-02, TSK-W2-03, TSK-W2-04)

- Given: A ticked offer was answered INVALID_REQUEST.
- When: The operator asks again, several times, and time passes beyond 10 seconds.
- Then: Each ask shows MSG-05 at once, never MSG-04; the stand-in receives nothing, nothing is cleared and nothing is sent later by itself.

**TCS-082 — The block survives a new sign-in and ends at a reload** (negative, BEH-05; TSK-W2-04)

- Given: A ticked offer was answered INVALID_REQUEST. The stand-in answers the next request 401.
- When: The operator unticks and asks, signs in again, ticks and asks; then reloads, states the same offer, ticks and asks.
- Then: After sign-in the ticked ask sends nothing and shows MSG-05. After the reload the ask is sent, under a new identity.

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

**TCS-062 — The browser does not remember the fields** (negative, BEH-10; TSK-W2-03, TSK-W2-04)

- Given: The offer screen, after an offer was recorded.
- When: The fields are examined, and the operator leaves and uses the browser back button.
- Then: Every field of the offer form has autocomplete off and no earlier value is offered or restored.

**TCS-063 — INVALID_REQUEST is logged without content** (negative, BEH-10; ACT-24, TSK-W2-01)

- Given: The stand-in answers INVALID_REQUEST.
- When: The offer route handles it.
- Then: An error is logged, with no offer part, confirmation, attempt identity or token.

**TCS-064 — No record outcome logs content or secrets** (negative, BEH-10; TSK-W2-01)

- Given: A signed-in session and distinctive values for the token and every part. One run of every record outcome.
- When: The server log output is read.
- Then: No log line holds a part, the confirmation, the attempt identity, the token or a user id.

**TCS-070 — No sign-in outcome logs secrets** (negative, BEH-10; TSK-W1-02, TSK-W1-03)

- Given: Distinctive values for username, password and token. One run each of sign-in success, 401, unreadable reply and unreachable.
- When: The server log output is read.
- Then: No line holds the password, the token or a user id.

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
| ACT-23 | TCS-007, TCS-066 |
| ACT-24 | TCS-063 |
| ACT-25 | TCS-017 |
| ACT-26 | TCS-076, TCS-077, TCS-078, TCS-079, TCS-080 |
| ACT-27 | TCS-071, TCS-072, TCS-073 |
| ACT-28 | TCS-083 |
| TSK-W1-01 | not covered (see manifest) |
| TSK-W1-02 | TCS-003, TCS-010, TCS-017, TCS-058, TCS-065, TCS-069, TCS-070 |
| TSK-W1-03 | TCS-001, TCS-002, TCS-003, TCS-004, TCS-005, TCS-006, TCS-010, TCS-065, TCS-066, TCS-067, TCS-068, TCS-069, TCS-070, TCS-071, TCS-086 |
| TSK-W1-04 | TCS-001, TCS-002, TCS-003, TCS-004, TCS-006, TCS-067, TCS-068, TCS-069 |
| TSK-W2-01 | TCS-007, TCS-008, TCS-011, TCS-012, TCS-013, TCS-022, TCS-023, TCS-024, TCS-026, TCS-032, TCS-036, TCS-037, TCS-044, TCS-045, TCS-048, TCS-058, TCS-061, TCS-063, TCS-064, TCS-072, TCS-075, TCS-084, TCS-085 |
| TSK-W2-02 | TCS-013, TCS-014, TCS-015, TCS-016, TCS-019, TCS-020, TCS-025, TCS-026, TCS-027, TCS-029, TCS-030, TCS-035, TCS-038, TCS-039, TCS-040, TCS-041, TCS-042, TCS-043, TCS-046, TCS-052, TCS-054, TCS-055, TCS-056, TCS-073, TCS-076, TCS-077, TCS-078, TCS-079, TCS-080, TCS-081, TCS-084, TCS-086 |
| TSK-W2-03 | TCS-023, TCS-025, TCS-026, TCS-027, TCS-028, TCS-029, TCS-030, TCS-031, TCS-032, TCS-033, TCS-034, TCS-035, TCS-036, TCS-037, TCS-038, TCS-042, TCS-043, TCS-046, TCS-054, TCS-059, TCS-062, TCS-073, TCS-078, TCS-079, TCS-081, TCS-083, TCS-084 |
| TSK-W2-04 | TCS-009, TCS-018, TCS-020, TCS-021, TCS-022, TCS-023, TCS-025, TCS-028, TCS-030, TCS-031, TCS-038, TCS-042, TCS-043, TCS-047, TCS-049, TCS-050, TCS-051, TCS-053, TCS-057, TCS-059, TCS-060, TCS-062, TCS-073, TCS-074, TCS-081, TCS-082, TCS-083 |

## manifest

```json
{
  "spec": "docs/spec/INIT-MK47APP-002/spec.md",
  "round": 3,
  "read": [
    ".claude/skills/write-tests/SKILL.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/sources.md",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/review.md",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/spec/INIT-MK47APP-002/decisions.md",
    "docs/grounding/INIT-MK47APP-002/report.md",
    "docs/grounding/INIT-MK47APP-002/solution.md",
    "docs/grounding/INIT-MK47APP-002/questions.md"
  ],
  "sources": [
    {
      "artifact": "spec",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/spec.md",
      "commit": "1bead7e664ab434d3651cd545c05ec7f20ddbfe2",
      "status": "unsigned"
    },
    {
      "artifact": "work-manifest",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "commit": "1bead7e664ab434d3651cd545c05ec7f20ddbfe2",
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
      "effect": "the cases follow round 3 of the spec and change with it"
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
      "effect": "message wording, and anything the spec leaves out of the contract, is not checked here"
    },
    {
      "source": "author",
      "what": "parts of some task exit criteria are not observable at a boundary and have no case: the documents of TSK-W1-04 and TSK-W2-04, the header and content slots of TSK-W2-03, and the scripts of TSK-W1-01",
      "effect": "these are left to the task's own proof and to review"
    },
    {
      "source": "author",
      "what": "this run had the bot team's rules file, CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, and the coordinator's task message in context, with the user's words to the coordinator; they are outside the read scope and are not in the read list",
      "effect": "the content of the cases rests on the spec, the work-manifest and the review findings"
    },
    {
      "source": "author",
      "what": "this run started from the uncommitted round 3 draft of test-cases.md left by an earlier writer whose run cannot stand; it is in the read list and its cases were checked against the inputs and corrected",
      "effect": "case ids and titles come from the earlier paper"
    }
  ],
  "cases": [
    {
      "id": "TCS-001",
      "covers": [
        "TSK-W1-03",
        "TSK-W1-04"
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
        "TSK-W1-02",
        "TSK-W1-03",
        "TSK-W1-04"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "No session. The stand-in answers login, one run each, with: 200 without a token; 200 without server_time; 200 with a server_time that is not valid; 403; 422 with INVALID_REQUEST; 500.",
      "when": "POST /api/auth/login is called and the login screen shows the outcome.",
      "then": "Each run: the route answers 502 { error } (never 422), sets no session, and the screen shows MSG-07."
    },
    {
      "id": "TCS-004",
      "covers": [
        "TSK-W1-03",
        "TSK-W1-04"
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
        "TSK-W1-03",
        "TSK-W1-04"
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
        "TSK-W2-01"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session.",
      "when": "POST /api/mk47app-api/offers is called with a complete offer.",
      "then": "The route answers 401 and the stand-in receives no call."
    },
    {
      "id": "TCS-008",
      "covers": [
        "TSK-W2-01"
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
        "TSK-W2-04"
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
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A signed-in session with token T.",
      "when": "The offer route calls mk47app-api, and every reply the offer route gives the screen (recorded, refused, error) is read.",
      "then": "The request to mk47app-api carries Authorization: Bearer T. T appears in no reply body and no reply header the screen can read. The body sent to mk47app-api holds no name of a person."
    },
    {
      "id": "TCS-012",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A signed-in session. The stand-in answers with a valid server_time S, one run each for: recorded; refused; INVALID_REQUEST; 401; 503; 500; 200 without outcome recorded; a refusal with no known problem.",
      "when": "POST /api/mk47app-api/offers is called.",
      "then": "Every run: the route's reply, error replies included, carries x-server-time equal to S, unchanged, and the session's time pair is rewritten: a later load of the offer screen works its time out from S and the time since it was received."
    },
    {
      "id": "TCS-013",
      "covers": [
        "ACT-09",
        "TSK-W2-01",
        "TSK-W2-02"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "The screen holds a time S0. The stand-in answers with no server_time, then with one that is not valid, one run each for: recorded; refused; INVALID_REQUEST; 401; 503; 500. In a further run mk47app-api is unreachable.",
      "when": "The route answers and the operator asks again.",
      "then": "No reply of the offer route carries x-server-time (the console never puts its own clock there). The next keep_by the screen sends is still measured from S0 and its receipt, and a later load of the offer screen still works its time out from the last valid server_time the session received."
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
        "TSK-W2-04"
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
        "TSK-W2-02",
        "TSK-W2-04"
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
        "TSK-W2-01",
        "TSK-W2-04"
      ],
      "boundary": "BEH-08",
      "path": "happy",
      "given": "A signed-in session. A record ask is answered 503 with a newer server_time S2.",
      "when": "The page is reloaded and the operator states an offer and asks to record.",
      "then": "keep_by is measured from S2 and the time passed since."
    },
    {
      "id": "TCS-023",
      "covers": [
        "ACT-01",
        "TSK-W2-04",
        "TSK-W2-03",
        "TSK-W2-01"
      ],
      "boundary": "BEH-01",
      "path": "happy",
      "given": "A signed-in operator has stated offer O1 and ticked the agreement. The stand-in answers recorded.",
      "when": "They ask to record.",
      "then": "MSG-01 is shown (recorded, nothing more needed), every part and the tick are empty, and the stand-in received the parts exactly as typed with shop_agreement_confirmed true. The offer route answers 200 with outcome recorded and an empty problems list."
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
        "TSK-W2-03",
        "TSK-W2-04"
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
        "TSK-W2-03",
        "TSK-W2-02"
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
        "TSK-W2-03",
        "TSK-W2-02"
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
      "given": "A signed-in operator stated nothing and ticked nothing but the agreement. The stand-in answers MISSING_PART once for each of shop, items, price_or_discount, conditions, start_date, end_date and stock_statements.",
      "when": "They ask to record.",
      "then": "Every text and date part is sent as an empty string (never null or absent) and stock_statements as an empty list. MSG-02 names all seven parts."
    },
    {
      "id": "TCS-030",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A stated and ticked offer with both stock statements ticked.",
      "when": "The operator asks to record.",
      "then": "Both can be ticked, and stock_statements carries both, each once, also after each box has been ticked, unticked and ticked again. The console shows only what mk47app-api answers."
    },
    {
      "id": "TCS-031",
      "covers": [
        "TSK-W2-03",
        "TSK-W2-04"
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
      "given": "A refused reply with END_BEFORE_START, then one with END_DATE_PAST, then one with both.",
      "when": "Each reply is shown.",
      "then": "MSG-03 says \"the end date is before the start date\" for the first and \"the end date is already past\" for the second, and says both for the third. Each time it says the offer was not recorded and to give the dates the shop agreed. The parts stay."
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
        "TSK-W2-03",
        "TSK-W2-04"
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
      "given": "An ask has failed at 10 seconds. The late reply is, one run each: recorded; refused; 401; a 503 with a newer x-server-time; INVALID_REQUEST.",
      "when": "The late reply arrives.",
      "then": "MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before. In the INVALID_REQUEST run the next ask with nothing changed is sent, with the same identity."
    },
    {
      "id": "TCS-042",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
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
        "TSK-W2-03",
        "TSK-W2-04"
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
      "given": "A signed-in session. mk47app-api answers, one run each: 503; 401; 500; 409; an unreadable body; unreachable.",
      "when": "The offer route is called.",
      "then": "It answers 503 for 503, 401 for 401, 502 for 500, 409 and unreadable, and 504 for unreachable, each as { error }; never 422 and never outcome recorded; and sends mk47app-api nothing a second time."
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
      "given": "The agreement is ticked. The stand-in answers AGREEMENT_NOT_CONFIRMED to an unconfirmed request.",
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
      "when": "The attempt ends, one run each, in a 503, no reply, an unreadable reply, a 401 or INVALID_REQUEST.",
      "then": "The tick stays on in every run. After the 503, no reply, unreadable reply and 401 the next ask with nothing changed sends identity X. After INVALID_REQUEST the next ask with nothing changed sends nothing."
    },
    {
      "id": "TCS-057",
      "covers": [
        "ACT-14",
        "TSK-W2-04"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers INVALID_REQUEST to the first request and recorded to the next.",
      "when": "The operator asks; asks again with nothing changed; unticks, ticks and asks; then edits a part, ticks and asks.",
      "then": "First: MSG-05 shows, parts and tick are kept, nothing is sent by itself. The second and third asks send the stand-in nothing and show MSG-05. The edit unticks. The last ask is sent with the edited part and a new identity, and MSG-01 is shown."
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
        "TSK-W2-03",
        "TSK-W2-04"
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
        "TSK-W2-01"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "A signed-in session and distinctive values for the token and every part. One run of every record outcome.",
      "when": "The server log output is read.",
      "then": "No log line holds a part, the confirmation, the attempt identity, the token or a user id."
    },
    {
      "id": "TCS-065",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "No session. The stand-in answers login, one run each, with: 200, 401 and 500 carrying a valid server_time S; 401 with no server_time; 401 with a server_time that is not valid.",
      "when": "POST /api/auth/login is called.",
      "then": "The first three replies carry x-server-time equal to S unchanged. The last two carry no x-server-time. No refused or failed run sets a session."
    },
    {
      "id": "TCS-066",
      "covers": [
        "ACT-23",
        "TSK-W1-03"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "No session.",
      "when": "The offer screen address is visited.",
      "then": "The login screen is shown, not the offer form, without MSG-07."
    },
    {
      "id": "TCS-067",
      "covers": [
        "TSK-W1-03",
        "TSK-W1-04"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A signed-in session; the session cookie is in the browser.",
      "when": "The login address is opened directly.",
      "then": "The login screen shows its form, and a new sign-in can be made."
    },
    {
      "id": "TCS-068",
      "covers": [
        "TSK-W1-03",
        "TSK-W1-04"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "No session. The stand-in answers login with token T.",
      "when": "The operator signs in and the reply body, the reply headers, script-readable cookies and browser storage are read.",
      "then": "T appears in none of them."
    },
    {
      "id": "TCS-069",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03",
        "TSK-W1-04"
      ],
      "boundary": "BEH-08",
      "path": "negative",
      "given": "A signed-in operator on the offer screen.",
      "when": "The page is reloaded; then the console server is restarted and the page reloaded.",
      "then": "The first reload shows the offer screen. The second shows the login screen without MSG-07."
    },
    {
      "id": "TCS-070",
      "covers": [
        "TSK-W1-02",
        "TSK-W1-03"
      ],
      "boundary": "BEH-10",
      "path": "negative",
      "given": "Distinctive values for username, password and token. One run each of sign-in success, 401, unreadable reply and unreachable.",
      "when": "The server log output is read.",
      "then": "No line holds the password, the token or a user id."
    },
    {
      "id": "TCS-071",
      "covers": [
        "ACT-27",
        "TSK-W1-03"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "MK47APP_API_BASE_URL is set, in one run with a path prefix.",
      "when": "POST /api/auth/login is called with a username and password.",
      "then": "The stand-in receives POST at the base address followed by /api/v1/auth/login, with a JSON body holding username and password as strings."
    },
    {
      "id": "TCS-072",
      "covers": [
        "ACT-27",
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "happy",
      "given": "A signed-in session. MK47APP_API_BASE_URL is set, in one run with a path prefix. An offer with both dates and one stock statement, one run for while_stock_lasts and one for held_until_end_date.",
      "when": "POST /api/mk47app-api/offers is called.",
      "then": "The stand-in receives POST at the base address followed by /api/v1/offers, with Authorization: Bearer and a JSON body: the stock value unchanged, the dates as YYYY-MM-DD, keep_by as sent, shop_agreement_confirmed as a boolean."
    },
    {
      "id": "TCS-073",
      "covers": [
        "ACT-27",
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "boundary": "BEH-01",
      "path": "happy",
      "given": "A browser whose locale shows dates as day/month/year and whose time zone is not UTC. A stated and ticked offer with both dates entered in the date inputs; one run for each stock statement.",
      "when": "The operator asks to record.",
      "then": "The request holds start_date and end_date as the YYYY-MM-DD of the days entered, the stock list holds exactly while_stock_lasts for \"the offer lasts while stock lasts\" and held_until_end_date for \"the shop holds the item in stock until the end date\", keep_by is an RFC 3339 date-time in UTC, attempt_id is a UUID and shop_agreement_confirmed is a boolean."
    },
    {
      "id": "TCS-074",
      "covers": [
        "TSK-W2-04"
      ],
      "boundary": "BEH-09",
      "path": "negative",
      "given": "A signed-in operator. MK47APP_API_BASE_URL points at the stand-in.",
      "when": "The operator signs in and records an offer while the browser's requests are watched.",
      "then": "Every request goes to the console's own origin. None goes to the mk47app-api address."
    },
    {
      "id": "TCS-075",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session. As CTR-01 has it, the stand-in counts a date string that is not a real date in the form YYYY-MM-DD as not stated: it answers 422 MISSING_PART with that date's part, not INVALID_REQUEST.",
      "when": "POST /api/mk47app-api/offers is called, one run each for start_date and for end_date, with 05/01/2027, 2027-1-5, 2027-01-05T00:00:00Z and 2027-02-31.",
      "then": "The stand-in receives the value unchanged. The route answers 200 with outcome refused and the problem MISSING_PART with that date's part. No reply has outcome recorded."
    },
    {
      "id": "TCS-076",
      "covers": [
        "ACT-26",
        "TSK-W2-02"
      ],
      "boundary": "BEH-05",
      "path": "happy",
      "given": "A sending with identity X was answered INVALID_REQUEST, in one set of runs a ticked one and in another an unticked one. One run for an edit to each of shop, items, price or discount, conditions, start date, end date and each stock statement; in each, one variant sets the part back to its earlier value.",
      "when": "The operator makes the edit, ticks and asks.",
      "then": "The request is sent in every run and variant, with shop_agreement_confirmed true and an identity other than X."
    },
    {
      "id": "TCS-077",
      "covers": [
        "ACT-26",
        "TSK-W2-02"
      ],
      "boundary": "BEH-05",
      "path": "happy",
      "given": "An offer is waiting for its reply, in one run sent ticked and in another sent unticked.",
      "when": "The operator edits a part (in one run setting it back), INVALID_REQUEST arrives, and the operator ticks and asks.",
      "then": "MSG-05 shows on the reply; the next ask is sent, under a new identity."
    },
    {
      "id": "TCS-078",
      "covers": [
        "ACT-26",
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A ticked offer was answered INVALID_REQUEST. The stand-in answers AGREEMENT_NOT_CONFIRMED to an unconfirmed request.",
      "when": "The operator unticks and asks, then ticks and asks, with no part edited.",
      "then": "The first ask is sent with shop_agreement_confirmed false and an identity other than the refused one, and MSG-06 is shown. The second sends nothing and shows MSG-05."
    },
    {
      "id": "TCS-079",
      "covers": [
        "ACT-26",
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "An unticked offer was answered INVALID_REQUEST. The stand-in then answers recorded.",
      "when": "The operator asks again unticked, then ticks and asks; after MSG-01 states the identical offer, ticks and asks.",
      "then": "The unticked ask sends nothing and shows MSG-05. The ticked ask is sent with true, under an identity other than the refused one, and recorded. The later identical offer is sent: the block ended with the recorded outcome."
    },
    {
      "id": "TCS-080",
      "covers": [
        "ACT-26",
        "TSK-W2-02"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "An unticked sending was answered INVALID_REQUEST, then a ticked sending of the same parts was answered INVALID_REQUEST too.",
      "when": "The operator asks with the tick on, then with the tick off, with no part edited.",
      "then": "Neither ask sends anything; each shows MSG-05."
    },
    {
      "id": "TCS-081",
      "covers": [
        "TSK-W2-02",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A ticked offer was answered INVALID_REQUEST.",
      "when": "The operator asks again, several times, and time passes beyond 10 seconds.",
      "then": "Each ask shows MSG-05 at once, never MSG-04; the stand-in receives nothing, nothing is cleared and nothing is sent later by itself."
    },
    {
      "id": "TCS-082",
      "covers": [
        "TSK-W2-04"
      ],
      "boundary": "BEH-05",
      "path": "negative",
      "given": "A ticked offer was answered INVALID_REQUEST. The stand-in answers the next request 401.",
      "when": "The operator unticks and asks, signs in again, ticks and asks; then reloads, states the same offer, ticks and asks.",
      "then": "After sign-in the ticked ask sends nothing and shows MSG-05. After the reload the ask is sent, under a new identity."
    },
    {
      "id": "TCS-083",
      "covers": [
        "ACT-28",
        "TSK-W2-03",
        "TSK-W2-04"
      ],
      "boundary": "BEH-03",
      "path": "negative",
      "given": "A signed-in operator on the offer screen in a browser, the other parts stated and ticked. The stand-in answers as CTR-01 does for the date it receives.",
      "when": "The operator types more than four digits into the year of the start date box in one run and of the end date box in another, and asks to record. In a further run they enter 31 December 9999.",
      "then": "Each date input has max 9999-12-31. No date box ever holds a year of more than four digits, and the date sent is YYYY-MM-DD or an empty string. In the further run the date is accepted by the box and sent as 9999-12-31."
    },
    {
      "id": "TCS-084",
      "covers": [
        "TSK-W2-01",
        "TSK-W2-02",
        "TSK-W2-03"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A stated and ticked offer. The stand-in answers 422 with INVALID_REQUEST together with UNKNOWN_SHOP and MISSING_PART (conditions), in one run with INVALID_REQUEST first and in another last.",
      "when": "The operator asks to record, then asks again with nothing changed.",
      "then": "The route answers 422 { error }, never 200 refused. MSG-05 is shown and no MSG-02 or MSG-08. Parts and tick are kept. The second ask sends nothing and shows MSG-05."
    },
    {
      "id": "TCS-085",
      "covers": [
        "TSK-W2-01"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "A signed-in session. As CTR-01 has it, the stand-in answers 422 INVALID_REQUEST to a date that is not a string.",
      "when": "POST /api/mk47app-api/offers is called, one run each for start_date and for end_date, with the number 20270105 and with null.",
      "then": "The stand-in receives the value unchanged: the route decides no refusal itself. The route answers 422 { error } and no reply has outcome recorded."
    },
    {
      "id": "TCS-086",
      "covers": [
        "TSK-W1-03",
        "TSK-W2-02"
      ],
      "boundary": "CTR-01",
      "path": "negative",
      "given": "The screen holds S1 and a stated and ticked offer. A record ask is answered 401 with x-server-time S2 later than S1.",
      "when": "The 401 is handled and, with no reload and no later reply that carries a time, the open page builds its next request.",
      "then": "The new keep_by is S2 + time passed since the 401 reply was received + 8 seconds."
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

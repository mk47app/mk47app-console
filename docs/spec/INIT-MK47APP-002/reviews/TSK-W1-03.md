---
contract-version: "3"
skill: review-change
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: code-reviewer
lane: build
act: review
actor: claude-code
actor-type: agent
on-behalf-of: codemk47
model: claude-opus-5-6
---

# Change review: mk47app/mk47app-console, TSK-W1-03

Head reviewed: `7243d3bdebd8a58987a6807067c225a33c28a968`. Outcome: **findings** (one blocking, three advisory). This is a comment, not an approval.

## Findings

- TCS-002 blocking: No test shows MSG-07 on the login screen after a sign-in that does not succeed, which TCS-002, TCS-003, TCS-004 and TCS-006 ask for and which is this task's first exit criterion with a unit proof. The tests stop at submitSignIn returning false (tests/unit/login-route.test.ts:85-89). With setRefused(!signedIn) at components/auth/login-form.tsx:59 inverted, so that MSG-07 shows only after a success, all 149 unit tests still pass. The code itself reads as right. Fix: put the step from the sign-in result to the refused state where a unit test can run it, and test that it gives MSG-07 for 401, 502, 504, 400 and empty fields and none for 200; the browser wiring can stay with TSK-W1-04.
- REQ-08 advisory: app/api/auth/login/route.ts:57-58 does not rewrite the time pair of an existing session when a refused sign-in carries a valid server_time; the spec's data section says it is rewritten on every reply with one, errors included. No covering case asks for it, the old pair still measures correctly in the same timer run, and rewriting after a restart would sit badly with 'a restart forces a new sign-in'. Fix: call updateSessionTime there, or record the departure as a deviation once the spec's owner has said which is meant.
- REQ-08 advisory: app/api/auth/login/route.ts:33 accepts a JSON body under any Content-Type. On the built app a text/plain request with a foreign Origin was answered 200 and set the session cookie, so another site's form could sign an operator in to an account that site knows, and offers would then be kept under the wrong name (REQ-09). Fix: answer 400 unless the Content-Type is application/json, with a test.
- TCS-069 advisory: HoldLoadTime's effect (components/offer/offer-session-provider.tsx:82) is not run by any test: with it removed, all 149 unit tests still pass. The record says so. Nothing uses the held time before TSK-W2-02. Fix: make sure a browser check in TSK-W1-04 or wave 2 fails when the loaded time is not held.

## Checked at this head, in a separate clone

- The task's unit proof: 61 passed. All unit tests: 149 passed. Lint, typecheck, format check and build pass.
- Built app against a throwaway stand-in, by HTTP and not in a browser: no session goes to `/login`; 401 and 200 carry `x-server-time`; the cookie is HttpOnly, SameSite=Strict and Secure; the token is not in the login reply body or the offer page; the login form shows with a session; after a server restart the offer page goes to `/login`.
- The files changed are the task's declared files plus its record. No dependency was added. No secret or personal data was found in the diff. No test is skipped.
- TCS-086: reading and holding the 401 reply's time is tested; its last step, the next `keep_by`, belongs to TSK-W2-02.

## manifest

```json
{
  "item": "INIT-MK47APP-002",
  "task": "TSK-W1-03",
  "sources": [
    {
      "artifact": "task-record",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-03.md",
      "commit": "7243d3bdebd8a58987a6807067c225a33c28a968",
      "status": "unsigned"
    }
  ],
  "callouts": [
    {
      "source": "task-record",
      "what": "the task record is on the task branch, not yet on the integration branch",
      "effect": "this review holds for the record at the head named here only"
    }
  ],
  "head": "7243d3bdebd8a58987a6807067c225a33c28a968",
  "outcome": "findings",
  "findings": [
    {
      "ref": "TCS-002",
      "severity": "blocking",
      "finding": "No test shows MSG-07 on the login screen after a sign-in that does not succeed, which TCS-002, TCS-003, TCS-004 and TCS-006 ask for and which is this task's first exit criterion with a unit proof. The tests stop at submitSignIn returning false (tests/unit/login-route.test.ts:85-89). With setRefused(!signedIn) at components/auth/login-form.tsx:59 inverted, so that MSG-07 shows only after a success, all 149 unit tests still pass. The code itself reads as right. Fix: put the step from the sign-in result to the refused state where a unit test can run it, and test that it gives MSG-07 for 401, 502, 504, 400 and empty fields and none for 200; the browser wiring can stay with TSK-W1-04."
    },
    {
      "ref": "REQ-08",
      "severity": "advisory",
      "finding": "app/api/auth/login/route.ts:57-58 does not rewrite the time pair of an existing session when a refused sign-in carries a valid server_time; the spec's data section says it is rewritten on every reply with one, errors included. No covering case asks for it, the old pair still measures correctly in the same timer run, and rewriting after a restart would sit badly with 'a restart forces a new sign-in'. Fix: call updateSessionTime there, or record the departure as a deviation once the spec's owner has said which is meant."
    },
    {
      "ref": "REQ-08",
      "severity": "advisory",
      "finding": "app/api/auth/login/route.ts:33 accepts a JSON body under any Content-Type. On the built app a text/plain request with a foreign Origin was answered 200 and set the session cookie, so another site's form could sign an operator in to an account that site knows, and offers would then be kept under the wrong name (REQ-09). Fix: answer 400 unless the Content-Type is application/json, with a test."
    },
    {
      "ref": "TCS-069",
      "severity": "advisory",
      "finding": "HoldLoadTime's effect (components/offer/offer-session-provider.tsx:82) is not run by any test: with it removed, all 149 unit tests still pass. The record says so. Nothing uses the held time before TSK-W2-02. Fix: make sure a browser check in TSK-W1-04 or wave 2 fails when the loaded time is not held."
    }
  ],
  "handoff": {
    "stage": "review-change",
    "outcome": "findings"
  }
}
```

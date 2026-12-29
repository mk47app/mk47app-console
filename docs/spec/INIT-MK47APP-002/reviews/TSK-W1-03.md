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

Head reviewed: `59998d06a2ad1ef1692508c099c1c5ab29745de9`. Outcome: **pass** (no blocking finding, two advisory). This is a comment, not an approval.

## Findings

- REQ-08 advisory: app/api/auth/login/route.ts:27-32 leaves a session of an earlier timer run as it is when a refused sign-in carries a valid server_time. The spec's data section says the pair is rewritten on every reply with a valid server_time, errors included, and also that a console server restart forces a new sign-in. The record names this as open and unanswered. The effect is small: the person has to sign in, as the second sentence asks. Fix: the spec's owner says which sentence holds; if it is the first, renew the pair here too, and if the second, no code change is needed.
- TCS-002 advisory: No unit test covers the one line that joins the form to submitSignIn (components/auth/login-form.tsx:71): with setRefused replaced there by a function that does nothing, all 162 unit tests still pass. The record says the submit handler is not run by unit tests, and it works in a browser at this head. Fix: none in this task; TSK-W1-04's browser check of TCS-002 must fail when MSG-07 does not appear after a submit.

## Earlier findings, judged again at this head

- TCS-002 (was blocking): fixed. The step that shows MSG-07 is now in `submitSignIn` and tested for 401, 502, 504, 400, an unreachable route and empty fields, and not shown for 200. Inverting it makes 15 tests fail.
- REQ-08, body type: fixed. Only `application/json` is read; a `text/plain` sign-in with a foreign Origin was answered 400 with no cookie on the built app.
- REQ-08, time pair: fixed for a session of the current timer run. The rest is the first finding above.
- TCS-069: fixed. Removing the effect in `HoldLoadTime` now makes a test fail.

## Checked at this head, in a separate clone

- The task's unit proof: 74 passed. All unit tests: 162 passed. Lint, typecheck, format check and build pass.
- 14 deliberate breaks of the code, one at a time: 13 made at least one test fail; the other is the second finding above. The record's count of 22 tests failing before the fix was reproduced by running the new tests on the code at `7243d3b`.
- Built app by HTTP, against a throwaway stand-in: no session goes to `/login`; the address prefix is kept; 401 and 200 carry `x-server-time` and an unreadable reply does not; the cookie is HttpOnly, SameSite=Strict and Secure; the token is not in the sign-in reply body, the offer page or the log; the login form shows with a session; after a server restart the offer page goes to `/login`.
- Built app in a headless browser: MSG-07 shows after empty fields, a wrong password and an unreadable reply, and the form stays; a good sign-in reaches `/offers/new` without a reload and without MSG-07; a reload stays there; scripts see no cookie.
- Not run in a browser: the move to login after a 401 on a record, which has no caller until wave 2 and is covered here by unit tests.
- The files changed are the task's declared files plus its record and review. No dependency was added. No secret or personal data was found in the diff. No test is skipped or weakened.
- TCS-086: its last step, the next `keep_by`, belongs to TSK-W2-02.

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
      "commit": "59998d06a2ad1ef1692508c099c1c5ab29745de9",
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
  "head": "59998d06a2ad1ef1692508c099c1c5ab29745de9",
  "outcome": "pass",
  "findings": [
    {
      "ref": "REQ-08",
      "severity": "advisory",
      "finding": "app/api/auth/login/route.ts:27-32 leaves a session of an earlier timer run as it is when a refused sign-in carries a valid server_time. The spec's data section says the pair is rewritten on every reply with a valid server_time, errors included, and also that a console server restart forces a new sign-in. The record names this as open and unanswered. The effect is small: the person has to sign in, as the second sentence asks. Fix: the spec's owner says which sentence holds; if it is the first, renew the pair here too, and if the second, no code change is needed."
    },
    {
      "ref": "TCS-002",
      "severity": "advisory",
      "finding": "No unit test covers the one line that joins the form to submitSignIn (components/auth/login-form.tsx:71): with setRefused replaced there by a function that does nothing, all 162 unit tests still pass. The record says the submit handler is not run by unit tests, and it works in a browser at this head. Fix: none in this task; TSK-W1-04's browser check of TCS-002 must fail when MSG-07 does not appear after a submit."
    }
  ],
  "handoff": {
    "stage": "review-change",
    "outcome": "pass"
  }
}
```

---
contract-version: 3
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
contributors: [kmanoj845]
---

# INIT-MK47APP-002 TSK-W1-02: change review

Reviewed at head `8ce95e09083d7b351dee0a34e94b106dfa01b375` against `feature/INIT-MK47APP-002`. One blocking finding. This is a review, not an approval.

## Findings

- `TCS-003` blocking: tests/unit/bff.test.ts:43-45 is named 'TCS-003: a sign-in reply of 422 is answered 502' but calls mapUpstreamStatus(422) without a problem code. The case's reply is a 422 with INVALID_REQUEST, and with that code the function answers 422, not 502. The record's cases table nevertheless says this task covers '502, never 422' for TCS-003, while its built section says mapUpstreamStatus is the offer route's mapping and not the sign-in's. So the test does not assert the case's then for that reply, and the record claims it does. Fix: either remove this test and correct the TCS-003 row to say that the route status is tested by TSK-W1-03, or add the sign-in mapping to lib/bff.ts and test it with INVALID_REQUEST (and 503) answered 502.
- `TCS-017` advisory: no test fails when upstreamFetch reads the timer before the call instead of after the reply. The time worked out for a load would then be later than server_time plus the time passed, which the task's exit criteria forbid. tests/unit/upstream-fetch.test.ts:100-105 returns the same reading every time, so it cannot tell. The code itself reads the timer at the right point (lib/upstream-fetch.ts:60). Fix: let the mocked fetch move the mocked timer forward and expect the later reading.

## Checked

- **Proof run by this review.** `npm run test:unit -- session bff upstream-fetch` passed (3 files, 79 tests), as did all 84 unit tests, lint, typecheck, format check and build. No test is skipped.
- **Deliberate faults, in a scratch copy.** The tests failed, as they should, for: `Secure` off in production, the timer run ignored, rounding up, the wall clock used, 422 for any 422, an error message logged, the upstream address logged, and a session set without a valid `server_time`. They did not fail for the timer read before the call (second finding).
- **Cases.** TCS-010, TCS-017, TCS-058, TCS-065, TCS-069 and TCS-070 have tests that assert the case at the boundary of these server pieces. The routes and screens are left to later tasks.
- **Files.** The diff holds the 12 files the plan and the record name, plus the record. No case is recorded as `failed-first: false`.
- **Security.** The session cookie is HttpOnly and SameSite=Strict, and Secure in production. The token is sent only in the Authorization header, and redirects are not followed. Logs hold no error message, address, header or body. No secret, personal data or new dependency is in the diff. No route exists yet, so there is no access control to test. No vulnerability scan was run.
- **Not checked.** The code was not compared with the constitution's files, which are outside this review's read scope.

## manifest

```json
{
  "item": "INIT-MK47APP-002",
  "task": "TSK-W1-02",
  "head": "8ce95e09083d7b351dee0a34e94b106dfa01b375",
  "outcome": "findings",
  "findings": [
    {
      "ref": "TCS-003",
      "severity": "blocking",
      "finding": "tests/unit/bff.test.ts:43-45 is named 'TCS-003: a sign-in reply of 422 is answered 502' but calls mapUpstreamStatus(422) without a problem code. The case's reply is a 422 with INVALID_REQUEST, and with that code the function answers 422, not 502. The record's cases table nevertheless says this task covers '502, never 422' for TCS-003, while its built section says mapUpstreamStatus is the offer route's mapping and not the sign-in's. So the test does not assert the case's then for that reply, and the record claims it does. Fix: either remove this test and correct the TCS-003 row to say that the route status is tested by TSK-W1-03, or add the sign-in mapping to lib/bff.ts and test it with INVALID_REQUEST (and 503) answered 502."
    },
    {
      "ref": "TCS-017",
      "severity": "advisory",
      "finding": "no test fails when upstreamFetch reads the timer before the call instead of after the reply. The time worked out for a load would then be later than server_time plus the time passed, which the task's exit criteria forbid. tests/unit/upstream-fetch.test.ts:100-105 returns the same reading every time, so it cannot tell. The code itself reads the timer at the right point (lib/upstream-fetch.ts:60). Fix: let the mocked fetch move the mocked timer forward and expect the later reading."
    }
  ],
  "sources": [
    {
      "artifact": "task-record",
      "repo": "mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md",
      "commit": "8ce95e09083d7b351dee0a34e94b106dfa01b375",
      "status": "unsigned"
    }
  ],
  "callouts": [
    {
      "source": "task-record",
      "what": "read on the open task pull request head, not signed by the task gate yet",
      "effect": "this review judges that head only; a later push needs a new review"
    },
    {
      "source": "author",
      "what": "besides the declared scope, the run saw parts of neighbouring test cases and of TSK-W1-03's plan entry, and the stamp, opening and sources row of the TSK-W1-01 review and its pull request reviews, for the paper's format; the coordinator's rules, the user's instructions and notes were in its context",
      "effect": "no finding rests on them"
    }
  ],
  "handoff": {
    "stage": "review-change",
    "outcome": "findings"
  }
}
```

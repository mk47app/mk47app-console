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

Reviewed at head `cfde42c669ccaab322555e8b6fb49a0d2409cc3b` against `feature/INIT-MK47APP-002`. Nothing blocking; two advisory findings. This is a review, not an approval. It replaces the review of `8ce95e0`.

## Findings

- `task-record (commits)` advisory: the pull request description still carries the record as it stood at 8ce95e0: 79 tests, one commit, no mapSignInStatus, and TCS-017 without its new test. The record on the branch is right (83 tests, two code commits). A person deciding from the description reads the old one. Fix: refresh the description from docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md; no push is needed.
- `task-record (cases)` advisory: docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md opens its cases section with 'Every test below failed before the code', but the same section says the added TCS-017 test passed on the code as it was. The later line is the true one, and that test does fail when the timer is read before the call. Fix: limit the opening sentence to the first run's tests, when the record is next changed.

## Checked

- **Earlier findings.** Both are fixed. `mapSignInStatus` (lib/bff.ts:41) answers 401 for a 401 and 502 for anything else, and tests/unit/upstream-fetch.test.ts:108 takes a 422 with `INVALID_REQUEST` through the call to a 502. tests/unit/upstream-fetch.test.ts:118 now fails if the timer is read before the call.
- **Proof, run by this review in a scratch copy of this head.** `npm run test:unit -- session bff upstream-fetch` passed (3 files, 83 tests), as did all 88 unit tests, lint, typecheck, format check and build. No test is skipped.
- **Deliberate faults.** I made 17 single changes to the code, one at a time, and the tests failed for every one. They covered the sign-in and offer status mappings, the cookie attributes, the timer run, rounding, the wall clock, `x-server-time`, a session set without a valid time, and logging an error message, address or body.
- **Cases.** All seven covering cases have tests named with their id that assert the case at the boundary of these server pieces. The route and screen parts are left to TSK-W1-03, TSK-W1-04 and TSK-W2-01, and the record says so.
- **Files.** The diff holds the 12 files the work manifest and the record name, plus the record and the earlier review. The record names no deviations, and I found none.
- **Security.** The session cookie is HttpOnly and SameSite=Strict, and Secure in production. The token goes only into the Authorization header, and redirects are not followed. Cookie and reply values are checked before use. No secret, personal data or new dependency is in the diff. No route exists yet, so there is no access control to test.
- **Not checked.** The code was not compared with the constitution's files, which are outside this review's read scope. No vulnerability scan was run.

## manifest

```json
{
  "item": "INIT-MK47APP-002",
  "task": "TSK-W1-02",
  "head": "cfde42c669ccaab322555e8b6fb49a0d2409cc3b",
  "outcome": "pass",
  "findings": [
    {
      "ref": "task-record (commits)",
      "severity": "advisory",
      "finding": "the pull request description still carries the record as it stood at 8ce95e0: 79 tests, one commit, no mapSignInStatus, and TCS-017 without its new test. The record on the branch is right (83 tests, two code commits). A person deciding from the description reads the old one. Fix: refresh the description from docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md; no push is needed."
    },
    {
      "ref": "task-record (cases)",
      "severity": "advisory",
      "finding": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md opens its cases section with 'Every test below failed before the code', but the same section says the added TCS-017 test passed on the code as it was. The later line is the true one, and that test does fail when the timer is read before the call. Fix: limit the opening sentence to the first run's tests, when the record is next changed."
    }
  ],
  "sources": [
    {
      "artifact": "task-record",
      "repo": "mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md",
      "commit": "cfde42c669ccaab322555e8b6fb49a0d2409cc3b",
      "status": "unsigned"
    }
  ],
  "callouts": [
    {
      "source": "task-record",
      "what": "read on the open task pull request head, not signed by the task gate yet",
      "effect": "this review judges that head only; a later push of code needs a new review"
    },
    {
      "source": "author",
      "what": "besides the declared scope, the run read BEH-05, BEH-08 and BEH-09 of the spec and the earlier review of this task, and saw parts of the work manifest entries of TSK-W1-03, TSK-W1-04 and TSK-W2-01, the coverage table rows that name this task's cases, and the titles of the item's tickets; the coordinator's rules, the user's instructions and notes were in its context",
      "effect": "the earlier findings were checked again on this head; no finding rests on the rest"
    }
  ],
  "handoff": {
    "stage": "review-change",
    "outcome": "pass"
  }
}
```

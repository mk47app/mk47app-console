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

# INIT-MK47APP-002 TSK-W2-01: change review

Reviewed at head `e67770ad9520f3dff08708b13670af5ce7226129` against `feature/INIT-MK47APP-002`. Nothing blocking; two advisory findings. This is a review, not an approval.

## Findings

- `TCS-045` advisory: No test pins that known offer problems count as a refusal only on a 422. With the `result.status === 422` guard in app/api/mk47app-api/offers/route.ts:120 removed, all 98 tests still pass, although a 503 or a 200 without `recorded` that carries UNKNOWN_SHOP would then answer 200 refused instead of 503 or 502. The code is right today. Fix: add runs for a 503, a 500 and a 200 whose problems hold UNKNOWN_SHOP, expecting 503, 502 and 502.
- `task-record (cases)` advisory: The TCS-061 test passed against the stub route, and failed earlier only because the route file could not be imported, but its manifest row has no `"failed-first": false` and `why`. The prose does say this, and the test does fail when a GET export is added (confirmed here). Fix: add the two fields to the TCS-061 row when the record is next changed.

## Checked

- **Cases.** All 23 covering cases have a test named with the id that asserts the route's part of the case's `then`. Screen parts belong to later tasks.
- **Spec.** Every row of the reply table, `x-server-time`, the time pair, the ten fields and the 401 with no call match the interfaces, SDC-01 to SDC-03 and ADR 0001.
- **Proof, run by this review at this head.** `npm run test:unit -- offers-route` passed (98), as did all 260 unit tests, lint, typecheck, format check and build. No test is skipped. The browser checks were not run.
- **Deliberate faults.** 16 single changes to the route in a scratch copy: the tests failed for 15. The one that survived is the TCS-045 finding.
- **Session from before a restart (the record's callout).** The route follows the spec's data section: the pair is rewritten on every reply with a valid `server_time`. The restart sentence there is about a load whose time cannot be measured; after the renewal it can be. I read no contradiction that blocks this task.
- **Security.** The session is checked before the body is read; the token comes only from the httpOnly session and a caller's own Authorization header is ignored. Only the ten fields are passed on, and only listed codes and parts come back. No offer value or token is logged. The diff holds no secret or real personal data, and adds no dependency.
- **Scope.** The diff is the three declared files and the task record.

## manifest

```json
{
 "item": "INIT-MK47APP-002",
 "task": "TSK-W2-01",
 "head": "e67770ad9520f3dff08708b13670af5ce7226129",
 "outcome": "pass",
 "findings": [
  {
   "ref": "TCS-045",
   "severity": "advisory",
   "finding": "No test pins that known offer problems count as a refusal only on a 422. With the `result.status === 422` guard in app/api/mk47app-api/offers/route.ts:120 removed, all 98 tests still pass, although a 503 or a 200 without `recorded` that carries UNKNOWN_SHOP would then answer 200 refused instead of 503 or 502. The code is right today. Fix: add runs for a 503, a 500 and a 200 whose problems hold UNKNOWN_SHOP, expecting 503, 502 and 502."
  },
  {
   "ref": "task-record (cases)",
   "severity": "advisory",
   "finding": "The TCS-061 test passed against the stub route, and failed earlier only because the route file could not be imported, but its manifest row has no `\"failed-first\": false` and `why`. The prose does say this, and the test does fail when a GET export is added (confirmed here). Fix: add the two fields to the TCS-061 row when the record is next changed."
  }
 ],
 "sources": [
  {
   "artifact": "task-record",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-01.md",
   "commit": "e67770ad9520f3dff08708b13670af5ce7226129",
   "status": "unsigned"
  }
 ],
 "callouts": [
  {
   "source": "task-record",
   "what": "read on the open task pull request's head, not signed by the task gate yet",
   "effect": "the review is of that head only; a push of code or record makes it stale"
  }
 ],
 "handoff": {
  "stage": "review-change",
  "outcome": "pass"
 }
}
```

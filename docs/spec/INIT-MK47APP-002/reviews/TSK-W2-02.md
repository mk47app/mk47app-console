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

# INIT-MK47APP-002 TSK-W2-02: change review

Reviewed at head `22de3cf4138f24a973cd517a0d490962664e8aff` against `feature/INIT-MK47APP-002`. Four blocking findings, all one gap in the tests; two advisory. The code itself looks right. This is a review, not an approval.

## Findings

- `TCS-041` blocking: The case says that after a late INVALID_REQUEST the next ask is sent, with the same identity. tests/unit/record-offer.test.ts:506 compares the last request's identity with the first one's but never checks that a second request went out, so with nothing sent it compares the first request with itself and passes. A planted fault that blocks the next ask after a late INVALID_REQUEST passes all 117 tests. Fix: expect fetch to have been called twice before comparing.
- `TCS-056` blocking: Same gap at tests/unit/record-offer.test.ts:413. The case says the next ask sends identity X; a planted fault that sends nothing after a 10 second timeout passes all 117 tests. Fix: expect two calls before comparing.
- `TCS-026` blocking: Same gap at tests/unit/record-offer.test.ts:358. A planted fault that treats a 200 without outcome recorded as INVALID_REQUEST, so that asking again sends nothing, passes all 117 tests; the case says the identity is kept. Fix: expect two calls before comparing.
- `TCS-046` blocking: Same gap at tests/unit/record-offer.test.ts:395. A planted fault that treats a 502 or 504 as INVALID_REQUEST, so that asking again sends nothing, passes all 117 tests; the case says the identity is kept. Fix: expect two calls after the second ask.
- `TCS-013` advisory: tests/unit/record-offer.test.ts:239-251 has no recorded run, and its 200 run is a refusal with no problems, which is read as a failure, so neither the recorded nor the refused run of the case is there. Only the unreachable run asks again. The code holds the time the same way for every outcome. Fix: add a recorded reply and a refused reply with a problem.
- `task-record (callouts)` advisory: The pull request text says the builder read parts of other tasks' test cases, as reported by the coordinator's agent. The record's callouts do not say so. This review cannot confirm it from the files. Fix: add the callout, or correct the pull request text.

## Checked

- **Code.** No fault found against BEH-01, BEH-02, BEH-04 to BEH-08 and BEH-10, the interfaces, the latest time, the data section, SDC-03, SDC-05, SDC-06 and ADR 0001, for this task's part. The blocking findings are about tests only.
- **Cases.** All 32 covering cases have a test named with the id. Apart from the findings, each asserts this task's part of the case's `then`. Messages, the disabled button and the date inputs rest on TSK-W2-03 and TSK-W2-04.
- **Proof, run by this review at this head.** `npm run test:unit -- offer-state keep-by record-offer` passed (117), as did all 377 unit tests, lint, typecheck, format check and build. No test is skipped. The browser checks were not run.
- **Deliberate faults.** 14 single changes in a scratch copy: the tests failed for 9. Four that passed are the blocking findings (one fault each). The fifth, keeping the identity on an edit, changes nothing a person could see, because ticking again already ends it. With the two-call check added at the four places in the scratch copy, the unchanged code still passes and those four faults are caught.
- **Security.** Access control stays in the route: this code sends to one fixed relative path and moves to login on a 401. Parts are sent as typed, as the spec asks. No part, confirmation, identity or token goes to a URL, storage or log. The diff holds no secret or real personal data, and adds no dependency.
- **Scope.** The diff is the eight declared files and the task record.
- **Read scope.** For the layout of the review file, this review opened the review of TSK-W2-01, another task. No finding rests on it.

## manifest

```json
{
 "item": "INIT-MK47APP-002",
 "task": "TSK-W2-02",
 "head": "22de3cf4138f24a973cd517a0d490962664e8aff",
 "outcome": "findings",
 "findings": [
  {
   "ref": "TCS-041",
   "severity": "blocking",
   "finding": "The case says that after a late INVALID_REQUEST the next ask is sent, with the same identity. tests/unit/record-offer.test.ts:506 compares the last request's identity with the first one's but never checks that a second request went out, so with nothing sent it compares the first request with itself and passes. A planted fault that blocks the next ask after a late INVALID_REQUEST passes all 117 tests. Fix: expect fetch to have been called twice before comparing."
  },
  {
   "ref": "TCS-056",
   "severity": "blocking",
   "finding": "Same gap at tests/unit/record-offer.test.ts:413. The case says the next ask sends identity X; a planted fault that sends nothing after a 10 second timeout passes all 117 tests. Fix: expect two calls before comparing."
  },
  {
   "ref": "TCS-026",
   "severity": "blocking",
   "finding": "Same gap at tests/unit/record-offer.test.ts:358. A planted fault that treats a 200 without outcome recorded as INVALID_REQUEST, so that asking again sends nothing, passes all 117 tests; the case says the identity is kept. Fix: expect two calls before comparing."
  },
  {
   "ref": "TCS-046",
   "severity": "blocking",
   "finding": "Same gap at tests/unit/record-offer.test.ts:395. A planted fault that treats a 502 or 504 as INVALID_REQUEST, so that asking again sends nothing, passes all 117 tests; the case says the identity is kept. Fix: expect two calls after the second ask."
  },
  {
   "ref": "TCS-013",
   "severity": "advisory",
   "finding": "tests/unit/record-offer.test.ts:239-251 has no recorded run, and its 200 run is a refusal with no problems, which is read as a failure, so neither the recorded nor the refused run of the case is there. Only the unreachable run asks again. The code holds the time the same way for every outcome. Fix: add a recorded reply and a refused reply with a problem."
  },
  {
   "ref": "task-record (callouts)",
   "severity": "advisory",
   "finding": "The pull request text says the builder read parts of other tasks' test cases, as reported by the coordinator's agent. The record's callouts do not say so. This review cannot confirm it from the files. Fix: add the callout, or correct the pull request text."
  }
 ],
 "sources": [
  {
   "artifact": "task-record",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-02.md",
   "commit": "22de3cf4138f24a973cd517a0d490962664e8aff",
   "status": "unsigned"
  }
 ],
 "callouts": [
  {
   "source": "task-record",
   "what": "read on the open task pull request's head, not signed by the task gate yet",
   "effect": "the review is of that head only; a push of code or record makes it stale"
  },
  {
   "source": "read-scope",
   "what": "the review file of TSK-W2-01 was opened for its layout",
   "effect": "no finding rests on it"
  }
 ],
 "handoff": {
  "stage": "review-change",
  "outcome": "findings"
 }
}
```

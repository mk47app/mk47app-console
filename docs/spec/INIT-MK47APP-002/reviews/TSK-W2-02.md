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

Reviewed at head `ea97b3b468071c531d0e4bdfcdf19b55f47d0d5f` against `feature/INIT-MK47APP-002`. Pass: no blocking findings, two advisory. This is a review, not an approval.

## Findings

- `TCS-079` advisory: tests/unit/offer-state.test.ts:234-248 does not check that the ticked ask after the unticked refusal carries true and an identity other than the refused one, and it restates the parts before it looks at the block, so the edits end the block, not the recorded outcome. A planted fault that keeps the block after a recorded outcome passes all 119 tests. The code is right on all three points. Fix: check confirmed and attemptId of the ticked sending, and check isBlocked() is false straight after the recorded outcome.
- `task-record (pull request text)` advisory: The pull request text still says that no change review exists, gives 117 tests and head 22de3cf, and carries the first version of the record. The record at this head is newer (119 tests, more callouts), so a person approving from the text reads old facts. Fix: refresh the text from the record at this head.

## Checked

- **Earlier round.** The four blocking findings and the two advisory ones made at 22de3cf are fixed. TCS-026, TCS-041, TCS-046 and TCS-056 now check that a second request went out. TCS-013 has the recorded and refused runs and asks again in every run. The record's callouts now say what else was read. This review planted five faults of the kinds the record names: the earlier tests passed with each, and the tests at this head fail with each, in the case named.
- **Code.** No fault found against BEH-01, BEH-02, BEH-04 to BEH-08 and BEH-10, the interfaces, the latest time, the data section, SDC-03, SDC-05, SDC-06 and ADR 0001, for this task's part. No code outside the tests changed since 22de3cf.
- **Cases.** All 32 covering cases have a test named with the id, and apart from TCS-079 above each asserts this task's part of the case's `then`. Messages, the disabled button and the date inputs rest on TSK-W2-03 and TSK-W2-04.
- **Proof, run by this review at this head.** `npm run test:unit -- offer-state keep-by record-offer` passed (119), as did all 379 unit tests, lint, typecheck, format check, build, and the 14 browser checks (sign-in, against the stand-in; none covers recording yet). No test is skipped or weakened.
- **Other deliberate faults.** Of 35 single changes in a scratch copy, 31 were caught. The four that passed: the block kept after a recorded outcome (TCS-079 above); the identity kept after a recorded outcome, which nobody could see because stating or ticking again ends it; the time dropped from a reply whose body cannot be read, which no covering case of this task asks for; and a late INVALID_REQUEST taken when the 10 second timer itself runs late, a variant of TCS-041 tested with a recorded reply only.
- **Security.** Access control stays in the route: this code sends to one fixed relative path and moves to login on a 401. Parts are sent as typed, as the spec asks. No part, confirmation, identity or token goes to a URL, storage or log. The diff holds no secret or real personal data, and adds no dependency.
- **Record and scope.** The diff is the eight declared files, the task record and the earlier review. The record declares reads beyond the build's scope (parts of other tasks' cases and entry, more of the spec). They are for the gate to weigh; nothing in the code or tests under review depends on them.
- **Read scope.** This review also read the earlier review of this task, on the pull request and on the branch, and ran the repo's browser checks.

## manifest

```json
{
 "item": "INIT-MK47APP-002",
 "task": "TSK-W2-02",
 "head": "ea97b3b468071c531d0e4bdfcdf19b55f47d0d5f",
 "outcome": "pass",
 "findings": [
  {
   "ref": "TCS-079",
   "severity": "advisory",
   "finding": "tests/unit/offer-state.test.ts:234-248 does not check that the ticked ask after the unticked refusal carries true and an identity other than the refused one, and it restates the parts before it looks at the block, so the edits end the block, not the recorded outcome. A planted fault that keeps the block after a recorded outcome passes all 119 tests. The code is right on all three points. Fix: check confirmed and attemptId of the ticked sending, and check isBlocked() is false straight after the recorded outcome."
  },
  {
   "ref": "task-record (pull request text)",
   "severity": "advisory",
   "finding": "The pull request text still says that no change review exists, gives 117 tests and head 22de3cf, and carries the first version of the record. The record at this head is newer (119 tests, more callouts), so a person approving from the text reads old facts. Fix: refresh the text from the record at this head."
  }
 ],
 "sources": [
  {
   "artifact": "task-record",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-02.md",
   "commit": "ea97b3b468071c531d0e4bdfcdf19b55f47d0d5f",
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
   "what": "the earlier review of this task was read, on the pull request and on the branch",
   "effect": "its findings were checked again at this head with faults planted by this review"
  }
 ],
 "handoff": {
  "stage": "review-change",
  "outcome": "pass"
 }
}
```

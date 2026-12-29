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

# INIT-MK47APP-002 TSK-W2-04: change review

Reviewed at head `b1e60123cbdcd2eeb4fb9ba5d3b47b84c0441333` against `feature/INIT-MK47APP-002`. Findings: two blocking, two advisory. This is a review, not an approval.

## Findings

- `TCS-059` blocking: tests/verify/record-offer.spec.ts:720-730 reads the screens only after page.goto, a full load that empties the page's memory. The open offer screen, where the offers were just recorded, is never read, so the case's then (no screen shows a recorded offer or a history) is not checked there. Shown in a scratch copy: a list of recorded offers added to the offer page passed all 43 browser checks and all 425 unit tests. Fix: read the open screen's text after the asks and before the first page.goto, and search it for the same values. With that one line the check failed on the broken copy; the same line passed against the unbroken form.
- `TCS-073` blocking: tests/verify/record-offer.spec.ts:114 finds each stock box by the label in the app's own locale file, so the check cannot tell which wording sends which value, which the case's then states. Shown in a scratch copy: with the two stock labels swapped, so that the operator ticks one statement and the other is sent, TCS-073, TCS-023, TCS-028 and TCS-030 and all 425 unit tests passed. Fix: in TCS-073 write the two wordings out in the test, 'the offer lasts while stock lasts' for while_stock_lasts and 'the shop holds the item in stock until the end date' for held_until_end_date, and find the boxes by them.
- `TCS-038` advisory: tests/verify/record-offer.spec.ts:464 checks that the text and date parts stay editable while waiting, not the two stock boxes, which are a part too. A scratch copy that disables them while waiting passed every browser check; the unit test of TCS-038 caught it, so it is not unproven. Fix: also expect both stock boxes to be enabled.
- `TCS-050` advisory: tests/README.md:51 and docs/specification/as-built/implementation-status.md:9 say 'none' under live verify for the return to login on a 401 with time held, but TCS-050 and TCS-009 in record-offer.spec.ts now check the return to login. Fix: name record-offer.spec.ts in both rows, for the part it checks.

## Checked

- **Cases.** All 27 cases have a test named with the id. Apart from the findings above, each asserts the case's `then`. No test is skipped, and no existing test was changed.
- **Proof, run by this review in a scratch copy of this head.** `npm run test:verify` passed (43), `npm run test:unit` passed (425), and lint, typecheck and format check were clean. No CI job runs these. Nothing was run against a running `mk47app-api`.
- **`failed-first: false`.** The reason holds for all 27: earlier tasks built the behaviour and this diff has no product code. The builder's own broken copies are not in the repo and were not re-run.
- **Stand-in.** Its record replies follow the statuses, outcomes and problem codes in the spec's interfaces. It listens on 127.0.0.1 only and keeps no offer beyond the received calls that the checks read.
- **Documents.** The route map lists both routes and agrees with the offer route's code. The as-built file and tests/README.md agree with each other. The workspace layout paragraph matches the offer page.
- **Security.** Access control and input handling are unchanged: no product code is in the diff. The only credentials are the made-up ones of the contract's examples. No secret, real personal data or new dependency was found.
- **Record and scope.** The diff is the seven files the record lists and the record itself. The one undeclared file, the workspace layout guidance, is covered by the answered task-scope question Q1, answered provisionally by the decider bot and not by the owner.
- **Read scope.** To judge the checks, this review also read the offer page, the session provider, the outcome messages, the session code, the checkbox, the English offer strings, parts of the existing unit tests, and the Playwright and package settings. It read the earlier review of TSK-W2-03 for the format only.

## manifest

```json
{
 "item": "INIT-MK47APP-002",
 "task": "TSK-W2-04",
 "head": "b1e60123cbdcd2eeb4fb9ba5d3b47b84c0441333",
 "outcome": "findings",
 "findings": [
  {
   "ref": "TCS-059",
   "severity": "blocking",
   "finding": "tests/verify/record-offer.spec.ts:720-730 reads the screens only after page.goto, a full load that empties the page's memory. The open offer screen, where the offers were just recorded, is never read, so the case's then (no screen shows a recorded offer or a history) is not checked there. Shown in a scratch copy: a list of recorded offers added to the offer page passed all 43 browser checks and all 425 unit tests. Fix: read the open screen's text after the asks and before the first page.goto, and search it for the same values. With that one line the check failed on the broken copy; the same line passed against the unbroken form."
  },
  {
   "ref": "TCS-073",
   "severity": "blocking",
   "finding": "tests/verify/record-offer.spec.ts:114 finds each stock box by the label in the app's own locale file, so the check cannot tell which wording sends which value, which the case's then states. Shown in a scratch copy: with the two stock labels swapped, so that the operator ticks one statement and the other is sent, TCS-073, TCS-023, TCS-028 and TCS-030 and all 425 unit tests passed. Fix: in TCS-073 write the two wordings out in the test, 'the offer lasts while stock lasts' for while_stock_lasts and 'the shop holds the item in stock until the end date' for held_until_end_date, and find the boxes by them."
  },
  {
   "ref": "TCS-038",
   "severity": "advisory",
   "finding": "tests/verify/record-offer.spec.ts:464 checks that the text and date parts stay editable while waiting, not the two stock boxes, which are a part too. A scratch copy that disables them while waiting passed every browser check; the unit test of TCS-038 caught it, so it is not unproven. Fix: also expect both stock boxes to be enabled."
  },
  {
   "ref": "TCS-050",
   "severity": "advisory",
   "finding": "tests/README.md:51 and docs/specification/as-built/implementation-status.md:9 say 'none' under live verify for the return to login on a 401 with time held, but TCS-050 and TCS-009 in record-offer.spec.ts now check the return to login. Fix: name record-offer.spec.ts in both rows, for the part it checks."
  }
 ],
 "sources": [
  {
   "artifact": "task-record",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-04.md",
   "commit": "b1e60123cbdcd2eeb4fb9ba5d3b47b84c0441333",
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
   "what": "the earlier review of TSK-W2-03 on this branch was read, for the format",
   "effect": "no finding here rests on it"
  }
 ],
 "handoff": {
  "stage": "review-change",
  "outcome": "findings"
 }
}
```

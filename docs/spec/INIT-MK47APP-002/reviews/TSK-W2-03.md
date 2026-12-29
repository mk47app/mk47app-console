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

# INIT-MK47APP-002 TSK-W2-03: change review

Reviewed at head `fca057609741adacc31a8f5a7b7741d07c3275c2` against `feature/INIT-MK47APP-002`. Pass: no blocking findings, three advisory. This is a review, not an approval.

## Findings

- `TCS-046` advisory: tests/unit/offer-messages.test.ts:494-508 does not check that the attempt identity is kept after each failure, which the case's then asks for. tests/unit/record-offer.test.ts::TCS-046 already checks it for the same code, so nothing is unproven. Fix: ask a second time in this test and compare attempt_id, as TCS-026 and TCS-037 do.
- `TCS-038` advisory: tests/unit/offer-messages.test.ts:5 says the browser checks of these cases are in tests/verify. At this head that folder holds only sign-in.spec.ts, and the task record says the committed browser checks are not part of this task. Fix: say that they come with a later task, or drop the line until they exist.
- `task-record files` advisory: README.md:6 still says recording an offer is not built yet, and docs/project-guidance/workspace-layout.md says the offer screen is still empty and its components are not made yet. This change makes the screen statements untrue. Neither file is in this task's declared files, so the builder was right not to touch them. Fix: update both before the wave closes, in a task that declares them or through an answered task-scope question.

## Checked

- **Code.** No fault found against BEH-01 to BEH-05, BEH-07, BEH-10 and BEH-11, the message table, the problem-to-message mapping, SDC-06 and SDC-09, for this task's part. MSG-01 shows only on outcome recorded. MSG-07 stays on the login screen.
- **Two additions the record names.** `noValidate` and the emptying of half typed date boxes both serve the spec (BEH-03, BEH-04) and are not deviations. Both were confirmed in a browser.
- **Cases.** All 27 covering cases have a test named with the id that asserts this task's part of the case's `then`, apart from the identity in TCS-046 above. No test is skipped or weakened. Typing in a real date box, the keyboard and the back button cannot be seen by these unit tests; those cases are also covered by TSK-W2-04.
- **Proof, run by this review in a scratch copy of this head.** `npm run test:unit -- offer-messages` passed (46) and the build succeeded. All 425 unit tests, lint, typecheck, format check and the 14 existing sign-in browser checks passed.
- **Deliberate faults.** Ten single changes in the scratch copy (button left enabled, `noValidate`, `max`, `method`, `autocomplete` or the date box ref removed, a stock box that cannot be unticked, wrong or missing messages) each made at least one test fail.
- **Browser, scratch only, not committed.** Five Chromium runs against a throwaway stand-in passed: a recorded offer clears the form and nothing returns after going back; 31 February is sent empty and MSG-02 names the end date; while waiting the button is disabled, one request is sent, an edit drops the tick, and a half typed date is emptied on recorded; extra year digits never gave a longer year; a 503 keeps the parts and the tick. The 31 February run first failed because the script typed the day before the month; it passed once that was corrected.
- **Security.** The page stays behind the session check. Values are sent as typed, as the spec asks, and shown through React's escaping; no text from a reply is shown. The fields have no name, so a submit before the scripts run carries no part. No secret, real personal data or new dependency is in the diff.
- **Record and scope.** The diff is the seven declared files and the task record. The case rows point at real tests, and "deviations: none" holds.
- **Read scope.** This review also read the constitution's page layout and client form rules, the login form, the UI components, the session provider and the existing tests, and the earlier review of TSK-W2-02 on this branch, for the format.

## manifest

```json
{
 "item": "INIT-MK47APP-002",
 "task": "TSK-W2-03",
 "head": "fca057609741adacc31a8f5a7b7741d07c3275c2",
 "outcome": "pass",
 "findings": [
  {
   "ref": "TCS-046",
   "severity": "advisory",
   "finding": "tests/unit/offer-messages.test.ts:494-508 does not check that the attempt identity is kept after each failure, which the case's then asks for. tests/unit/record-offer.test.ts::TCS-046 already checks it for the same code, so nothing is unproven. Fix: ask a second time in this test and compare attempt_id, as TCS-026 and TCS-037 do."
  },
  {
   "ref": "TCS-038",
   "severity": "advisory",
   "finding": "tests/unit/offer-messages.test.ts:5 says the browser checks of these cases are in tests/verify. At this head that folder holds only sign-in.spec.ts, and the task record says the committed browser checks are not part of this task. Fix: say that they come with a later task, or drop the line until they exist."
  },
  {
   "ref": "task-record files",
   "severity": "advisory",
   "finding": "README.md:6 still says recording an offer is not built yet, and docs/project-guidance/workspace-layout.md says the offer screen is still empty and its components are not made yet. This change makes the screen statements untrue. Neither file is in this task's declared files, so the builder was right not to touch them. Fix: update both before the wave closes, in a task that declares them or through an answered task-scope question."
  }
 ],
 "sources": [
  {
   "artifact": "task-record",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-03.md",
   "commit": "fca057609741adacc31a8f5a7b7741d07c3275c2",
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
   "what": "the earlier review of TSK-W2-02 on this branch was read, for the format",
   "effect": "no finding here rests on it"
  }
 ],
 "handoff": {
  "stage": "review-change",
  "outcome": "pass"
 }
}
```

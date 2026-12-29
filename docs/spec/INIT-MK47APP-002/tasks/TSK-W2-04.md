---
contract-version: 3
skill: build-task
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: software-engineer
lane: build
act: code
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-sonnet-5-6
---

# TSK-W2-04: recording browser checks and documents (INIT-MK47APP-002)

## built

Browser checks for recording an offer (BEH-01 to BEH-11; REQ-01 to REQ-11) in
`tests/verify/record-offer.spec.ts`. The stand-in for `mk47app-api` now answers the
record call of CTR-01: queued, held and dropped replies, and a default reply worked out
from the request. The route map, implementation status, tests README, README and
workspace layout guidance now describe recording as built. No product code changed.

The date checks type day first, so the spec file starts the browser with the `en_GB`
language. TCS-020 removes the server time from the served page, so that the open page
holds none. TCS-018 waits 60 seconds.

A later commit closes the review findings on pull request #25: TCS-059 reads the open screen
before any load, TCS-073 finds each stock box by the wording the case states, TCS-038 also
expects both stock boxes to stay enabled, and the two documents name the 401 check.

Proof, run on the files of that commit: `npm run lint`, `npm run typecheck`,
`npm run format:check`, `npm run test:unit` (425 passed) and `npm run test:verify`
(43 passed). No check was run against a running `mk47app-api`.

## cases

The behaviour was built by earlier tasks, so no check was seen failing before the code.
Each was seen failing against a deliberately broken copy of the app, outside the repo.

| Case | Test | Failed before the code |
|---|---|---|
| TCS-009 | `tests/verify/record-offer.spec.ts::TCS-009: a refused token cannot trap the operator` | No: the login page redirects to the offer screen when a session cookie is present broke it in a scratch copy |
| TCS-018 | `tests/verify/record-offer.spec.ts::TCS-018: each load gets its own time` | No: the load time ignores the time passed since the reply was received broke it in a scratch copy |
| TCS-020 | `tests/verify/record-offer.spec.ts::TCS-020: with no held time nothing is sent` | No: the screen sends although it holds no time broke it in a scratch copy |
| TCS-021 | `tests/verify/record-offer.spec.ts::TCS-021: ACT-17 a reload records, a console server restart asks to sign in` | No: a session of another server timer run is still accepted broke it in a scratch copy |
| TCS-022 | `tests/verify/record-offer.spec.ts::TCS-022: the time of an error reply is kept for the next load` | No: the load time ignores the time passed since the reply was received broke it in a scratch copy |
| TCS-023 | `tests/verify/record-offer.spec.ts::TCS-023: ACT-01 a complete offer is recorded and the parts are sent as typed` | No: a recorded outcome does not clear the parts broke it in a scratch copy |
| TCS-025 | `tests/verify/record-offer.spec.ts::TCS-025: weak input is sent as stated and not judged by the console` | No: the shop is trimmed and only one stock statement is sent broke it in a scratch copy |
| TCS-028 | `tests/verify/record-offer.spec.ts::TCS-028: ACT-03 missing conditions and stock statement are both named` | No: a refusal clears the parts broke it in a scratch copy |
| TCS-030 | `tests/verify/record-offer.spec.ts::TCS-030: both stock statements can be ticked and both are sent` | No: only one stock statement is sent broke it in a scratch copy |
| TCS-031 | `tests/verify/record-offer.spec.ts::TCS-031: a date that does not exist is sent empty and named` | No: the date boxes are plain text boxes broke it in a scratch copy |
| TCS-038 | `tests/verify/record-offer.spec.ts::TCS-038: while waiting one request is sent and the parts stay editable` | No: the record button stays enabled and the waiting guard is removed broke it in a scratch copy; so did: the stock boxes are disabled while waiting |
| TCS-042 | `tests/verify/record-offer.spec.ts::TCS-042: a change while waiting is cleared when the outcome is recorded` | No: an edit keeps the tick broke it in a scratch copy |
| TCS-043 | `tests/verify/record-offer.spec.ts::TCS-043: a change while waiting stays when the offer is not recorded` | No: an edit keeps the tick broke it in a scratch copy |
| TCS-047 | `tests/verify/record-offer.spec.ts::TCS-047: ACT-21 a 503, then recorded under the same identity` | No: each sending gets a new attempt identity broke it in a scratch copy |
| TCS-049 | `tests/verify/record-offer.spec.ts::TCS-049: ACT-10 a lost reply and an unchanged repeat` | No: each sending gets a new attempt identity broke it in a scratch copy |
| TCS-050 | `tests/verify/record-offer.spec.ts::TCS-050: ACT-11 a 401 while recording, then sign in again` | No: each sending gets a new attempt identity broke it in a scratch copy |
| TCS-051 | `tests/verify/record-offer.spec.ts::TCS-051: ACT-12 a reload or a closed page loses the attempt` | No: the offer is kept in and restored from localStorage broke it in a scratch copy |
| TCS-053 | `tests/verify/record-offer.spec.ts::TCS-053: ACT-13 an edit drops the tick` | No: an edit keeps the tick broke it in a scratch copy |
| TCS-057 | `tests/verify/record-offer.spec.ts::TCS-057: ACT-14 after INVALID_REQUEST nothing refused is sent again` | No: nothing is blocked after INVALID_REQUEST broke it in a scratch copy |
| TCS-059 | `tests/verify/record-offer.spec.ts::TCS-059: ACT-19 nothing recorded is shown, kept or logged` | No: the offer route logs the offer broke it in a scratch copy; so did: the offer page lists what was sent |
| TCS-060 | `tests/verify/record-offer.spec.ts::TCS-060: ACT-22 browser storage after a failure and a success` | No: the offer is kept in localStorage broke it in a scratch copy |
| TCS-062 | `tests/verify/record-offer.spec.ts::TCS-062: the browser does not remember the fields` | No: the fields have no autocomplete off broke it in a scratch copy |
| TCS-073 | `tests/verify/record-offer.spec.ts::TCS-073: ACT-27 values go in the contract's forms` | No: the dates are converted through UTC before sending broke it in a scratch copy; so did: the two stock labels are swapped |
| TCS-074 | `tests/verify/record-offer.spec.ts::TCS-074: the browser talks only to the console` | No: the browser also calls the mk47app-api address broke it in a scratch copy |
| TCS-081 | `tests/verify/record-offer.spec.ts::TCS-081: a blocked ask shows MSG-05 at once` | No: nothing is blocked after INVALID_REQUEST broke it in a scratch copy |
| TCS-082 | `tests/verify/record-offer.spec.ts::TCS-082: the block survives a new sign-in and ends at a reload` | No: nothing is blocked after INVALID_REQUEST broke it in a scratch copy |
| TCS-083 | `tests/verify/record-offer.spec.ts::TCS-083: ACT-28 no year longer than four digits` | No: the date boxes have no max broke it in a scratch copy |

## deviations

Q1 (`task-scope`): `docs/project-guidance/workspace-layout.md` was added to the task's
files and its "Signed-in screens" paragraph corrected. Answered provisionally by the
decider bot (`answered-by: acting`, not the owner), who may be overruled:
https://github.com/mk47app/mk47app-console/issues/14#issuecomment-8184436207

## manifest

```json
{
 "task": "TSK-W2-04",
 "wave": 2,
 "flow": "feature",
 "branch": "initiative/INIT-MK47APP-002-TSK-W2-04",
 "base": "feature/INIT-MK47APP-002",
 "cases": [
  {
   "case": "TCS-009",
   "test": "tests/verify/record-offer.spec.ts::TCS-009: a refused token cannot trap the operator",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the login page redirects to the offer screen when a session cookie is present"
  },
  {
   "case": "TCS-018",
   "test": "tests/verify/record-offer.spec.ts::TCS-018: each load gets its own time",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the load time ignores the time passed since the reply was received"
  },
  {
   "case": "TCS-020",
   "test": "tests/verify/record-offer.spec.ts::TCS-020: with no held time nothing is sent",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the screen sends although it holds no time"
  },
  {
   "case": "TCS-021",
   "test": "tests/verify/record-offer.spec.ts::TCS-021: ACT-17 a reload records, a console server restart asks to sign in",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which a session of another server timer run is still accepted"
  },
  {
   "case": "TCS-022",
   "test": "tests/verify/record-offer.spec.ts::TCS-022: the time of an error reply is kept for the next load",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the load time ignores the time passed since the reply was received"
  },
  {
   "case": "TCS-023",
   "test": "tests/verify/record-offer.spec.ts::TCS-023: ACT-01 a complete offer is recorded and the parts are sent as typed",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which a recorded outcome does not clear the parts"
  },
  {
   "case": "TCS-025",
   "test": "tests/verify/record-offer.spec.ts::TCS-025: weak input is sent as stated and not judged by the console",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the shop is trimmed and only one stock statement is sent"
  },
  {
   "case": "TCS-028",
   "test": "tests/verify/record-offer.spec.ts::TCS-028: ACT-03 missing conditions and stock statement are both named",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which a refusal clears the parts"
  },
  {
   "case": "TCS-030",
   "test": "tests/verify/record-offer.spec.ts::TCS-030: both stock statements can be ticked and both are sent",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which only one stock statement is sent"
  },
  {
   "case": "TCS-031",
   "test": "tests/verify/record-offer.spec.ts::TCS-031: a date that does not exist is sent empty and named",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the date boxes are plain text boxes"
  },
  {
   "case": "TCS-038",
   "test": "tests/verify/record-offer.spec.ts::TCS-038: while waiting one request is sent and the parts stay editable",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the record button stays enabled and the waiting guard is removed; also against one in which the stock boxes are disabled while waiting"
  },
  {
   "case": "TCS-042",
   "test": "tests/verify/record-offer.spec.ts::TCS-042: a change while waiting is cleared when the outcome is recorded",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which an edit keeps the tick"
  },
  {
   "case": "TCS-043",
   "test": "tests/verify/record-offer.spec.ts::TCS-043: a change while waiting stays when the offer is not recorded",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which an edit keeps the tick"
  },
  {
   "case": "TCS-047",
   "test": "tests/verify/record-offer.spec.ts::TCS-047: ACT-21 a 503, then recorded under the same identity",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which each sending gets a new attempt identity"
  },
  {
   "case": "TCS-049",
   "test": "tests/verify/record-offer.spec.ts::TCS-049: ACT-10 a lost reply and an unchanged repeat",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which each sending gets a new attempt identity"
  },
  {
   "case": "TCS-050",
   "test": "tests/verify/record-offer.spec.ts::TCS-050: ACT-11 a 401 while recording, then sign in again",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which each sending gets a new attempt identity"
  },
  {
   "case": "TCS-051",
   "test": "tests/verify/record-offer.spec.ts::TCS-051: ACT-12 a reload or a closed page loses the attempt",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the offer is kept in and restored from localStorage"
  },
  {
   "case": "TCS-053",
   "test": "tests/verify/record-offer.spec.ts::TCS-053: ACT-13 an edit drops the tick",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which an edit keeps the tick"
  },
  {
   "case": "TCS-057",
   "test": "tests/verify/record-offer.spec.ts::TCS-057: ACT-14 after INVALID_REQUEST nothing refused is sent again",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which nothing is blocked after INVALID_REQUEST"
  },
  {
   "case": "TCS-059",
   "test": "tests/verify/record-offer.spec.ts::TCS-059: ACT-19 nothing recorded is shown, kept or logged",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the offer route logs the offer; also against one in which the offer page lists what was sent"
  },
  {
   "case": "TCS-060",
   "test": "tests/verify/record-offer.spec.ts::TCS-060: ACT-22 browser storage after a failure and a success",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the offer is kept in localStorage"
  },
  {
   "case": "TCS-062",
   "test": "tests/verify/record-offer.spec.ts::TCS-062: the browser does not remember the fields",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the fields have no autocomplete off"
  },
  {
   "case": "TCS-073",
   "test": "tests/verify/record-offer.spec.ts::TCS-073: ACT-27 values go in the contract's forms",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the dates are converted through UTC before sending; also against one in which the two stock labels are swapped"
  },
  {
   "case": "TCS-074",
   "test": "tests/verify/record-offer.spec.ts::TCS-074: the browser talks only to the console",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the browser also calls the mk47app-api address"
  },
  {
   "case": "TCS-081",
   "test": "tests/verify/record-offer.spec.ts::TCS-081: a blocked ask shows MSG-05 at once",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which nothing is blocked after INVALID_REQUEST"
  },
  {
   "case": "TCS-082",
   "test": "tests/verify/record-offer.spec.ts::TCS-082: the block survives a new sign-in and ends at a reload",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which nothing is blocked after INVALID_REQUEST"
  },
  {
   "case": "TCS-083",
   "test": "tests/verify/record-offer.spec.ts::TCS-083: ACT-28 no year longer than four digits",
   "failed-first": false,
   "why": "built by an earlier task; seen to fail against a scratch copy of the app in which the date boxes have no max"
  }
 ],
 "files": [
  "tests/verify/record-offer.spec.ts",
  "tests/fixtures/mk47app-api-stub.mjs",
  "docs/specification/product/route-map.md",
  "docs/specification/as-built/implementation-status.md",
  "tests/README.md",
  "README.md",
  "docs/project-guidance/workspace-layout.md"
 ],
 "commits": [
  "258ab2426df114ac68545ac8dac2912a06c586d8",
  "61b7293ce09926c7474b31af82b5a6e5942a870d",
  "2dfccba506c7a85a0b7414088823ba0a09c86251"
 ],
 "deviations": [
  {
   "q": "Q1",
   "kind": "task-scope",
   "decision": "Also correct the Signed-in screens paragraph of the workspace layout guidance; only that paragraph, with no new layout rule or component, and the work-manifest unchanged.",
   "files": [
    "docs/project-guidance/workspace-layout.md"
   ]
  }
 ],
 "read": [
  ".claude/skills/build-task/SKILL.md",
  ".claude/skills/build-task/references/task-record.md",
  ".claude/skills/commit-workspace/SKILL.md",
  "prayog-skills/references/next-step.md",
  "prayog-skills/references/question-message.md",
  "prayog-skills/references/forge-reads.md",
  "prayog-skills/references/sources.md",
  "prayog-skills/delivery-contract.yaml",
  ".harness/profile.yaml",
  "docs/spec/INIT-MK47APP-002/manifest.yaml",
  "docs/spec/INIT-MK47APP-002/spec.md",
  "docs/spec/INIT-MK47APP-002/test-cases.md",
  "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
  "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
  "README.md",
  "tests/README.md",
  "docs/specification/README.md",
  "docs/specification/product/route-map.md",
  "docs/specification/as-built/implementation-status.md",
  "docs/project-guidance/README.md",
  "docs/project-guidance/workspace-layout.md",
  "constitution/testing-verify-flows.mdc",
  "constitution/workspace-page-layout.mdc",
  "tests/fixtures/mk47app-api-stub.mjs",
  "tests/verify/sign-in.spec.ts",
  "playwright.config.ts",
  "package.json",
  "app/api/mk47app-api/offers/route.ts",
  "app/(auth)/login/page.tsx",
  "app/(dashboard)/layout.tsx",
  "app/(dashboard)/offers/new/page.tsx",
  "components/auth/login-form.tsx",
  "components/offer/offer-form.tsx",
  "components/offer/offer-session-provider.tsx",
  "components/offer/outcome-messages.tsx",
  "lib/auth-fetch.ts",
  "lib/keep-by.ts",
  "lib/offer-state.ts",
  "lib/record-offer.ts",
  "lib/session.ts",
  "data/locales/en/auth.json",
  "data/locales/en/offers.json"
 ],
 "handoff": {
  "stage": "build-task",
  "outcome": "pass",
  "forge": {
   "title": "TSK-W2-04 recording browser checks and documents: INIT-MK47APP-002",
   "head_ref": "initiative/INIT-MK47APP-002-TSK-W2-04",
   "base_ref": "feature/INIT-MK47APP-002",
   "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-04.md",
   "includable": [
    "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-04.md",
    "tests/verify/record-offer.spec.ts",
    "tests/fixtures/mk47app-api-stub.mjs",
    "docs/specification/product/route-map.md",
    "docs/specification/as-built/implementation-status.md",
    "tests/README.md",
    "README.md",
    "docs/project-guidance/workspace-layout.md"
   ]
  }
 },
 "sources": [
  {
   "artifact": "work-manifest",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
   "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34",
   "status": "signed"
  },
  {
   "artifact": "test-cases",
   "repo": "mk47app/mk47app-console",
   "path": "docs/spec/INIT-MK47APP-002/test-cases.md",
   "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34",
   "status": "signed"
  },
  {
   "artifact": "plan",
   "repo": "mk47app/mk47app-design",
   "path": "docs/plan/INIT-MK47APP-002.md",
   "commit": "ebb9443c42f6e8cdbca65d96d092cb743ea5846b",
   "status": "signed"
  },
  {
   "artifact": "contract",
   "repo": "mk47app/mk47app-api",
   "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
   "commit": "9e0b774aeb16556d8dc9ef29343286e095a48aa9",
   "status": "signed"
  }
 ],
 "callouts": []
}
```

## Q1 — Stale layout guidance for the offer screen · round 1, 1 of 1

- question: May build task TSK-W2-04 also update `docs/project-guidance/workspace-layout.md`, which is not one of its declared files?
- scenario: TSK-W2-04 (recording browser checks and documents, INIT-MK47APP-002) is updating the documents now that recording an offer is built. That file still says the offer screen "is still empty"; the work-manifest gives it to build task TSK-W1-04 only, so the files cannot settle whether this task may change it.
- example: The offer screen is the only one. It follows `constitution/workspace-page-layout.mdc`: a header slot with the title, and a content slot with one card holding the form for one offer. There are no separate components for the two slots.
- recommendation: A — It is a three-line document correction about the behaviour this task documents. No later task of this item declares the file, so leaving it would keep it wrong.
- rests-on: the file says the offer screen is still empty [observed: docs/project-guidance/workspace-layout.md, Signed-in screens]; it is declared by TSK-W1-04 and not by TSK-W2-04 [observed: docs/spec/INIT-MK47APP-002/manifest.yaml]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | Add the file to this task and correct its "Signed-in screens" paragraph | Code and documents change together | One file beyond the declared list, recorded as a deviation |
| **B** | Leave it and fix it later in a separate change | The task keeps exactly its declared files | The feature branch keeps a false statement, and nothing scheduled fixes it |

- raiser: software-engineer
- blocks: true
- kind: task-scope
- answer: Add the file to this task and correct its "Signed-in screens" paragraph, recorded as a deviation. Only that paragraph changes, it describes the page as built at this head with no new layout rule or component, manifest.yaml is not edited, and the proof is run again. Given at https://github.com/mk47app/mk47app-console/issues/14#issuecomment-8184436207
- answered-by: acting
- round: 1
- applies-to: 1
- targets: SDC-08

---
contract-version: "3"
skill: review-spec
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: tech-lead
lane: spec
act: judge
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-opus-5-6
---

# Spec review — INIT-MK47APP-002: mk47app-console

## summary

Round 2, at commit `e214ed6`. Recommendation: **pass**. Eight rows pass. S5 and S9 fail as should-fix: one test case contradicts contract CTR-01 on malformed dates, some screen cases sit on tasks that cannot run them, and two callouts are out of date.

All three findings of round 1 are resolved. The product-boundary finding (S10) is closed by the owner's recorded answer to Q6: after an invalid request the tick stays, and asking again with nothing changed sends nothing.

Access control, untrusted input, secrets, personal data and logging are specified and have cases. Added packages are not listed by name or version, so they fall to the review of TSK-W1-01 and TSK-W1-04.

## rows

| Row | Verdict | Severity | Quote | Why |
|---|---|---|---|---|
| S1 | PASS | none | After INVALID_REQUEST the parts and the tick stay (SDC-06). (`docs/spec/INIT-MK47APP-002/spec.md`) | Each REQ has behaviour, tasks and cases that do what it says. The one change of behaviour since round 1 is built by TSK-W2-02 and TSK-W2-03 and has cases TCS-056, TCS-057 and TCS-076 to TCS-082. The lost-reply miss of REQ-05 is the one the owner accepted (SLD-02). |
| S2 | PASS | none | There is no existing application code. (`docs/spec/INIT-MK47APP-002/spec.md`) | Agrees with the grounding report and the repo's files. All eleven REQs are in, GRI-02 to GRI-06 are resolved, and Q1 of the grounding is met by BEH-08. |
| S3 | PASS | none | `while_stock_lasts` (the offer lasts while stock lasts) and `held_until_end_date` (the shop holds the item in stock until the end date), neither one repeated (`docs/spec/INIT-MK47APP-002/spec.md`) | Compared with contract.md and openapi.yaml of CTR-01 v1: paths, fields, stock values, parts, problem codes, statuses and the 8 and 10 second limits agree. The one disagreement is in a test case (S5). |
| S4 | PASS | none | Chosen option: "A refusal is an outcome", because it carries every problem and leaves the error shape unchanged. (`docs/specification/adr/adr-0001-refusal-is-an-outcome.md`) | All eight decisions scored. Both ADR options meet the PRD and CTR-01 and differ at run time in status and body; no earlier ADR exists. SDC-06 is now the owner's answer and is local to one screen and route, so spec-only is right. None is deferred. |
| S5 | FAIL | should-fix | The stand-in answers INVALID_REQUEST to a date that is not YYYY-MM-DD. (`docs/spec/INIT-MK47APP-002/test-cases.md`) | Finding 1. The other cases assert outcomes at the route, the stand-in or the screen, and the negative paths of BEH-01 to BEH-11 have cases. |
| S6 | PASS | none | two flags that an edit to a part clears (`docs/spec/INIT-MK47APP-002/spec.md`) | The only new data is two flags in the open page's memory. Offers stay in that memory only; the token is in an httpOnly session cookie; parts, password and token stay out of logs. |
| S7 | PASS | none | npm run test:unit -- login-route auth-fetch dashboard-guard (`docs/spec/INIT-MK47APP-002/manifest.yaml`) | Wave 1 needs nothing from wave 2, each task has a runnable proof, a stand-in replaces mk47app-api, and wave 2 ends in browser checks of recording. The case-to-task gap is scored in S9. |
| S8 | PASS | none | The signed contract is the authority; the values a builder needs are repeated here. (`docs/spec/INIT-MK47APP-002/spec.md`) | The paths, stock values and formats are now in interfaces, and the tasks that need them load interfaces and acceptance-tests. |
| S9 | FAIL | should-fix | open for the owner, point 3 of the spec (`docs/spec/INIT-MK47APP-002/spec.md`) | Findings 2 and 3. All four points of round 1 are fixed; these are new. |
| S10 | PASS | none | The signed PRD states nothing about an invalid request. (`docs/spec/INIT-MK47APP-002/spec.md`) | The round 1 finding is closed: Q6 now records the owner's answer, no confirmation is dropped without a changed part, and MSG-05 is the message CTR-01 names. No MSG-04 shows on a blocked ask, unlike the wording of JRN-03 step 3; REQ-04 asks for MSG-04 only while the outcome is not yet known, and here it is known at once. The spec puts this to the owner (points 4 and 5). |

## recommendation

**pass** — no critical row fails. The should-fix findings are best fixed before the spec gate.

1. (S5) TCS-075 (test-cases.md lines 244-248) contradicts CTR-01. It has the stand-in answer INVALID_REQUEST to dates such as 05/01/2027 and expects the route to answer 422. CTR-01 says of start_date and end_date: 'absent or any other string counts as not stated', and only a value that is not a string is INVALID_REQUEST. The real reply is 422 MISSING_PART with the date's part, so the route answers 200 refused and the screen shows MSG-02 naming the date. The route's code is right either way, so the build does not go wrong, but the case would put a false reply into the shared stand-in and would fail against mk47app-api. Fix: the stand-in answers MISSING_PART for that date, and the case expects 200 refused with that part. The spec's field table (spec.md line 131) should say the same in a few words.
2. (S9) Cases that need a screen are given only to tasks whose proof cannot run one. TCS-001, TCS-006, TCS-067, TCS-068 and TCS-069 name TSK-W1-02 or TSK-W1-03, whose proofs are unit tests of the routes, session, authFetch and layout guard; the browser task TSK-W1-04 has only TCS-002 and an exit criterion for ACT-16 alone. TCS-030, TCS-031, TCS-038, TCS-062 and TCS-073 name TSK-W2-02 or TSK-W2-03; the only test file of TSK-W2-03 is offer-messages.test.ts, and TSK-W2-04 must pass only the live acceptance tests. So the disabled record button, the date inputs and the autocomplete setting could be left untested with every proof passing. Fix: add these cases to TSK-W1-04 and TSK-W2-04, or add screen tests to TSK-W1-03 and TSK-W2-03.
3. (S9) Two callouts in the spec's manifest are out of date. Line 398 sends the owner to point 3 for unticking and ticking again after a lost reply, but that is point 2 of 'Open for the owner'. Lines 421-425 say test-cases.md is still the round 1 paper; it is on round 2. Signing the gate accepts the callouts, so they should be right.
4. (S10) No row fails as critical, so the rows derive pass. The five points under 'Open for the owner' are still unanswered and are the owner's to settle before the spec gate.

## manifest

```json
{
  "spec": "docs/spec/INIT-MK47APP-002/spec.md",
  "read": [
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/spec/INIT-MK47APP-002/review.md",
    "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
    "docs/grounding/INIT-MK47APP-002/report.md",
    "docs/grounding/INIT-MK47APP-002/questions.md",
    "docs/grounding/INIT-MK47APP-002/solution.md",
    "../mk47app-meta/docs/prd/INIT-MK47APP-002.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/openapi.yaml",
    ".harness/profile.yaml",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/testing-verify-flows.mdc",
    ".claude/skills/review-spec/SKILL.md",
    ".claude/skills/review-spec/references/spec-checks.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/judge-context.md",
    "prayog-skills/references/escalation.md",
    "prayog-skills/references/assumptions.md",
    "prayog-skills/references/sources.md",
    "prayog-skills/delivery-contract.yaml"
  ],
  "sources": [
    {
      "artifact": "spec",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/spec.md",
      "commit": "e214ed600cae57a96949d26c0c5fa6e219e74aab",
      "status": "unsigned"
    },
    {
      "artifact": "test-cases",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "commit": "e214ed600cae57a96949d26c0c5fa6e219e74aab",
      "status": "unsigned"
    },
    {
      "artifact": "work-manifest",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "commit": "e214ed600cae57a96949d26c0c5fa6e219e74aab",
      "status": "unsigned"
    },
    {
      "artifact": "grounding-report",
      "repo": "mk47app/mk47app-console",
      "path": "docs/grounding/INIT-MK47APP-002/report.md",
      "commit": "e214ed600cae57a96949d26c0c5fa6e219e74aab",
      "status": "unsigned"
    },
    {
      "artifact": "contract",
      "repo": "mk47app/mk47app-api",
      "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
      "commit": "c0a2b9c33ef387439ce8fc8766657e41c33c1664",
      "status": "signed"
    },
    {
      "artifact": "prd",
      "repo": "mk47app/mk47app-meta",
      "path": "docs/prd/INIT-MK47APP-002.md",
      "commit": "fafcc55302955ca25a6f3ae30084f20f0962225c",
      "status": "signed"
    }
  ],
  "callouts": [
    {
      "source": "spec",
      "what": "the spec is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit e214ed6 only"
    },
    {
      "source": "test-cases",
      "what": "the test-cases is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit e214ed6 only"
    },
    {
      "source": "work-manifest",
      "what": "the work-manifest is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit e214ed6 only"
    },
    {
      "source": "grounding-report",
      "what": "the grounding-report is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit e214ed6 only"
    },
    {
      "source": "contract",
      "what": "the signed CTR-01 files were read in mk47app-api because the spec cites them and mk47app-api has no spec for this item on its integration branch; the skill's read scope names the provider's spec, not its contract",
      "effect": "S3, S5, S8 and S10 use them"
    },
    {
      "source": "questions",
      "ref": "Q6",
      "what": "the owner's answer to Q6 reached the spec through the coordinator's message; this run has only the recorded answer and could not confirm it with the owner",
      "effect": "S10 passes on the record that the owner gave it; the owner sees it again at the sign-off"
    },
    {
      "source": "judge",
      "what": "besides the brief, the runtime put in context the reviewer's role text, CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, permission rules, a note on how to deliver the report, and two messages of the user to the coordinator, one asking that the API spec refuse dates not in the contract's format",
      "effect": "no verdict rests on them; finding 1 rests on CTR-01"
    }
  ],
  "rows": {
    "S1": {
      "verdict": "PASS",
      "quote": "After INVALID_REQUEST the parts and the tick stay (SDC-06).",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S2": {
      "verdict": "PASS",
      "quote": "There is no existing application code.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S3": {
      "verdict": "PASS",
      "quote": "`while_stock_lasts` (the offer lasts while stock lasts) and `held_until_end_date` (the shop holds the item in stock until the end date), neither one repeated",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S4": {
      "verdict": "PASS",
      "quote": "Chosen option: \"A refusal is an outcome\", because it carries every problem and leaves the error shape unchanged.",
      "source": "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
      "severity": "none",
      "covers": [
        "SDC-01",
        "SDC-02",
        "SDC-03",
        "SDC-04",
        "SDC-05",
        "SDC-06",
        "SDC-07",
        "SDC-08"
      ]
    },
    "S5": {
      "verdict": "FAIL",
      "quote": "The stand-in answers INVALID_REQUEST to a date that is not YYYY-MM-DD.",
      "source": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "severity": "should-fix"
    },
    "S6": {
      "verdict": "PASS",
      "quote": "two flags that an edit to a part clears",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S7": {
      "verdict": "PASS",
      "quote": "npm run test:unit -- login-route auth-fetch dashboard-guard",
      "source": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "severity": "none"
    },
    "S8": {
      "verdict": "PASS",
      "quote": "The signed contract is the authority; the values a builder needs are repeated here.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S9": {
      "verdict": "FAIL",
      "quote": "open for the owner, point 3 of the spec",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "should-fix"
    },
    "S10": {
      "verdict": "PASS",
      "quote": "The signed PRD states nothing about an invalid request.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    }
  },
  "recommend": {
    "action": "pass",
    "reasons": [
      {
        "id": "1",
        "rows": [
          "S5"
        ],
        "text": "TCS-075 (test-cases.md lines 244-248) contradicts CTR-01. It has the stand-in answer INVALID_REQUEST to dates such as 05/01/2027 and expects the route to answer 422. CTR-01 says of start_date and end_date: 'absent or any other string counts as not stated', and only a value that is not a string is INVALID_REQUEST. The real reply is 422 MISSING_PART with the date's part, so the route answers 200 refused and the screen shows MSG-02 naming the date. The route's code is right either way, so the build does not go wrong, but the case would put a false reply into the shared stand-in and would fail against mk47app-api. Fix: the stand-in answers MISSING_PART for that date, and the case expects 200 refused with that part. The spec's field table (spec.md line 131) should say the same in a few words."
      },
      {
        "id": "2",
        "rows": [
          "S9"
        ],
        "text": "Cases that need a screen are given only to tasks whose proof cannot run one. TCS-001, TCS-006, TCS-067, TCS-068 and TCS-069 name TSK-W1-02 or TSK-W1-03, whose proofs are unit tests of the routes, session, authFetch and layout guard; the browser task TSK-W1-04 has only TCS-002 and an exit criterion for ACT-16 alone. TCS-030, TCS-031, TCS-038, TCS-062 and TCS-073 name TSK-W2-02 or TSK-W2-03; the only test file of TSK-W2-03 is offer-messages.test.ts, and TSK-W2-04 must pass only the live acceptance tests. So the disabled record button, the date inputs and the autocomplete setting could be left untested with every proof passing. Fix: add these cases to TSK-W1-04 and TSK-W2-04, or add screen tests to TSK-W1-03 and TSK-W2-03."
      },
      {
        "id": "3",
        "rows": [
          "S9"
        ],
        "text": "Two callouts in the spec's manifest are out of date. Line 398 sends the owner to point 3 for unticking and ticking again after a lost reply, but that is point 2 of 'Open for the owner'. Lines 421-425 say test-cases.md is still the round 1 paper; it is on round 2. Signing the gate accepts the callouts, so they should be right."
      },
      {
        "id": "4",
        "rows": [
          "S10"
        ],
        "text": "No row fails as critical, so the rows derive pass. The five points under 'Open for the owner' are still unanswered and are the owner's to settle before the spec gate."
      }
    ]
  },
  "judge": {
    "mode": "sub-agent",
    "brief": "Run /review-spec INIT-MK47APP-002 in the repo at /home/manojkumar/projects/mk47app/mk47app-console. Read only the files your read scope allows; you have no other context.",
    "at": "/home/manojkumar/projects/mk47app/mk47app-console"
  },
  "round": 2,
  "history": [
    {
      "round": 1,
      "action": "stop",
      "failed": [
        "S8",
        "S9",
        "S10"
      ]
    }
  ],
  "carried": [
    {
      "row": "S8",
      "status": "resolved",
      "quote": "The signed contract is the authority; the values a builder needs are repeated here."
    },
    {
      "row": "S9",
      "status": "resolved",
      "quote": "**TCS-008 — Caller-supplied token is not a sign-in** (negative, BEH-08; TSK-W2-01)"
    },
    {
      "row": "S10",
      "status": "resolved",
      "quote": "The screen shows MSG-05, sends nothing by itself and keeps the parts, the tick and the identity."
    }
  ],
  "escalation": null,
  "handoff": {
    "stage": "review-spec",
    "outcome": "pass",
    "forge": {
      "title": "spec: INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/spec.md",
      "comment-from": "docs/spec/INIT-MK47APP-002/review.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/",
        "docs/specification/adr/adr-0001-refusal-is-an-outcome.md"
      ]
    }
  }
}
```

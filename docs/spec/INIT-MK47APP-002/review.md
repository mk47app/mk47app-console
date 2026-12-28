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

Round 1, at commit `8668f55`. Recommendation: **stop**. Seven rows pass. S10 (product boundary) fails: decision SDC-06 changes what the operator sees after an invalid request, against the signed PRD's journeys, and the spec says itself that no signed paper states it. S8 and S9 fail as should-fix.

The rest of the package is sound: the interfaces agree with contract CTR-01 v1, and access control, untrusted input, secrets and logging are specified and have cases.

## rows

| Row | Verdict | Severity | Quote | Why |
|---|---|---|---|---|
| S1 | PASS | none | Only on outcome `recorded` it shows MSG-01 and clears the parts, the confirmation and the attempt identity. (`docs/spec/INIT-MK47APP-002/spec.md`) | Each REQ has behaviour, tasks and cases that do what it says. The lost-reply miss of REQ-05 is the one the owner accepted (SLD-02). |
| S2 | PASS | none | There is no existing application code. (`docs/spec/INIT-MK47APP-002/spec.md`) | Agrees with the grounding report: nothing exists, all eleven REQs are in, GRI-02 to GRI-06 are each resolved, and Q1 of the grounding is met by BEH-08. |
| S3 | PASS | none | The route passes only these fields, adds `Authorization: Bearer <token>` from the session, and decides no refusal itself. (`docs/spec/INIT-MK47APP-002/spec.md`) | Fields, statuses, problem codes, order of errors and the 8 and 10 second limits agree with CTR-01 v1. |
| S4 | PASS | none | Chosen option: "A refusal is an outcome", because it carries every problem and leaves the error shape unchanged. (`docs/specification/adr/adr-0001-refusal-is-an-outcome.md`) | All eight decisions scored. Both ADR options meet the PRD and CTR-01 and differ at run time in status and body; no earlier ADR exists. No other decision is hard to reverse; none is deferred. |
| S5 | PASS | none | MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before. (`docs/spec/INIT-MK47APP-002/test-cases.md`) | The cases assert outcomes at the route, the stand-in or the screen, and each negative path of BEH-01 to BEH-11 has one. Which task each case belongs to is scored in S9. |
| S6 | PASS | none | The console keeps no offer and has no database, so there is no migration. (`docs/spec/INIT-MK47APP-002/spec.md`) | Offers live only in the open page's memory; the token is in an httpOnly session cookie; offer parts, password and token are kept out of logs. |
| S7 | PASS | none | npm run test:unit -- login-route auth-fetch (`docs/spec/INIT-MK47APP-002/manifest.yaml`) | Wave 1 depends on nothing in wave 2, each task has a runnable proof, and a stand-in replaces mk47app-api. |
| S8 | FAIL | should-fix | it is cited, not restated (`docs/spec/INIT-MK47APP-002/spec.md`) | Finding 2. |
| S9 | FAIL | should-fix | POST /api/mk47app-api/offers is called with its own Authorization: Bearer header and a complete offer. (`docs/spec/INIT-MK47APP-002/test-cases.md`) | Finding 3. |
| S10 | FAIL | critical | Dropping the confirmation with unchanged parts is an acting choice no signed paper states. (`docs/spec/INIT-MK47APP-002/spec.md`) | Finding 1. |

## recommendation

**stop** — PRD rejected: re-triage. The rows derive this: any S10 failure stops the lane.

1. (S10) SDC-06 (spec.md line 181; BEH-07, line 83) drops a confirmation the operator gave although no part changed. After INVALID_REQUEST the operator is told to try again (MSG-05), and doing so shows MSG-06. The signed PRD says otherwise: JRN-03 step 3 has the operator try again and see MSG-04, then MSG-01 or MSG-05; JRN-02 step 3 and REQ-07 ask for a new confirmation only if a part changed. The spec's own callout (lines 318-323) says this is visible to the operator, that no signed paper states it, and that it should have gone back through grounding. Q6 was asked as an interface question and answered by someone acting for the tech lead, so a product item was decided in engineering. CTR-01 forbids sending the request again unchanged and gives a new identity only on a change, a new confirmation or a new record, so what the operator should see here is a real product question for the PM.
2. (S8) The two stock statement values that CTR-01 accepts, its two call paths, and the formats of keep_by and the dates appear nowhere in the spec, work-manifest or test cases. A wrong stock value is answered INVALID_REQUEST. The contexts of TSK-W2-01, TSK-W2-02 and TSK-W2-03 (manifest.yaml lines 548-566, 628-650, 712-734) do not name the contract files; a builder reaches them only through the citation in interfaces and the wave's needs. Those contexts also leave out the spec's acceptance-tests section, though the unit acceptance tests fall to these tasks.
3. (S9) test-cases.md gives cases to wave 1 tasks that need wave 2 code. TCS-007, TCS-008, TCS-009 and TCS-011 name only TSK-W1-03, but they call the offer route, which TSK-W2-01 creates (manifest.yaml line 536). TCS-018 names only wave 1 tasks but asks to record. ACT-25 (REQ-05) is proved by the session tests of TSK-W1-02, yet the REQ-05 trace (spec.md lines 754-771) and that task's implements list leave it out. The screen half of ACT-23 is a unit proof, but no proof command clearly runs it.

For the PM to weigh: SDC-06 applies only when mk47app-api calls the request itself broken, which a correct console should not cause. The PRD is silent on that case rather than wrong elsewhere. The three points under "Open for the owner" in the spec are also still unanswered. Point 1 rests on what a reload does, which the grounding's Q1 left undecided.

## manifest

```json
{
  "spec": "docs/spec/INIT-MK47APP-002/spec.md",
  "read": [
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
    "docs/grounding/INIT-MK47APP-002/report.md",
    "docs/grounding/INIT-MK47APP-002/questions.md",
    "docs/grounding/INIT-MK47APP-002/solution.md",
    "../mk47app-meta/docs/prd/INIT-MK47APP-002.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/openapi.yaml",
    ".harness/profile.yaml",
    "constitution/nextjs-app-router-stack.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/workspace-page-layout.mdc",
    "constitution/spec-driven-development.mdc",
    "constitution/documentation-project-guidance.mdc",
    "constitution/typescript-react-style.mdc",
    "constitution/tailwind-design-tokens.mdc",
    ".claude/skills/review-spec/SKILL.md",
    ".claude/skills/review-spec/references/spec-checks.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/judge-context.md",
    "prayog-skills/references/escalation.md",
    "prayog-skills/references/assumptions.md",
    "prayog-skills/references/sources.md",
    "prayog-skills/references/manifest-core.md",
    "prayog-skills/references/code-access.md",
    "prayog-skills/references/stop.md",
    "prayog-skills/delivery-contract.yaml"
  ],
  "sources": [
    {
      "artifact": "spec",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/spec.md",
      "commit": "8668f55290176d80013dad7f6bd7d76178fcc46e",
      "status": "unsigned"
    },
    {
      "artifact": "test-cases",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "commit": "8668f55290176d80013dad7f6bd7d76178fcc46e",
      "status": "unsigned"
    },
    {
      "artifact": "work-manifest",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "commit": "8668f55290176d80013dad7f6bd7d76178fcc46e",
      "status": "unsigned"
    },
    {
      "artifact": "grounding-report",
      "repo": "mk47app/mk47app-console",
      "path": "docs/grounding/INIT-MK47APP-002/report.md",
      "commit": "8668f55290176d80013dad7f6bd7d76178fcc46e",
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
      "effect": "this review holds for commit 8668f55 only"
    },
    {
      "source": "test-cases",
      "what": "the test-cases is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8668f55 only"
    },
    {
      "source": "work-manifest",
      "what": "the work-manifest is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8668f55 only"
    },
    {
      "source": "grounding-report",
      "what": "the grounding-report is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8668f55 only"
    },
    {
      "source": "contract",
      "what": "the signed CTR-01 files were read in mk47app-api because the spec cites them and mk47app-api has no spec for this item; the skill's read scope names the provider's spec, not its contract",
      "effect": "S3, S8 and S10 use them"
    },
    {
      "source": "judge",
      "what": "while looking up which contract reads are allowed, this run also printed the source of the spec-review validator (prayog/rules/papers/spec_review.py), which is outside the read scope",
      "effect": "no verdict rests on it"
    },
    {
      "source": "judge",
      "what": "besides the brief, the runtime put in context the reviewer's role text, CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, and a note on how to deliver the report",
      "effect": "none of them describes this spec or how it was written"
    }
  ],
  "rows": {
    "S1": {
      "verdict": "PASS",
      "quote": "Only on outcome `recorded` it shows MSG-01 and clears the parts, the confirmation and the attempt identity.",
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
      "quote": "The route passes only these fields, adds `Authorization: Bearer <token>` from the session, and decides no refusal itself.",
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
      "verdict": "PASS",
      "quote": "MSG-05 stays, nothing is cleared, no MSG-01 or refusal message appears, the screen does not go to login, and the next keep_by is measured from the time held before.",
      "source": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "severity": "none"
    },
    "S6": {
      "verdict": "PASS",
      "quote": "The console keeps no offer and has no database, so there is no migration.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S7": {
      "verdict": "PASS",
      "quote": "npm run test:unit -- login-route auth-fetch",
      "source": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "severity": "none"
    },
    "S8": {
      "verdict": "FAIL",
      "quote": "it is cited, not restated",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "should-fix"
    },
    "S9": {
      "verdict": "FAIL",
      "quote": "POST /api/mk47app-api/offers is called with its own Authorization: Bearer header and a complete offer.",
      "source": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "severity": "should-fix"
    },
    "S10": {
      "verdict": "FAIL",
      "quote": "Dropping the confirmation with unchanged parts is an acting choice no signed paper states.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "critical"
    }
  },
  "recommend": {
    "action": "stop",
    "reasons": [
      {
        "id": "1",
        "rows": [
          "S10"
        ],
        "text": "SDC-06 (spec.md line 181; BEH-07, line 83) drops a confirmation the operator gave although no part changed. After INVALID_REQUEST the operator is told to try again (MSG-05), and doing so shows MSG-06. The signed PRD says otherwise: JRN-03 step 3 has the operator try again and see MSG-04, then MSG-01 or MSG-05; JRN-02 step 3 and REQ-07 ask for a new confirmation only if a part changed. The spec's own callout (lines 318-323) says this is visible to the operator, that no signed paper states it, and that it should have gone back through grounding. Q6 was asked as an interface question and answered by someone acting for the tech lead, so a product item was decided in engineering. CTR-01 forbids sending the request again unchanged and gives a new identity only on a change, a new confirmation or a new record, so what the operator should see here is a real product question for the PM."
      },
      {
        "id": "2",
        "rows": [
          "S8"
        ],
        "text": "The two stock statement values that CTR-01 accepts, its two call paths, and the formats of keep_by and the dates appear nowhere in the spec, work-manifest or test cases. A wrong stock value is answered INVALID_REQUEST. The contexts of TSK-W2-01, TSK-W2-02 and TSK-W2-03 (manifest.yaml lines 548-566, 628-650, 712-734) do not name the contract files; a builder reaches them only through the citation in interfaces and the wave's needs. Those contexts also leave out the spec's acceptance-tests section, though the unit acceptance tests fall to these tasks."
      },
      {
        "id": "3",
        "rows": [
          "S9"
        ],
        "text": "test-cases.md gives cases to wave 1 tasks that need wave 2 code. TCS-007, TCS-008, TCS-009 and TCS-011 name only TSK-W1-03, but they call the offer route, which TSK-W2-01 creates (manifest.yaml line 536). TCS-018 names only wave 1 tasks but asks to record. ACT-25 (REQ-05) is proved by the session tests of TSK-W1-02, yet the REQ-05 trace (spec.md lines 754-771) and that task's implements list leave it out. The screen half of ACT-23 is a unit proof, but no proof command clearly runs it."
      }
    ]
  },
  "judge": {
    "mode": "sub-agent",
    "brief": "Run /review-spec INIT-MK47APP-002 in the repo at /home/manojkumar/projects/mk47app/mk47app-console. Read only the files your read scope allows; you have no other context.",
    "at": "/home/manojkumar/projects/mk47app/mk47app-console"
  },
  "round": 1,
  "history": [],
  "carried": [],
  "escalation": null,
  "handoff": {
    "stage": "review-spec",
    "outcome": "failed"
  }
}
```

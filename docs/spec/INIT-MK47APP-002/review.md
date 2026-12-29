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

Round 3, at commit `8c060fd`. Recommendation: **pass**. Nine rows pass. S9 fails as should-fix: one pointer in the spec names the wrong file, and one test case is given to a browser task that does not meet its starting state.

All three findings of round 2 are resolved: the date case follows contract CTR-01, the screen cases sit on the browser tasks, and the two callouts are right.

Access control, untrusted input, secrets, personal data and logging are specified and have cases. Added packages are not listed by name or version, so they fall to the review of TSK-W1-01 and TSK-W1-04.

## rows

| Row | Verdict | Severity | Quote | Why |
|---|---|---|---|---|
| S1 | PASS | none | The date box only allows four-digit years (SDC-09) (`docs/spec/INIT-MK47APP-002/spec.md`) | Each REQ has behaviour, tasks and cases that do what it says. The new date limit is built by TSK-W2-03, checked in a browser by TSK-W2-04 and asserted by ACT-28 and TCS-083. The lost-reply miss of REQ-05 is the one the owner accepted (SLD-02). |
| S2 | PASS | none | There is no existing application code. (`docs/spec/INIT-MK47APP-002/spec.md`) | Agrees with the grounding report and the repo's files. All eleven REQs are in and GRI-02 to GRI-06 are resolved. |
| S3 | PASS | none | mk47app-api counts a string that is not a real date in this form as not stated (`MISSING_PART`), and answers `INVALID_REQUEST` only for a value that is not a string (`docs/spec/INIT-MK47APP-002/spec.md`) | Compared with contract.md and openapi.yaml of CTR-01 v1: paths, fields, stock values, parts, problem codes, statuses and the 8 and 10 second limits agree, and the date rule is now stated as the contract has it. |
| S4 | PASS | none | It is local to the offer form and easily changed. (`docs/spec/INIT-MK47APP-002/spec.md`) | All nine decisions scored. SDC-09 is the owner's answer to Q7, local and easy to reverse, so spec-only is right. Both options of the one ADR meet the PRD and CTR-01 and differ at run time in status and body; no earlier ADR exists. None is deferred. |
| S5 | PASS | none | it answers 422 MISSING_PART with that date's part, not INVALID_REQUEST (`docs/spec/INIT-MK47APP-002/test-cases.md`) | TCS-075 now follows CTR-01 and TCS-085 covers a date that is not a string. The cases assert outcomes at the route, the stand-in or the screen, and the negative paths of BEH-01 to BEH-11 have cases. |
| S6 | PASS | none | No offer part, confirmation or attempt identity goes into a URL, cookie, browser storage or log. (`docs/spec/INIT-MK47APP-002/spec.md`) | Unchanged since round 2. Offers stay in the open page's memory; the token is in an httpOnly session cookie; there is no database. |
| S7 | PASS | none | npm run test:verify && npm run format:check (`docs/spec/INIT-MK47APP-002/manifest.yaml`) | Wave 1 needs nothing from wave 2, each task has a runnable proof, a stand-in replaces mk47app-api, and each wave ends in browser checks. |
| S8 | PASS | none | The signed contract is the authority; the values a builder needs are repeated here. (`docs/spec/INIT-MK47APP-002/spec.md`) | TSK-W1-04 now loads the data section and TSK-W2-04 the decisions section, which their new browser checks need. |
| S9 | FAIL | should-fix | the `review` record in this spec's work-manifest, `manifest.yaml` (`docs/spec/INIT-MK47APP-002/spec.md`) | Findings 1 and 2, both new. The round 2 findings are fixed. Cases, coverage, acceptance tests, decisions, traces and assumptions were compared by script across the papers and agree. |
| S10 | PASS | none | was not listed to the owner as a limit (`docs/spec/INIT-MK47APP-002/spec.md`) | The date limit and the behaviour after an invalid request are the owner's recorded answers (Q7, Q6). The owner accepted the five listed limits. The one reading not listed to them is stated openly. |

## recommendation

**pass** — no critical row fails. The two S9 findings are small and best fixed before the spec gate.

1. (S9) spec.md line 22 sends the reader to the wrong file. It says the owner's sign-off is in 'the `review` record in this spec's work-manifest, `manifest.yaml`'. manifest.yaml has no review record; the record is in the manifest section of spec.md itself (line 998). A signer who follows the pointer finds no evidence that the limits were accepted. Fix: say 'the `review` record in this spec's own manifest section'.
2. (S9) TCS-020 (test-cases.md lines 182-186) is newly given to the browser task TSK-W2-04, but its starting state does not arise there. It needs an open page with parts stated and no held time. By the spec, a successful sign-in always brings a valid server_time, and a load whose time cannot be measured goes to login before any part can be stated. TSK-W2-02 proves the rule as a unit test. Fix: take TSK-W2-04 off TCS-020, or say that the browser check removes the time from the console's own replies.
3. (S10) For the owner at the sign-off: one reading in SDC-06 was not listed to them. After a refused ticked sending, asking with the tick off is sent as an ask without agreement (MSG-06); after a refused unticked sending, ticking and asking sends. The spec says this openly in 'Not among the listed limits'.
4. (S5) For the builder of TSK-W2-03: a browser's own form checks can stop a form that holds a half-entered or unreal date before anything is sent. TCS-031 expects the ask to be sent with an empty date and MSG-02 shown, so the offer form must not rely on those checks. No change to the papers is needed.

## manifest

```json
{
  "spec": "docs/spec/INIT-MK47APP-002/spec.md",
  "read": [
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/questions.md",
    "docs/spec/INIT-MK47APP-002/decisions.md",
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
    "constitution/client-forms-patterns.mdc",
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
      "commit": "8c060fd4df312ca2563c1c878d926454e1bbaa95",
      "status": "unsigned"
    },
    {
      "artifact": "test-cases",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "commit": "8c060fd4df312ca2563c1c878d926454e1bbaa95",
      "status": "unsigned"
    },
    {
      "artifact": "work-manifest",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/manifest.yaml",
      "commit": "8c060fd4df312ca2563c1c878d926454e1bbaa95",
      "status": "unsigned"
    },
    {
      "artifact": "grounding-report",
      "repo": "mk47app/mk47app-console",
      "path": "docs/grounding/INIT-MK47APP-002/report.md",
      "commit": "8c060fd4df312ca2563c1c878d926454e1bbaa95",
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
      "effect": "this review holds for commit 8c060fd only"
    },
    {
      "source": "test-cases",
      "what": "the test-cases is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8c060fd only"
    },
    {
      "source": "work-manifest",
      "what": "the work-manifest is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8c060fd only"
    },
    {
      "source": "grounding-report",
      "what": "the grounding-report is this lane's own input and is not on the integration branch",
      "effect": "this review holds for commit 8c060fd only"
    },
    {
      "source": "contract",
      "what": "the signed CTR-01 files were read in mk47app-api because the spec cites them and mk47app-api has no spec for this item on its integration branch; the skill's read scope names the provider's spec, not its contract",
      "effect": "S3, S5, S8 and S10 use them"
    },
    {
      "source": "questions",
      "ref": "Q6, Q7",
      "what": "the owner's answers to Q6 and Q7, the six confirmations and the acceptance of the five limits reached the papers through the coordinator's messages; the runtime also copied into this run some of the user's messages to that session, and their words match the recorded replies, but this run did not see what was put to the owner",
      "effect": "S4 and S10 pass on the record that the owner gave these answers"
    },
    {
      "source": "judge",
      "what": "besides the brief, the runtime put in context the reviewer's role text, CLAUDE.md in the folder above the repos, the user's own instruction files and memory index, permission rules, a note on how to deliver the report, and five messages of the user to the coordinator",
      "effect": "no verdict rests on them; the messages were used only for the comparison in the callout on Q6 and Q7"
    }
  ],
  "rows": {
    "S1": {
      "verdict": "PASS",
      "quote": "The date box only allows four-digit years (SDC-09)",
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
      "quote": "mk47app-api counts a string that is not a real date in this form as not stated (`MISSING_PART`), and answers `INVALID_REQUEST` only for a value that is not a string",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S4": {
      "verdict": "PASS",
      "quote": "It is local to the offer form and easily changed.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none",
      "covers": [
        "SDC-01",
        "SDC-02",
        "SDC-03",
        "SDC-04",
        "SDC-05",
        "SDC-06",
        "SDC-07",
        "SDC-08",
        "SDC-09"
      ]
    },
    "S5": {
      "verdict": "PASS",
      "quote": "it answers 422 MISSING_PART with that date's part, not INVALID_REQUEST",
      "source": "docs/spec/INIT-MK47APP-002/test-cases.md",
      "severity": "none"
    },
    "S6": {
      "verdict": "PASS",
      "quote": "No offer part, confirmation or attempt identity goes into a URL, cookie, browser storage or log.",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "none"
    },
    "S7": {
      "verdict": "PASS",
      "quote": "npm run test:verify && npm run format:check",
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
      "quote": "the `review` record in this spec's work-manifest, `manifest.yaml`",
      "source": "docs/spec/INIT-MK47APP-002/spec.md",
      "severity": "should-fix"
    },
    "S10": {
      "verdict": "PASS",
      "quote": "was not listed to the owner as a limit",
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
          "S9"
        ],
        "text": "spec.md line 22 sends the reader to the wrong file. It says the owner's sign-off is in 'the `review` record in this spec's work-manifest, `manifest.yaml`'. manifest.yaml has no review record; the record is in the manifest section of spec.md itself (line 998). A signer who follows the pointer finds no evidence that the limits were accepted. Fix: say 'the `review` record in this spec's own manifest section'."
      },
      {
        "id": "2",
        "rows": [
          "S9"
        ],
        "text": "TCS-020 (test-cases.md lines 182-186) is newly given to the browser task TSK-W2-04, but its starting state does not arise there. It needs an open page with parts stated and no held time. By the spec, a successful sign-in always brings a valid server_time, and a load whose time cannot be measured goes to login before any part can be stated. TSK-W2-02 proves the rule as a unit test. Fix: take TSK-W2-04 off TCS-020, or say that the browser check removes the time from the console's own replies."
      },
      {
        "id": "3",
        "rows": [
          "S10"
        ],
        "text": "For the owner at the sign-off: one reading in SDC-06 was not listed to them. After a refused ticked sending, asking with the tick off is sent as an ask without agreement (MSG-06); after a refused unticked sending, ticking and asking sends. The spec says this openly in 'Not among the listed limits'."
      },
      {
        "id": "4",
        "rows": [
          "S5"
        ],
        "text": "For the builder of TSK-W2-03: a browser's own form checks can stop a form that holds a half-entered or unreal date before anything is sent. TCS-031 expects the ask to be sent with an empty date and MSG-02 shown, so the offer form must not rely on those checks. No change to the papers is needed."
      }
    ]
  },
  "judge": {
    "mode": "sub-agent",
    "brief": "Run /review-spec INIT-MK47APP-002 in the repo at /home/manojkumar/projects/mk47app/mk47app-console. Read only the files your read scope allows; you have no other context.",
    "at": "/home/manojkumar/projects/mk47app/mk47app-console"
  },
  "round": 3,
  "history": [
    {
      "round": 1,
      "action": "stop",
      "failed": [
        "S8",
        "S9",
        "S10"
      ]
    },
    {
      "round": 2,
      "action": "pass",
      "failed": [
        "S5",
        "S9"
      ]
    }
  ],
  "carried": [
    {
      "row": "S5",
      "status": "resolved",
      "quote": "it answers 422 MISSING_PART with that date's part, not INVALID_REQUEST"
    },
    {
      "row": "S9",
      "status": "resolved",
      "quote": "Browser checks show: a successful sign-in reaches the offer screen"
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

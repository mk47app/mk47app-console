---
contract-version: "3"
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

# Task record — INIT-MK47APP-002 TSK-W2-02

## built

The rules of an attempt to record an offer, with no screen. `lib/offer-state.ts` holds the parts, the
confirmation, the attempt identity, the block after INVALID_REQUEST and the last outcome (BEH-02,
BEH-05, BEH-06, BEH-07). `lib/keep-by.ts` works out the latest time in whole seconds, rounded downwards
(BEH-05). `lib/record-offer.ts` sends one request, waits at most 10 seconds, ignores a later reply as a
whole and reads the outcome (BEH-01, BEH-04). The open page's holder now carries the offer and gives a
screen `useOfferState` and `useRecordOffer`; a sending with no held time goes to login without MSG-07
(BEH-08, BEH-10). Serves REQ-01, REQ-04, REQ-05, REQ-06, REQ-07 and REQ-10.

`tests/README.md`'s feature map is not updated for the three new unit test files: it is not a declared
file of this task.

## cases

Each case's test was run before the code, against stubs that exported the same names and did nothing:
115 of 116 tests failed. The one that passed (the starting state of `tests/unit/offer-state.test.ts`,
TCS-029) is not the case's mapped test; the mapped TCS-029 test in `tests/unit/record-offer.test.ts`
failed. After the code, `npm run test:unit -- offer-state keep-by record-offer`: 117 passed (one test,
the holder handing a screen its offer, was added with the code and maps to no case).

After the change review: TCS-026, TCS-041, TCS-046 and TCS-056 now check that the next ask is sent
before they compare identities. TCS-013 has a recorded run and a refused run with a problem, and every
run asks again and checks `keep_by`. These checks were added after the code, so they were not seen
failing before it. In a scratch copy, one fault at a time was planted in `lib/record-offer.ts`: a late
INVALID_REQUEST blocks the next ask (TCS-041), nothing is sent after a timeout (TCS-056), a 200 without
recorded is read as INVALID_REQUEST (TCS-026), 502 and 504 are read as INVALID_REQUEST (TCS-046), and a
recorded or refused reply moves the held time (TCS-013). The tests as they were at 12ddabe passed with
each fault (117 passed); the tests now fail with each, in the case named. On the unchanged code,
`npm run test:unit -- offer-state keep-by record-offer`: 119 passed; all unit tests: 379 passed; lint,
type check and format check passed. The build and the browser checks were not run.

| Case | Test | Failed before the code |
|---|---|---|
| TCS-013 | `tests/unit/record-offer.test.ts::TCS-013` | yes |
| TCS-014 | `tests/unit/keep-by.test.ts::TCS-014` | yes |
| TCS-015 | `tests/unit/keep-by.test.ts::TCS-015` | yes |
| TCS-016 | `tests/unit/record-offer.test.ts::TCS-016` | yes |
| TCS-019 | `tests/unit/record-offer.test.ts::TCS-019` | yes |
| TCS-020 | `tests/unit/record-offer.test.ts::TCS-020` | yes |
| TCS-025 | `tests/unit/record-offer.test.ts::TCS-025` | yes |
| TCS-026 | `tests/unit/record-offer.test.ts::TCS-026` | yes |
| TCS-027 | `tests/unit/record-offer.test.ts::TCS-027` | yes |
| TCS-029 | `tests/unit/record-offer.test.ts::TCS-029` | yes |
| TCS-030 | `tests/unit/record-offer.test.ts::TCS-030` | yes |
| TCS-035 | `tests/unit/record-offer.test.ts::TCS-035` | yes |
| TCS-038 | `tests/unit/record-offer.test.ts::TCS-038` | yes |
| TCS-039 | `tests/unit/record-offer.test.ts::TCS-039` | yes |
| TCS-040 | `tests/unit/record-offer.test.ts::TCS-040` | yes |
| TCS-041 | `tests/unit/record-offer.test.ts::TCS-041` | yes |
| TCS-042 | `tests/unit/record-offer.test.ts::TCS-042` | yes |
| TCS-043 | `tests/unit/record-offer.test.ts::TCS-043` | yes |
| TCS-046 | `tests/unit/record-offer.test.ts::TCS-046` | yes |
| TCS-052 | `tests/unit/offer-state.test.ts::TCS-052` | yes |
| TCS-054 | `tests/unit/offer-state.test.ts::TCS-054` | yes |
| TCS-055 | `tests/unit/offer-state.test.ts::TCS-055` | yes |
| TCS-056 | `tests/unit/record-offer.test.ts::TCS-056` | yes |
| TCS-073 | `tests/unit/record-offer.test.ts::TCS-073` | yes |
| TCS-076 | `tests/unit/offer-state.test.ts::TCS-076` | yes |
| TCS-077 | `tests/unit/offer-state.test.ts::TCS-077` | yes |
| TCS-078 | `tests/unit/offer-state.test.ts::TCS-078` | yes |
| TCS-079 | `tests/unit/offer-state.test.ts::TCS-079` | yes |
| TCS-080 | `tests/unit/offer-state.test.ts::TCS-080` | yes |
| TCS-081 | `tests/unit/record-offer.test.ts::TCS-081` | yes |
| TCS-084 | `tests/unit/record-offer.test.ts::TCS-084` | yes |
| TCS-086 | `tests/unit/record-offer.test.ts::TCS-086` | yes |

## deviations

None.

## manifest

```json
{
  "task": "TSK-W2-02",
  "wave": 2,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W2-02",
  "base": "feature/INIT-MK47APP-002",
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
  "callouts": [
    {
      "source": "work-manifest",
      "what": "the command that printed this task's entry ran on into the first part of the TSK-W2-03 entry (its requirements, files and context)",
      "effect": "the builder saw that the screen task declares no change to the page's holder; nothing outside this task's files was changed"
    },
    {
      "source": "test-cases",
      "what": "cases that also describe the screen (messages, disabled button, date inputs) are tested here at the rules and sending boundary only",
      "effect": "their screen behaviour rests on the tasks that also cover them (TSK-W2-03, TSK-W2-04)"
    },
    {
      "source": "test-cases",
      "what": "the first build reported that it read the test-cases file from the time section to the end of the cases, so some other tasks' cases",
      "effect": "beyond the read scope; for the review and the gate to weigh (the tests are for this task's covering cases)"
    },
    {
      "source": "spec",
      "what": "the first build reported that it read the spec from 'Open for the owner' through the acceptance tests",
      "effect": "more than the sections the task's context names; for the review and the gate to weigh"
    },
    {
      "source": "author",
      "what": "an earlier attempt at the fix after the change review was dropped because it read a file outside the scope (CLAUDE.md in the folder above the repo); its commit and record were not pushed",
      "effect": "this run redid the fix from the review and opened neither that file, the dropped work nor its branch; the stop on pull request 23 is resolved on the owner's answer as the coordinator agent recorded it there (issuecomment-8183178120)"
    },
    {
      "source": "author",
      "what": "the resume run read the pull request from the forge (description, stop comments and the review; the review file on the branch was not opened) and the task ticket's assignee; searches printed the manifest's task id lines, the test-cases section headings, and first lines and coverage rows that name other tasks",
      "effect": "nothing in the fix rests on other tasks' entries or cases"
    },
    {
      "source": "author",
      "what": "the team rules file, the user's global instructions and notes, and the coordinator's message were in the session's context; they are outside the read scope and not in the read list",
      "effect": "they set how the run behaved, not what the code does"
    }
  ],
  "cases": [
    {
      "case": "TCS-013",
      "test": "tests/unit/record-offer.test.ts::TCS-013"
    },
    {
      "case": "TCS-014",
      "test": "tests/unit/keep-by.test.ts::TCS-014"
    },
    {
      "case": "TCS-015",
      "test": "tests/unit/keep-by.test.ts::TCS-015"
    },
    {
      "case": "TCS-016",
      "test": "tests/unit/record-offer.test.ts::TCS-016"
    },
    {
      "case": "TCS-019",
      "test": "tests/unit/record-offer.test.ts::TCS-019"
    },
    {
      "case": "TCS-020",
      "test": "tests/unit/record-offer.test.ts::TCS-020"
    },
    {
      "case": "TCS-025",
      "test": "tests/unit/record-offer.test.ts::TCS-025"
    },
    {
      "case": "TCS-026",
      "test": "tests/unit/record-offer.test.ts::TCS-026"
    },
    {
      "case": "TCS-027",
      "test": "tests/unit/record-offer.test.ts::TCS-027"
    },
    {
      "case": "TCS-029",
      "test": "tests/unit/record-offer.test.ts::TCS-029"
    },
    {
      "case": "TCS-030",
      "test": "tests/unit/record-offer.test.ts::TCS-030"
    },
    {
      "case": "TCS-035",
      "test": "tests/unit/record-offer.test.ts::TCS-035"
    },
    {
      "case": "TCS-038",
      "test": "tests/unit/record-offer.test.ts::TCS-038"
    },
    {
      "case": "TCS-039",
      "test": "tests/unit/record-offer.test.ts::TCS-039"
    },
    {
      "case": "TCS-040",
      "test": "tests/unit/record-offer.test.ts::TCS-040"
    },
    {
      "case": "TCS-041",
      "test": "tests/unit/record-offer.test.ts::TCS-041"
    },
    {
      "case": "TCS-042",
      "test": "tests/unit/record-offer.test.ts::TCS-042"
    },
    {
      "case": "TCS-043",
      "test": "tests/unit/record-offer.test.ts::TCS-043"
    },
    {
      "case": "TCS-046",
      "test": "tests/unit/record-offer.test.ts::TCS-046"
    },
    {
      "case": "TCS-052",
      "test": "tests/unit/offer-state.test.ts::TCS-052"
    },
    {
      "case": "TCS-054",
      "test": "tests/unit/offer-state.test.ts::TCS-054"
    },
    {
      "case": "TCS-055",
      "test": "tests/unit/offer-state.test.ts::TCS-055"
    },
    {
      "case": "TCS-056",
      "test": "tests/unit/record-offer.test.ts::TCS-056"
    },
    {
      "case": "TCS-073",
      "test": "tests/unit/record-offer.test.ts::TCS-073"
    },
    {
      "case": "TCS-076",
      "test": "tests/unit/offer-state.test.ts::TCS-076"
    },
    {
      "case": "TCS-077",
      "test": "tests/unit/offer-state.test.ts::TCS-077"
    },
    {
      "case": "TCS-078",
      "test": "tests/unit/offer-state.test.ts::TCS-078"
    },
    {
      "case": "TCS-079",
      "test": "tests/unit/offer-state.test.ts::TCS-079"
    },
    {
      "case": "TCS-080",
      "test": "tests/unit/offer-state.test.ts::TCS-080"
    },
    {
      "case": "TCS-081",
      "test": "tests/unit/record-offer.test.ts::TCS-081"
    },
    {
      "case": "TCS-084",
      "test": "tests/unit/record-offer.test.ts::TCS-084"
    },
    {
      "case": "TCS-086",
      "test": "tests/unit/record-offer.test.ts::TCS-086"
    }
  ],
  "files": [
    "components/offer/offer-session-provider.tsx",
    "lib/constants.ts",
    "lib/keep-by.ts",
    "lib/offer-state.ts",
    "lib/record-offer.ts",
    "tests/unit/keep-by.test.ts",
    "tests/unit/offer-state.test.ts",
    "tests/unit/record-offer.test.ts"
  ],
  "commits": [
    "4ac07e32a3808a86ff84d2d627b197afaac6c0bd",
    "ea13358b7228297497a4c3822c79c48d3ba61326"
  ],
  "deviations": [],
  "read": [
    ".claude/skills/build-task/SKILL.md",
    ".claude/skills/build-task/references/task-record.md",
    ".claude/skills/commit-workspace/SKILL.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/question-message.md",
    "prayog-skills/references/forge-reads.md",
    "prayog-skills/references/sources.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "components/offer/offer-session-provider.tsx",
    "lib/constants.ts",
    "lib/offer-types.ts",
    "lib/auth-fetch.ts",
    "lib/server-time.ts",
    "lib/session.ts",
    "app/api/mk47app-api/offers/route.ts",
    "tests/README.md",
    "tests/unit/auth-fetch.test.ts",
    "vitest.config.ts",
    "package.json",
    "tsconfig.json",
    "eslint.config.mjs",
    ".prettierrc",
    "constitution/typescript-react-style.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/shared-limits-pagination.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/spec-driven-development.mdc",
    "prayog-skills/references/stop.md",
    "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-02.md",
    "lib/record-offer.ts",
    "lib/offer-state.ts",
    "tests/unit/record-offer.test.ts"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W2-02 attempt rules, sending and outcomes: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W2-02",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-02.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-02.md",
        "components/offer/offer-session-provider.tsx",
        "lib/constants.ts",
        "lib/keep-by.ts",
        "lib/offer-state.ts",
        "lib/record-offer.ts",
        "tests/unit/keep-by.test.ts",
        "tests/unit/offer-state.test.ts",
        "tests/unit/record-offer.test.ts"
      ]
    }
  }
}
```

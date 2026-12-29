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

# TSK-W2-03: offer screen, stating, confirming, waiting and every message

## built

The offer screen now has its form: the six text and date parts, the two stock
statements, the tick for the shop's agreement and the record button, under a
header slot with the title and in one card. It shows each message of the spec's
table except MSG-07, which the login screen already shows. Serves BEH-01 to
BEH-05, BEH-07, BEH-10 and BEH-11 (REQ-01 to REQ-05, REQ-07, REQ-10, REQ-11).

Two things the form does that the spec does not spell out, both found with a
real browser:

- The form has `noValidate`. Without it the browser's own check stops the submit
  when a date box holds an unreal date, so nothing is sent and MSG-02 never shows
  (BEH-03, TCS-031).
- A half typed date has no value, so clearing the parts left its segments in the
  box after a recorded outcome. The date boxes are now emptied then (BEH-04,
  TCS-042).

## cases

Each case has a test of its name in `tests/unit/offer-messages.test.ts`. The
repo has no DOM test runner, so a test calls the form's own handlers and reads
the markup rendered on the server. Every case test failed against empty stand-ins
of the form and the message file before the code was written. The two checks
added for the browser findings (in TCS-031 and TCS-042) each failed before its
fix.

| Case | Test |
|---|---|
| TCS-023 | `tests/unit/offer-messages.test.ts::TCS-023` |
| TCS-025 | `tests/unit/offer-messages.test.ts::TCS-025` |
| TCS-026 | `tests/unit/offer-messages.test.ts::TCS-026` |
| TCS-027 | `tests/unit/offer-messages.test.ts::TCS-027` |
| TCS-028 | `tests/unit/offer-messages.test.ts::TCS-028` |
| TCS-029 | `tests/unit/offer-messages.test.ts::TCS-029` |
| TCS-030 | `tests/unit/offer-messages.test.ts::TCS-030` |
| TCS-031 | `tests/unit/offer-messages.test.ts::TCS-031` |
| TCS-032 | `tests/unit/offer-messages.test.ts::TCS-032` |
| TCS-033 | `tests/unit/offer-messages.test.ts::TCS-033` |
| TCS-034 | `tests/unit/offer-messages.test.ts::TCS-034` |
| TCS-035 | `tests/unit/offer-messages.test.ts::TCS-035` |
| TCS-036 | `tests/unit/offer-messages.test.ts::TCS-036` |
| TCS-037 | `tests/unit/offer-messages.test.ts::TCS-037` |
| TCS-038 | `tests/unit/offer-messages.test.ts::TCS-038` |
| TCS-042 | `tests/unit/offer-messages.test.ts::TCS-042` |
| TCS-043 | `tests/unit/offer-messages.test.ts::TCS-043` |
| TCS-046 | `tests/unit/offer-messages.test.ts::TCS-046` |
| TCS-054 | `tests/unit/offer-messages.test.ts::TCS-054` |
| TCS-059 | `tests/unit/offer-messages.test.ts::TCS-059` |
| TCS-062 | `tests/unit/offer-messages.test.ts::TCS-062` |
| TCS-073 | `tests/unit/offer-messages.test.ts::TCS-073` |
| TCS-078 | `tests/unit/offer-messages.test.ts::TCS-078` |
| TCS-079 | `tests/unit/offer-messages.test.ts::TCS-079` |
| TCS-081 | `tests/unit/offer-messages.test.ts::TCS-081` |
| TCS-083 | `tests/unit/offer-messages.test.ts::TCS-083` |
| TCS-084 | `tests/unit/offer-messages.test.ts::TCS-084` |

A scratch browser run in Chromium against a throwaway stand-in, not committed,
also saw: no year longer than four digits in either date box (TCS-083), an empty
string sent for 31 February (TCS-031), every field empty with autocomplete off
after going back (TCS-062), the button disabled and one request while waiting
(TCS-038). The committed browser checks of these cases are not part of this task.

## deviations

None.

## manifest

```json
{
  "task": "TSK-W2-03",
  "wave": 2,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W2-03",
  "base": "feature/INIT-MK47APP-002",
  "cases": [
    {
      "case": "TCS-023",
      "test": "tests/unit/offer-messages.test.ts::TCS-023"
    },
    {
      "case": "TCS-025",
      "test": "tests/unit/offer-messages.test.ts::TCS-025"
    },
    {
      "case": "TCS-026",
      "test": "tests/unit/offer-messages.test.ts::TCS-026"
    },
    {
      "case": "TCS-027",
      "test": "tests/unit/offer-messages.test.ts::TCS-027"
    },
    {
      "case": "TCS-028",
      "test": "tests/unit/offer-messages.test.ts::TCS-028"
    },
    {
      "case": "TCS-029",
      "test": "tests/unit/offer-messages.test.ts::TCS-029"
    },
    {
      "case": "TCS-030",
      "test": "tests/unit/offer-messages.test.ts::TCS-030"
    },
    {
      "case": "TCS-031",
      "test": "tests/unit/offer-messages.test.ts::TCS-031"
    },
    {
      "case": "TCS-032",
      "test": "tests/unit/offer-messages.test.ts::TCS-032"
    },
    {
      "case": "TCS-033",
      "test": "tests/unit/offer-messages.test.ts::TCS-033"
    },
    {
      "case": "TCS-034",
      "test": "tests/unit/offer-messages.test.ts::TCS-034"
    },
    {
      "case": "TCS-035",
      "test": "tests/unit/offer-messages.test.ts::TCS-035"
    },
    {
      "case": "TCS-036",
      "test": "tests/unit/offer-messages.test.ts::TCS-036"
    },
    {
      "case": "TCS-037",
      "test": "tests/unit/offer-messages.test.ts::TCS-037"
    },
    {
      "case": "TCS-038",
      "test": "tests/unit/offer-messages.test.ts::TCS-038"
    },
    {
      "case": "TCS-042",
      "test": "tests/unit/offer-messages.test.ts::TCS-042"
    },
    {
      "case": "TCS-043",
      "test": "tests/unit/offer-messages.test.ts::TCS-043"
    },
    {
      "case": "TCS-046",
      "test": "tests/unit/offer-messages.test.ts::TCS-046"
    },
    {
      "case": "TCS-054",
      "test": "tests/unit/offer-messages.test.ts::TCS-054"
    },
    {
      "case": "TCS-059",
      "test": "tests/unit/offer-messages.test.ts::TCS-059"
    },
    {
      "case": "TCS-062",
      "test": "tests/unit/offer-messages.test.ts::TCS-062"
    },
    {
      "case": "TCS-073",
      "test": "tests/unit/offer-messages.test.ts::TCS-073"
    },
    {
      "case": "TCS-078",
      "test": "tests/unit/offer-messages.test.ts::TCS-078"
    },
    {
      "case": "TCS-079",
      "test": "tests/unit/offer-messages.test.ts::TCS-079"
    },
    {
      "case": "TCS-081",
      "test": "tests/unit/offer-messages.test.ts::TCS-081"
    },
    {
      "case": "TCS-083",
      "test": "tests/unit/offer-messages.test.ts::TCS-083"
    },
    {
      "case": "TCS-084",
      "test": "tests/unit/offer-messages.test.ts::TCS-084"
    }
  ],
  "files": [
    "components/offer/offer-form.tsx",
    "components/offer/outcome-messages.tsx",
    "lib/offer-messages.ts",
    "data/locales/en/offers.json",
    "lib/i18n.ts",
    "app/(dashboard)/offers/new/page.tsx",
    "tests/unit/offer-messages.test.ts"
  ],
  "commits": [
    "16469bacc770c2b5a26ce2c19c64c722bf473647"
  ],
  "deviations": [],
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
  "callouts": [],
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
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "components/offer/offer-session-provider.tsx",
    "lib/offer-state.ts",
    "lib/record-offer.ts",
    "lib/i18n.ts",
    "app/(dashboard)/offers/new/page.tsx",
    "app/(dashboard)/layout.tsx",
    "app/layout.tsx",
    "app/globals.css",
    "lib/offer-types.ts",
    "lib/session.ts",
    "lib/auth-fetch.ts",
    "lib/keep-by.ts",
    "lib/constants.ts",
    "lib/server-time.ts",
    "app/api/mk47app-api/offers/route.ts",
    "components/ui/button.tsx",
    "components/ui/card.tsx",
    "components/ui/checkbox.tsx",
    "components/ui/input.tsx",
    "components/ui/label.tsx",
    "components/ui/textarea.tsx",
    "components/auth/login-form.tsx",
    "data/locales/en/common.json",
    "data/locales/en/auth.json",
    "docs/project-guidance/workspace-layout.md",
    "package.json",
    "tsconfig.json",
    "eslint.config.mjs",
    "vitest.config.ts",
    "playwright.config.ts",
    "README.md",
    ".harness/profile.yaml",
    ".github/prayog/policy.json",
    "tests/README.md",
    "tests/verify/sign-in.spec.ts",
    "tests/fixtures/mk47app-api-stub.mjs",
    "tests/unit/record-offer.test.ts",
    "tests/unit/dashboard-guard.test.ts",
    "tests/unit/i18n.test.ts",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/workspace-page-layout.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/typescript-react-style.mdc",
    "constitution/tailwind-design-tokens.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/spec-driven-development.mdc"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W2-03 offer screen with every message: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W2-03",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-03.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-03.md",
        "components/offer/offer-form.tsx",
        "components/offer/outcome-messages.tsx",
        "lib/offer-messages.ts",
        "data/locales/en/offers.json",
        "lib/i18n.ts",
        "app/(dashboard)/offers/new/page.tsx",
        "tests/unit/offer-messages.test.ts"
      ]
    }
  }
}
```

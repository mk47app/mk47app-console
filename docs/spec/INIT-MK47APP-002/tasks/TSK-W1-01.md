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

# INIT-MK47APP-002 TSK-W1-01: Set up the Next.js application, its checks and the unit test runner

## built

The Next.js application for mk47app-console with its `lint`, `typecheck`, `format:check`,
`test:unit` and `build` scripts, the Vitest runner, the root layout and design tokens, the shared
UI primitives, the English strings file with its key lookup, `.env.example` naming
`MK47APP_API_BASE_URL` (no `NEXT_PUBLIC_` form), and the tests readme. Lint, format and type checks
leave out the harness folders. It serves REQ-01 as groundwork; no behaviour (BEH) is built by this
task.

The code is commit `ff8ad4169eb95be25e15ee0449f1174b21356036`, built and pushed by an earlier run.
This run wrote none of it and changed no file of the task. It read the declared files other than
`package-lock.json`, ran `npm ci` and then the proof command on that commit (exit 0; 1 test file,
5 tests passed; the working tree stayed clean), and wrote this record.

About this run:

- The agent runtime put the bot team's `CLAUDE.md`, the user's global `CLAUDE.md` and the runtime's
  memory index into this run's context at start. This run did not open any of them, so they are not
  in `read`. They are stated here because their content was visible to the run.
- The open stops on the task ticket (issue 6) about earlier runs' reads are left open. This record
  does not settle them.
- Not opened, because the skill's read scope does not list them:
  `prayog-skills/references/next-step.md`, `sources.md`, `forge-reads.md` and `stop.md`, and the
  PRD sections the task's context names.
- The `plan` row in `sources` is as `prayog upstream build-task` printed it. The validator read the
  plan; this run did not open it.
- The first `prayog check build-task` on this record failed with `missing-source` (the contract, the
  work-manifest and the test cases). The `sources` rows and the test-cases lines were added; a second run failed with `bad-source` until
  each row had a `status`.
- The contract CTR-01 v1 was read at `9e0b774aeb16556d8dc9ef29343286e095a48aa9` of mk47app-api.
  Only the opening part of the output (summary and the start of its operations) reached the run.
  This task takes from it only the upstream's name, already fixed by SDC-01.

## cases

No test case covers this task (`prayog lint task plan` prints `cases: none`). In
`test-cases.md` this run read the opening and the lines naming TSK-W1-01: the task is listed as not
covered, and its scripts are recorded as having no case.

The task's declared test `tests/unit/i18n.test.ts` covers the key lookup in `lib/i18n.ts`. This run
saw it pass and did not see it fail.

## deviations

None.

## manifest

```json
{
  "task": "TSK-W1-01",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W1-01",
  "base": "feature/INIT-MK47APP-002",
  "cases": [],
  "files": [
    ".env.example",
    ".gitignore",
    ".prettierignore",
    ".prettierrc",
    "app/globals.css",
    "app/layout.tsx",
    "components/ui/button.tsx",
    "components/ui/card.tsx",
    "components/ui/checkbox.tsx",
    "components/ui/input.tsx",
    "components/ui/label.tsx",
    "components/ui/textarea.tsx",
    "data/locales/en/common.json",
    "eslint.config.mjs",
    "lib/i18n.ts",
    "lib/utils.ts",
    "next.config.ts",
    "package-lock.json",
    "package.json",
    "postcss.config.mjs",
    "tests/README.md",
    "tests/unit/i18n.test.ts",
    "tsconfig.json",
    "vitest.config.ts"
  ],
  "commits": ["ff8ad4169eb95be25e15ee0449f1174b21356036"],
  "deviations": [],
  "sources": [
    {"artifact": "work-manifest", "repo": "mk47app-console", "path": "docs/spec/INIT-MK47APP-002/manifest.yaml", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "test-cases", "repo": "mk47app-console", "path": "docs/spec/INIT-MK47APP-002/test-cases.md", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "plan", "repo": "mk47app-design", "path": "docs/plan/INIT-MK47APP-002.md", "commit": "ebb9443c42f6e8cdbca65d96d092cb743ea5846b", "status": "signed"},
    {"artifact": "contract", "repo": "mk47app-api", "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md", "commit": "9e0b774aeb16556d8dc9ef29343286e095a48aa9", "status": "signed"}
  ],
  "read": [
    ".claude/skills/build-task/SKILL.md",
    ".claude/skills/build-task/references/task-record.md",
    ".claude/skills/commit-workspace/SKILL.md",
    "prayog-skills/references/question-message.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    ".harness/profile.yaml",
    "constitution/nextjs-app-router-stack.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/tailwind-design-tokens.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/typescript-react-style.mdc",
    ".env.example",
    ".gitignore",
    ".prettierignore",
    ".prettierrc",
    "app/globals.css",
    "app/layout.tsx",
    "components/ui/button.tsx",
    "components/ui/card.tsx",
    "components/ui/checkbox.tsx",
    "components/ui/input.tsx",
    "components/ui/label.tsx",
    "components/ui/textarea.tsx",
    "data/locales/en/common.json",
    "eslint.config.mjs",
    "lib/i18n.ts",
    "lib/utils.ts",
    "next.config.ts",
    "package.json",
    "postcss.config.mjs",
    "tests/README.md",
    "tests/unit/i18n.test.ts",
    "tsconfig.json",
    "vitest.config.ts"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-01 application, checks and unit test runner: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W1-01",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-01.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-01.md",
        ".env.example",
        ".gitignore",
        ".prettierignore",
        ".prettierrc",
        "app/globals.css",
        "app/layout.tsx",
        "components/ui/button.tsx",
        "components/ui/card.tsx",
        "components/ui/checkbox.tsx",
        "components/ui/input.tsx",
        "components/ui/label.tsx",
        "components/ui/textarea.tsx",
        "data/locales/en/common.json",
        "eslint.config.mjs",
        "lib/i18n.ts",
        "lib/utils.ts",
        "next.config.ts",
        "package-lock.json",
        "package.json",
        "postcss.config.mjs",
        "tests/README.md",
        "tests/unit/i18n.test.ts",
        "tsconfig.json",
        "vitest.config.ts"
      ]
    }
  }
}
```

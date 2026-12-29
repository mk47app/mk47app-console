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

# TSK-W1-04 — sign-in browser checks, stand-in and first documents

## built

Playwright browser checks for sign-in (BEH-08, REQ-08, ACT-16) in `tests/verify/`, run by `npm run test:verify`
against a stand-in for mk47app-api built from the CTR-01 v1 sign-in examples. The same script runs the checks
tagged `@live` (TCS-001, 006, 067, 068, 069) against a running mk47app-api when `MK47APP_VERIFY_API_BASE_URL`
is set. Also the first README, specification (route map, as-built) and project-guidance documents, and the
updated `tests/README.md`. `@playwright/test` 1.66.1 is the one new dependency (SDC-07). No application code changed.

Proof: `npm run test:verify && npm run format:check`: 14 checks passed, format clean.

## cases

| Case | Test in `tests/verify/sign-in.spec.ts` | Failed before the code |
|---|---|---|
| TCS-001 | sign-in succeeds and reaches the offer screen | no; seen failing with the behaviour removed |
| TCS-002 | ACT-16 a wrong password, then an unreadable reply, each show MSG-07 | no; seen failing with the behaviour removed |
| TCS-003 | a reply of 200 without a token shows MSG-07 | no; seen failing with the behaviour removed |
| TCS-004 | an unreachable mk47app-api shows MSG-07 | no; seen failing with the behaviour removed |
| TCS-006 | sign-in with both fields empty shows MSG-07 | no; seen failing with the behaviour removed |
| TCS-067 | the login screen shows its form with a session | no; seen failing with the behaviour removed |
| TCS-068 | nothing the screen can read holds the token | no; seen failing with the behaviour removed |
| TCS-069 | a reload keeps the offer screen, a server restart asks to sign in | no; seen failing with the behaviour removed |

## deviations

None.

## manifest

```json
{
  "task": "TSK-W1-04",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W1-04",
  "base": "feature/INIT-MK47APP-002",
  "cases": [
    {
      "case": "TCS-001",
      "test": "tests/verify/sign-in.spec.ts::sign-in succeeds and reaches the offer screen",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the move to the offer screen removed: it stayed on /login."
    },
    {
      "case": "TCS-002",
      "test": "tests/verify/sign-in.spec.ts::ACT-16 a wrong password, then an unreadable reply, each show MSG-07",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the form passing no MSG-07 setter to submitSignIn, and again with the form never calling submitSignIn: no MSG-07 appeared, then no request was sent."
    },
    {
      "case": "TCS-003",
      "test": "tests/verify/sign-in.spec.ts::a reply of 200 without a token shows MSG-07",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the screen's status test removed (all six runs): MSG-07 did not appear."
    },
    {
      "case": "TCS-004",
      "test": "tests/verify/sign-in.spec.ts::an unreachable mk47app-api shows MSG-07",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the route answering success when mk47app-api is not reached, and the server limit raised to 30 seconds: the unreachable run got 200 and the no-reply run did not answer in time."
    },
    {
      "case": "TCS-006",
      "test": "tests/verify/sign-in.spec.ts::sign-in with both fields empty shows MSG-07",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with both inputs made required: nothing was submitted."
    },
    {
      "case": "TCS-067",
      "test": "tests/verify/sign-in.spec.ts::the login screen shows its form with a session",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the login page redirecting when there is a session: the form was not there."
    },
    {
      "case": "TCS-068",
      "test": "tests/verify/sign-in.spec.ts::nothing the screen can read holds the token",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the token put in the reply body, and again in a reply header: the check named the body, then the header."
    },
    {
      "case": "TCS-069",
      "test": "tests/verify/sign-in.spec.ts::a reload keeps the offer screen, a server restart asks to sign in",
      "failed-first": false,
      "why": "The behaviour was already built by TSK-W1-01 to W1-03, so the check passed on its first run. It was then seen to fail in a scratch copy of the app with the timer run of the session no longer compared: the offer screen was still shown after the restart."
    }
  ],
  "files": [
    "README.md",
    "docs/specification/README.md",
    "docs/specification/product/route-map.md",
    "docs/specification/as-built/implementation-status.md",
    "docs/project-guidance/README.md",
    "docs/project-guidance/workspace-layout.md",
    "playwright.config.ts",
    "tests/README.md",
    "tests/fixtures/mk47app-api-stub.mjs",
    "tests/verify/sign-in.spec.ts",
    "package.json",
    "package-lock.json"
  ],
  "commits": [
    "4f5af235fd924bff86e36b060afbee1d8fd9f4e2"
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
  "callouts": [
    {
      "source": "test-cases",
      "what": "TCS-068 says the token is in no reply header, but the signed spec keeps it in an httpOnly cookie, so the sign-in reply's Set-Cookie header carries it",
      "effect": "the check reads the case as headers a script can read: it exempts Set-Cookie only, and asserts that cookie is HttpOnly; for the review to check"
    },
    {
      "source": "contract",
      "what": "no running mk47app-api was used",
      "effect": "the checks have run against the stand-in only; the live mode was exercised against a second stand-in"
    },
    {
      "source": "plan",
      "what": "the plan was checked by prayog upstream and prayog lint task plan and not opened by the builder",
      "effect": "nothing in the build rests on its text"
    },
    {
      "source": "coordinator",
      "what": "the builder's prompt carried a TSK-W1-03 review finding (no unit test covers the line joining the login form to submitSignIn), and the bot team's CLAUDE.md and user memory were in context; no other task's record or review was opened",
      "effect": "TCS-002 was made to fail when MSG-07 does not appear after a submit"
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
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    ".harness/profile.yaml",
    ".github/prayog/policy.json",
    ".env.example",
    ".gitignore",
    ".prettierignore",
    "app/(auth)/login/page.tsx",
    "app/(dashboard)/layout.tsx",
    "app/(dashboard)/offers/new/page.tsx",
    "app/api/auth/login/route.ts",
    "app/layout.tsx",
    "app/page.tsx",
    "components/auth/login-form.tsx",
    "components/offer/offer-session-provider.tsx",
    "data/locales/en/auth.json",
    "eslint.config.mjs",
    "instrumentation.ts",
    "lib/auth.ts",
    "lib/bff.ts",
    "lib/constants.ts",
    "lib/env.ts",
    "lib/logging.ts",
    "lib/server-time.ts",
    "lib/session.ts",
    "lib/upstream-fetch.ts",
    "next.config.ts",
    "package.json",
    "tsconfig.json",
    "vitest.config.ts",
    "tests/README.md",
    "tests/unit/auth-fetch.test.ts",
    "tests/unit/bff.test.ts",
    "tests/unit/dashboard-guard.test.ts",
    "tests/unit/login-route.test.ts",
    "tests/unit/session.test.ts",
    "tests/unit/upstream-fetch.test.ts",
    "constitution/testing-verify-flows.mdc",
    "constitution/documentation-project-guidance.mdc",
    "constitution/spec-driven-development.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/code-guidelines-index.mdc",
    "constitution/workspace-page-layout.mdc",
    "constitution/typescript-react-style.mdc"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-04 sign-in browser checks, stand-in and first documents: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W1-04",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-04.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-04.md",
        "README.md",
        "docs/specification/README.md",
        "docs/specification/product/route-map.md",
        "docs/specification/as-built/implementation-status.md",
        "docs/project-guidance/README.md",
        "docs/project-guidance/workspace-layout.md",
        "playwright.config.ts",
        "tests/README.md",
        "tests/fixtures/mk47app-api-stub.mjs",
        "tests/verify/sign-in.spec.ts",
        "package.json",
        "package-lock.json"
      ]
    }
  }
}
```

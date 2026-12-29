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

# TSK-W1-03 — Sign-in: login route, login screen, shared reply reader and open-page holder

## built

Sign-in (BEH-08, REQ-08).

- `POST /api/auth/login` passes `username` and `password` to mk47app-api's
  `POST /api/v1/auth/login`, sets the session, and answers 200, 400, 401, 502 or
  504 with `x-server-time` as the spec's interfaces give.
- The login screen shows MSG-07 for every sign-in that does not succeed. It shows
  its form with or without a session.
- `lib/server-time.ts` reads `x-server-time`. `lib/auth-fetch.ts` reads it before
  it handles a 401.
- The open-page holder sits in the root layout. It keeps the held time and tells
  the login screen to show MSG-07 after a refused token.
- The offer page is guarded and still empty. Without a session, or when the time
  cannot be measured, it goes to login without MSG-07. `/` leads to it.

After the change review at `7243d3b` (outcome findings):

- TCS-002 (blocking): `submitSignIn` now also tells the screen when to show
  MSG-07, and the form only hands it `setRefused`. The tests assert MSG-07 for
  401, 502, 504, 400, an unreachable route and empty fields, and none for 200.
- REQ-08 (Content-Type): the sign-in route answers 400 and calls nothing unless
  the request's media type is `application/json`. This reads the interfaces' row
  "a body to this route that is not JSON" to cover a body not sent as JSON.
- REQ-08 (time pair): a refused sign-in whose reply has a valid `server_time`
  now rewrites the pair of an existing session of the current timer run.
- TCS-069: a unit test now runs `HoldLoadTime`'s effect (with `useEffect`
  replaced for that test) and checks that the loaded time is held.

Open for the spec's owner: the data section says both that the pair is rewritten
on every reply with a valid `server_time`, errors included, and that a console
server restart forces a new sign-in. For a session of an earlier timer run the
two disagree on a refused sign-in. The route leaves that session as it is, so
the restart still forces a new sign-in. No answer has been recorded.

Content-Type: every request this task sends with a body carries
`Content-Type: application/json`. The call to mk47app-api gets it from
`lib/upstream-fetch.ts` (TSK-W1-02); the login screen and `authFetch` set it on
calls to the console's own routes. Tests assert all three.

Limits of what the unit tests show:

- There is no DOM test runner. The login form's submit handler and the in-app
  move in a real browser are not run by these tests; TSK-W1-04's browser checks
  cover the sign-in screens. The screen side is tested through `submitSignIn`
  and server-side rendering, and `HoldLoadTime`'s effect only as described above.
- TCS-086 ends with the next request's `keep_by`, which TSK-W2-02 builds. Here the
  test shows the 401 reply's time is read and held before the 401 is handled.
- `useAuthFetch` has no caller until the recording screen exists.
- The offer page has no header or content slot yet (TSK-W2-03), and
  `tests/README.md` is not updated (TSK-W1-04 declares it).

Proof and checks, all run in this checkout after the last code edit:

- `npm run test:unit -- login-route auth-fetch dashboard-guard`: 74 passed.
- `npm run test:unit`: 162 passed.
- `npm run lint`, `npm run typecheck`, `npm run format:check`: pass.
- `npm run build`: passes.
- A smoke run of the built app against a throwaway stand-in (not committed):
  visit without a session redirected to `/login`; a wrong password gave 401; a
  sign-in set the cookie and the offer page rendered; after a server restart the
  offer page redirected to `/login`.
- A second smoke run after the review fixes: a `text/plain` sign-in was answered
  400 with no cookie; a refused sign-in with a session was answered 401 and
  renewed the pair; after a restart a refused sign-in set no cookie and the offer
  page redirected to `/login`.

## cases

All tests failed before the code, because the modules they import did not exist;
no assertion ran in that state.

Tests added or tightened after the review: 22 failed before the code change. The
`HoldLoadTime` test and the tests that a session is left as it was passed then,
because the code already did that. Each of these changes to the code made at
least one test fail: inverting the MSG-07 step, emptying `HoldLoadTime`'s effect,
dropping the pair's renewal, renewing a session of an earlier run, and dropping
the Content-Type check.

| Case | Test |
|---|---|
| TCS-001 | `tests/unit/login-route.test.ts` |
| TCS-002 | `tests/unit/login-route.test.ts` |
| TCS-003 | `tests/unit/login-route.test.ts` |
| TCS-004 | `tests/unit/login-route.test.ts` |
| TCS-005 | `tests/unit/login-route.test.ts` |
| TCS-006 | `tests/unit/login-route.test.ts` |
| TCS-010 | `tests/unit/login-route.test.ts` |
| TCS-065 | `tests/unit/login-route.test.ts` |
| TCS-066 | `tests/unit/dashboard-guard.test.ts` |
| TCS-067 | `tests/unit/dashboard-guard.test.ts` |
| TCS-068 | `tests/unit/login-route.test.ts` |
| TCS-069 | `tests/unit/dashboard-guard.test.ts` |
| TCS-070 | `tests/unit/login-route.test.ts` |
| TCS-071 | `tests/unit/login-route.test.ts` |
| TCS-086 | `tests/unit/auth-fetch.test.ts` |

## deviations

None.

## manifest

```json
{
  "task": "TSK-W1-03",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W1-03",
  "base": "feature/INIT-MK47APP-002",
  "sources": [
    {"artifact": "work-manifest", "repo": "mk47app/mk47app-console", "path": "docs/spec/INIT-MK47APP-002/manifest.yaml", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "test-cases", "repo": "mk47app/mk47app-console", "path": "docs/spec/INIT-MK47APP-002/test-cases.md", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "plan", "repo": "mk47app/mk47app-design", "path": "docs/plan/INIT-MK47APP-002.md", "commit": "ebb9443c42f6e8cdbca65d96d092cb743ea5846b", "status": "signed"},
    {"artifact": "contract", "repo": "mk47app/mk47app-api", "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md", "commit": "9e0b774aeb16556d8dc9ef29343286e095a48aa9", "status": "signed"}
  ],
  "callouts": [],
  "cases": [
    {"case": "TCS-001", "test": "tests/unit/login-route.test.ts::TCS-001"},
    {"case": "TCS-002", "test": "tests/unit/login-route.test.ts::TCS-002"},
    {"case": "TCS-003", "test": "tests/unit/login-route.test.ts::TCS-003"},
    {"case": "TCS-004", "test": "tests/unit/login-route.test.ts::TCS-004"},
    {"case": "TCS-005", "test": "tests/unit/login-route.test.ts::TCS-005"},
    {"case": "TCS-006", "test": "tests/unit/login-route.test.ts::TCS-006"},
    {"case": "TCS-010", "test": "tests/unit/login-route.test.ts::TCS-010"},
    {"case": "TCS-065", "test": "tests/unit/login-route.test.ts::TCS-065"},
    {"case": "TCS-066", "test": "tests/unit/dashboard-guard.test.ts::TCS-066"},
    {"case": "TCS-067", "test": "tests/unit/dashboard-guard.test.ts::TCS-067"},
    {"case": "TCS-068", "test": "tests/unit/login-route.test.ts::TCS-068"},
    {"case": "TCS-069", "test": "tests/unit/dashboard-guard.test.ts::TCS-069"},
    {"case": "TCS-070", "test": "tests/unit/login-route.test.ts::TCS-070"},
    {"case": "TCS-071", "test": "tests/unit/login-route.test.ts::TCS-071"},
    {"case": "TCS-086", "test": "tests/unit/auth-fetch.test.ts::TCS-086"}
  ],
  "files": [
    "app/api/auth/login/route.ts",
    "lib/server-time.ts",
    "lib/auth-fetch.ts",
    "components/offer/offer-session-provider.tsx",
    "app/(auth)/login/page.tsx",
    "components/auth/login-form.tsx",
    "data/locales/en/auth.json",
    "tests/unit/login-route.test.ts",
    "tests/unit/auth-fetch.test.ts",
    "app/layout.tsx",
    "lib/i18n.ts",
    "app/(dashboard)/layout.tsx",
    "app/(dashboard)/offers/new/page.tsx",
    "app/page.tsx",
    "tests/unit/dashboard-guard.test.ts"
  ],
  "commits": ["c27a8ad450d5ad4cc67c4a2f03948cee35930f81", "a6f6d4e6b5bca1b7378da8e9f14664f55a4e4fe7"],
  "deviations": [],
  "read": [
    ".claude/skills/build-task/SKILL.md",
    ".claude/skills/build-task/references/task-record.md",
    ".claude/skills/commit-workspace/SKILL.md",
    ".claude/skills/open-pr/SKILL.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/question-message.md",
    "prayog-skills/references/forge-reads.md",
    "prayog-skills/references/sources.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    ".harness/profile.yaml",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/workspace-page-layout.mdc",
    "constitution/nextjs-app-router-stack.mdc",
    "constitution/typescript-react-style.mdc",
    "package.json",
    "tsconfig.json",
    "next.config.ts",
    "eslint.config.mjs",
    "vitest.config.ts",
    ".prettierrc",
    ".env.example",
    "instrumentation.ts",
    "app/layout.tsx",
    "app/globals.css",
    "components/ui/button.tsx",
    "components/ui/input.tsx",
    "components/ui/label.tsx",
    "components/ui/card.tsx",
    "data/locales/en/common.json",
    "lib/auth.ts",
    "lib/bff.ts",
    "lib/bff-logging.ts",
    "lib/constants.ts",
    "lib/env.ts",
    "lib/i18n.ts",
    "lib/logging.ts",
    "lib/session.ts",
    "lib/upstream-fetch.ts",
    "tests/README.md",
    "tests/unit/i18n.test.ts",
    "tests/unit/bff.test.ts",
    "tests/unit/session.test.ts",
    "tests/unit/upstream-fetch.test.ts",
    "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-03.md",
    "app/api/auth/login/route.ts",
    "components/auth/login-form.tsx",
    "components/offer/offer-session-provider.tsx",
    "lib/auth-fetch.ts",
    "lib/server-time.ts",
    "tests/unit/login-route.test.ts",
    "tests/unit/dashboard-guard.test.ts"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-03 sign-in, login screen and open-page holder: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W1-03",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-03.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-03.md",
        "app/api/auth/login/route.ts",
        "lib/server-time.ts",
        "lib/auth-fetch.ts",
        "components/offer/offer-session-provider.tsx",
        "app/(auth)/login/page.tsx",
        "components/auth/login-form.tsx",
        "data/locales/en/auth.json",
        "tests/unit/login-route.test.ts",
        "tests/unit/auth-fetch.test.ts",
        "app/layout.tsx",
        "lib/i18n.ts",
        "app/(dashboard)/layout.tsx",
        "app/(dashboard)/offers/new/page.tsx",
        "app/page.tsx",
        "tests/unit/dashboard-guard.test.ts"
      ]
    }
  }
}
```

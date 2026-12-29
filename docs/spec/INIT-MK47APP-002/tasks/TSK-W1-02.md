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

# TSK-W1-02 — Server foundation: settings, logging, errors, upstream call, session and timer

## built

The server pieces the sign-in and offer routes will use (REQ-05, REQ-08, REQ-09; BEH-05,
BEH-08, BEH-09). No route or screen is part of this task.

- `lib/env.ts`, `lib/constants.ts`: server-only settings and shared values.
- `lib/logging.ts`, `lib/bff-logging.ts`, `instrumentation.ts`: one Pino root per process and
  the request lifecycle lines. An error is logged by name and code only, never its message.
- `lib/bff.ts`: `bffError`, `mapSignInStatus(status)` (401 for a 401, else 502),
  `mapUpstreamStatus(status, problemCodes)` (422 for `INVALID_REQUEST` only), `isServerTime`,
  `withServerTime` (`x-server-time`).
- `lib/upstream-fetch.ts`: one call to mk47app-api, keeping the base address's path prefix,
  limited to 10 seconds, no redirect followed, no retry.
- `lib/session.ts`, `lib/auth.ts`: the session cookie, its time pair, and the time worked out
  for a load from the server's forward-only timer.

What the routes (TSK-W1-03, TSK-W2-01) have to do with these:

- The sign-in route takes the status of a reply that is not a success from `mapSignInStatus`,
  which answers 502 for a 422 with `INVALID_REQUEST` and for 503. `mapUpstreamStatus` is the
  offer route's mapping only. The route (TSK-W1-03) also answers 502 for a 200 without a token
  or a valid `server_time`, and for an unreadable reply.
- `upstreamFetch` answers `reached: false` for unreachable or too slow; the route answers 504.
  It throws when `MK47APP_API_BASE_URL` is not set, so the route catches and answers 502.
- After a reply, the route calls `updateSessionTime(serverTime, receivedAt)` and
  `withServerTime(response, serverTime)`.

Choices the spec and constitution leave open:

- Inbound request lines are written unless `LOG_REQUESTS` or `LOG_API_INBOUND` is `false`;
  upstream call lines unless `LOG_UPSTREAM_CALLS` is `false`; errors always.
- The constitution's logging example reads a user id from the token. It is not done: the spec
  says the console does not read the token's content and logs no user id.

## cases

Every test below failed before the code: the three test files were run first and none could
load, because the modules did not exist. That shows the code was absent, not that each
assertion was seen failing on its own.

Review findings on `8ce95e0`, fixed in `c720635`:

- TCS-003 (blocking): the test named for a sign-in 422 called the offer route's mapping without
  the problem code. `mapSignInStatus` was added, the test now calls it (503 added), and a second
  test takes a 422 with `INVALID_REQUEST` through `upstreamFetch` to it. Those tests failed
  before the function existed. The statuses the old test checked against `mapUpstreamStatus`
  (200, 403, 422, 500) are still asserted by the TCS-058 test of that function.
- TCS-017 (advisory): a test in `upstream-fetch.test.ts` moves the mocked server timer while
  the call is out. It passed on the code as it was; in a scratch copy with the reading moved
  before the call it failed.

The routes and screens these cases name do not exist yet (TSK-W1-03, TSK-W1-04, TSK-W2-01), so
each case is tested here at the boundary of the server piece that carries it.

| Case | Tests | What is covered here |
|---|---|---|
| TCS-003 | `session.test.ts`, `bff.test.ts`, `upstream-fetch.test.ts` | no session without a token and a valid `server_time`; the sign-in status mapping answers 502 for 403, 422 (with `INVALID_REQUEST` too) and 500; the `{ error }` shape. The route's own answers are TSK-W1-03's |
| TCS-010 | `session.test.ts` | cookie attributes, in production and outside it |
| TCS-017 | `session.test.ts`, `upstream-fetch.test.ts` | same run, another run, missing and malformed values, wall clock changed; the timer is read after the reply arrived |
| TCS-058 | `bff.test.ts` | every status from 100 to 599 against every problem code |
| TCS-065 | `bff.test.ts`, `upstream-fetch.test.ts` | a valid `server_time` passed on unchanged, none otherwise |
| TCS-069 | `session.test.ts`, `upstream-fetch.test.ts` | measured after a reload, not after a restart |
| TCS-070 | `upstream-fetch.test.ts` | success, 401, unreadable and unreachable log no secret |

Proof, run on the code of `c720635`: `npm run test:unit -- session bff upstream-fetch` passed,
3 files and 83 tests. `npm run test:unit` (88 tests), `npm run lint`, `npm run typecheck`,
`npm run format:check` and `npm run build` passed.

## deviations

None.

## manifest

```json
{
  "task": "TSK-W1-02",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-MK47APP-002-TSK-W1-02",
  "base": "feature/INIT-MK47APP-002",
  "cases": [
    {"case": "TCS-003", "test": "tests/unit/session.test.ts::TCS-003: sets no session for a sign-in reply with %s"},
    {"case": "TCS-010", "test": "tests/unit/session.test.ts::TCS-010: in a %s run is HttpOnly, SameSite=Strict, ends with the browser"},
    {"case": "TCS-017", "test": "tests/unit/session.test.ts::TCS-017: in the same timer run is server_time plus the time passed, rounded down"},
    {"case": "TCS-058", "test": "tests/unit/bff.test.ts::TCS-058: answers 422 in no other case"},
    {"case": "TCS-065", "test": "tests/unit/bff.test.ts::TCS-065: a valid server_time is set unchanged on a %i reply"},
    {"case": "TCS-069", "test": "tests/unit/session.test.ts::TCS-069: is measured after a reload and cannot be after a server restart"},
    {"case": "TCS-070", "test": "tests/unit/upstream-fetch.test.ts::TCS-070: sign-in %s logs no username, password, token or user id"}
  ],
  "files": [
    "instrumentation.ts",
    "lib/auth.ts",
    "lib/bff-logging.ts",
    "lib/bff.ts",
    "lib/constants.ts",
    "lib/env.ts",
    "lib/logging.ts",
    "lib/session.ts",
    "lib/upstream-fetch.ts",
    "tests/unit/bff.test.ts",
    "tests/unit/session.test.ts",
    "tests/unit/upstream-fetch.test.ts"
  ],
  "commits": ["7811a74a3178dd9b3c932c6b6884386a058d6338", "c7206357373f42f0c45fb6d2e717dd2f0c250adf"],
  "deviations": [],
  "sources": [
    {"artifact": "work-manifest", "repo": "mk47app/mk47app-console", "path": "docs/spec/INIT-MK47APP-002/manifest.yaml", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "test-cases", "repo": "mk47app/mk47app-console", "path": "docs/spec/INIT-MK47APP-002/test-cases.md", "commit": "2b85d04d4ec2b7b1ddc863b4df47ffaf83fe9b34", "status": "signed"},
    {"artifact": "plan", "repo": "mk47app/mk47app-design", "path": "docs/plan/INIT-MK47APP-002.md", "commit": "ebb9443c42f6e8cdbca65d96d092cb743ea5846b", "status": "signed"},
    {"artifact": "contract", "repo": "mk47app/mk47app-api", "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md", "commit": "9e0b774aeb16556d8dc9ef29343286e095a48aa9", "status": "signed"}
  ],
  "callouts": [
    {"source": "work-manifest", "what": "beyond this task's entry, the run also read the top of the manifest (stamp and assumptions) and saw the task ids and depends_on lines of the other tasks", "effect": "nothing in the build rests on them"},
    {"source": "test-cases", "what": "the run read two blocks of the file that also hold cases of other tasks, not only the seven that cover this one", "effect": "for the review to weigh; the tests here are for the seven covering cases"},
    {"source": "plan", "what": "the plan was not opened by the builder: the row is the one prayog upstream printed", "effect": "the wave order rests on prayog lint task plan"},
    {"source": "author", "what": "the bot team's rules file, CLAUDE.md in the folder above the repos, the user's global instructions and notes, and the coordinator's message were in the session's context; they are outside the read scope and not in the read list", "effect": "they set how the run behaved, not what the code does"},
    {"source": "author", "what": "resume after review: the run read the review on pull request 18 from the forge (the review file on the branch was not opened), the ticket titles and labels of the item from an issue search, and the commit list and diff stat since the reviewed head", "effect": "the two findings are the only changes asked for"},
    {"source": "test-cases", "what": "the resume run read the TCS-003 and TCS-017 blocks and, with them, the opening lines of TCS-004 and TCS-018; a search for the two ids also printed the task and action table rows that name them", "effect": "nothing in the fix rests on the other cases"},
    {"source": "author", "what": "the resume run did not open the constitution or contract files again; they are in the read list from the first run", "effect": "the fix adds one status function and two tests in the style already there"}
  ],
  "read": [
    ".claude/skills/build-task/SKILL.md",
    ".claude/skills/build-task/references/task-record.md",
    ".claude/skills/commit-workspace/SKILL.md",
    ".claude/skills/open-pr/SKILL.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/forge-reads.md",
    "prayog-skills/references/question-message.md",
    "prayog-skills/references/sources.md",
    "docs/spec/INIT-MK47APP-002/manifest.yaml",
    "docs/spec/INIT-MK47APP-002/spec.md",
    "docs/spec/INIT-MK47APP-002/test-cases.md",
    "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "constitution/code-guidelines-index.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/spec-driven-development.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/typescript-react-style.mdc",
    ".harness/profile.yaml",
    ".github/prayog/policy.json",
    ".env.example",
    ".prettierrc",
    "data/locales/en/common.json",
    "eslint.config.mjs",
    "lib/i18n.ts",
    "next.config.ts",
    "package.json",
    "tests/README.md",
    "tests/unit/i18n.test.ts",
    "tests/unit/bff.test.ts",
    "tests/unit/upstream-fetch.test.ts",
    "lib/bff.ts",
    "lib/upstream-fetch.ts",
    "tsconfig.json",
    "vitest.config.ts"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-02 server foundation: INIT-MK47APP-002",
      "head_ref": "initiative/INIT-MK47APP-002-TSK-W1-02",
      "base_ref": "feature/INIT-MK47APP-002",
      "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md",
      "includable": [
        "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-02.md",
        "instrumentation.ts",
        "lib/auth.ts",
        "lib/bff-logging.ts",
        "lib/bff.ts",
        "lib/constants.ts",
        "lib/env.ts",
        "lib/logging.ts",
        "lib/session.ts",
        "lib/upstream-fetch.ts",
        "tests/unit/bff.test.ts",
        "tests/unit/session.test.ts",
        "tests/unit/upstream-fetch.test.ts"
      ]
    }
  }
}
```

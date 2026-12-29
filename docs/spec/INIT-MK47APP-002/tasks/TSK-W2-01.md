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

# TSK-W2-01 — Offer route: call mk47app-api and shape each reply

## built

`POST /api/mk47app-api/offers` (BEH-01 to BEH-03, BEH-05 to BEH-09, BEH-11; REQ-01 to REQ-03, REQ-05 to REQ-11). It passes CTR-01's ten fields to mk47app-api unchanged with the session's token, answers each row of the spec's reply table, sets `x-server-time` and renews the session's time pair on every reply with a valid `server_time`, and logs nothing of an offer. `lib/offer-types.ts` holds the body and reply types for the offer screen.

Choices a reviewer should check:

- **Session from before a console restart.** It is a session, so the ask is sent with its token and its time pair is renewed (spec, interfaces and data: "rewritten on every reply with a valid server_time, errors included"; 401 and no call only with no session). See the callout in the manifest.
- **A body not sent as `application/json`** is answered 400, as the sign-in route does.
- **A problem code outside CTR-01's list** is left out of the reply, as is every field of a problem other than `code` and a listed `part`.
- **Without a session** the 401 comes before the body is read.

## cases

Every test is in `tests/unit/offers-route.test.ts` and names its case. All were seen failing before the code: first with no route module (the file could not be imported), then against a stub route answering an empty 200, where 90 tests failed and 8 passed. Those 8 were six TCS-013 runs answered 200 and one unreachable run (other TCS-013 runs failed), and TCS-061. TCS-061 was shown able to fail after the code by adding a `GET` export (1 failed, 97 passed), then restored.

Several cases also have a screen part that belongs to the screen tasks (TSK-W2-02 to TSK-W2-04): the messages, what is cleared or kept, and the next `keep_by` (TCS-013, TCS-022, TCS-023, TCS-026, TCS-032, TCS-036, TCS-037, TCS-058, TCS-084). Here each is asserted at the route, and for TCS-013 also that `authFetch` leaves the held time as it was.

| Case | Test (first of its tests) |
|---|---|
| TCS-007 | `TCS-007: answers 401 and calls nothing` |
| TCS-008 | `TCS-008: a caller's own Authorization header is not a sign-in` |
| TCS-011 | `TCS-011: carries the session's token and no reply (%s) holds it` |
| TCS-012 | `TCS-012: %s carries x-server-time unchanged and renews the time pair` |
| TCS-013 | `TCS-013: %s with server_time %s has no header and keeps the time pair` |
| TCS-022 | `TCS-022: a 503 rewrites the pair, so a later load measures from its time` |
| TCS-023 | `TCS-023: a recorded offer answers 200 recorded with no problems` |
| TCS-024 | `TCS-024: sends the ten contract fields with identical values and no other` |
| TCS-026 | `TCS-026: a 200 with %s is answered 502` |
| TCS-032 | `TCS-032: several problems are answered 200 refused with every code and part` |
| TCS-036 | `TCS-036: a code outside the closed list is left out beside a known one` |
| TCS-037 | `TCS-037: a 422 with %s is answered 502` |
| TCS-044 | `TCS-044: no reply is answered 504 at 10 seconds and not asked again` |
| TCS-045 | `TCS-045: a %s is answered as an error, asked once` |
| TCS-048 | `TCS-048: %j is answered 400 and nothing is called` |
| TCS-058 | `TCS-058: answers 422 to INVALID_REQUEST only` |
| TCS-061 | `TCS-061: the route has no way to read an offer` |
| TCS-063 | `TCS-063: INVALID_REQUEST is logged as an error without content` |
| TCS-064 | `TCS-064: %s logs no part, confirmation, identity or token` |
| TCS-072 | `TCS-072: with base %s posts JSON to %s` |
| TCS-075 | `TCS-075: passes %s %s on unchanged and answers the refusal` |
| TCS-084 | `TCS-084: INVALID_REQUEST %s among other problems is answered 422` |
| TCS-085 | `TCS-085: passes %s %j on unchanged and answers 422` |

Proof: `npm run test:unit -- offers-route` — 98 passed. Also `npm run test:unit` (260 passed), `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`. The browser checks (`npm run test:verify`) were not run.

## deviations

None.

## manifest

```json
{
 "task": "TSK-W2-01",
 "wave": 2,
 "flow": "feature",
 "branch": "initiative/INIT-MK47APP-002-TSK-W2-01",
 "base": "feature/INIT-MK47APP-002",
 "cases": [
  {
   "case": "TCS-007",
   "test": "tests/unit/offers-route.test.ts::TCS-007: answers 401 and calls nothing"
  },
  {
   "case": "TCS-008",
   "test": "tests/unit/offers-route.test.ts::TCS-008: a caller's own Authorization header is not a sign-in"
  },
  {
   "case": "TCS-011",
   "test": "tests/unit/offers-route.test.ts::TCS-011: carries the session's token and no reply (%s) holds it"
  },
  {
   "case": "TCS-012",
   "test": "tests/unit/offers-route.test.ts::TCS-012: %s carries x-server-time unchanged and renews the time pair"
  },
  {
   "case": "TCS-013",
   "test": "tests/unit/offers-route.test.ts::TCS-013: %s with server_time %s has no header and keeps the time pair"
  },
  {
   "case": "TCS-022",
   "test": "tests/unit/offers-route.test.ts::TCS-022: a 503 rewrites the pair, so a later load measures from its time"
  },
  {
   "case": "TCS-023",
   "test": "tests/unit/offers-route.test.ts::TCS-023: a recorded offer answers 200 recorded with no problems"
  },
  {
   "case": "TCS-024",
   "test": "tests/unit/offers-route.test.ts::TCS-024: sends the ten contract fields with identical values and no other"
  },
  {
   "case": "TCS-026",
   "test": "tests/unit/offers-route.test.ts::TCS-026: a 200 with %s is answered 502"
  },
  {
   "case": "TCS-032",
   "test": "tests/unit/offers-route.test.ts::TCS-032: several problems are answered 200 refused with every code and part"
  },
  {
   "case": "TCS-036",
   "test": "tests/unit/offers-route.test.ts::TCS-036: a code outside the closed list is left out beside a known one"
  },
  {
   "case": "TCS-037",
   "test": "tests/unit/offers-route.test.ts::TCS-037: a 422 with %s is answered 502"
  },
  {
   "case": "TCS-044",
   "test": "tests/unit/offers-route.test.ts::TCS-044: no reply is answered 504 at 10 seconds and not asked again"
  },
  {
   "case": "TCS-045",
   "test": "tests/unit/offers-route.test.ts::TCS-045: a %s is answered as an error, asked once"
  },
  {
   "case": "TCS-048",
   "test": "tests/unit/offers-route.test.ts::TCS-048: %j is answered 400 and nothing is called"
  },
  {
   "case": "TCS-058",
   "test": "tests/unit/offers-route.test.ts::TCS-058: answers 422 to INVALID_REQUEST only"
  },
  {
   "case": "TCS-061",
   "test": "tests/unit/offers-route.test.ts::TCS-061: the route has no way to read an offer"
  },
  {
   "case": "TCS-063",
   "test": "tests/unit/offers-route.test.ts::TCS-063: INVALID_REQUEST is logged as an error without content"
  },
  {
   "case": "TCS-064",
   "test": "tests/unit/offers-route.test.ts::TCS-064: %s logs no part, confirmation, identity or token"
  },
  {
   "case": "TCS-072",
   "test": "tests/unit/offers-route.test.ts::TCS-072: with base %s posts JSON to %s"
  },
  {
   "case": "TCS-075",
   "test": "tests/unit/offers-route.test.ts::TCS-075: passes %s %s on unchanged and answers the refusal"
  },
  {
   "case": "TCS-084",
   "test": "tests/unit/offers-route.test.ts::TCS-084: INVALID_REQUEST %s among other problems is answered 422"
  },
  {
   "case": "TCS-085",
   "test": "tests/unit/offers-route.test.ts::TCS-085: passes %s %j on unchanged and answers 422"
  }
 ],
 "files": [
  "app/api/mk47app-api/offers/route.ts",
  "lib/offer-types.ts",
  "tests/unit/offers-route.test.ts"
 ],
 "commits": [
  "0c3d993ee6bceffb3c30f47c524b2c266dd4cbdc"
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
   "source": "spec",
   "what": "For a record ask with a session from before a console restart, two statements of the signed spec pull apart: the session pair is rewritten on every reply with a valid server_time, and a console server restart forces a new sign-in. The route follows the first: it sends the ask with the session's token and renews the pair. The restart statement is read as being about a load whose time cannot be measured.",
   "effect": "If an open page records after a restart and is then reloaded, no new sign-in is asked. The sign-in route treats a refused sign-in differently: it leaves such a session as it is."
  }
 ],
 "read": [
  ".claude/skills/build-task/SKILL.md",
  "prayog-skills/skills/build-task/references/task-record.md",
  ".claude/skills/commit-workspace/SKILL.md",
  ".claude/skills/commit-workspace/references/output-template.md",
  "prayog-skills/references/next-step.md",
  "prayog-skills/references/question-message.md",
  "prayog-skills/references/forge-reads.md",
  "prayog-skills/references/sources.md",
  "prayog-skills/delivery-contract.yaml",
  "docs/spec/INIT-MK47APP-002/manifest.yaml",
  "docs/spec/INIT-MK47APP-002/spec.md",
  "docs/spec/INIT-MK47APP-002/test-cases.md",
  "docs/specification/adr/adr-0001-refusal-is-an-outcome.md",
  "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
  "constitution/code-guidelines-index.mdc",
  "constitution/nextjs-bff-route-handlers.mdc",
  "constitution/nextjs-bff-server-auth.mdc",
  "constitution/typescript-react-style.mdc",
  "constitution/testing-verify-flows.mdc",
  ".harness/profile.yaml",
  "README.md",
  "package.json",
  "vitest.config.ts",
  "tests/README.md",
  "tests/unit/login-route.test.ts",
  "tests/unit/session.test.ts",
  "tests/unit/dashboard-guard.test.ts",
  "lib/session.ts",
  "lib/bff.ts",
  "lib/upstream-fetch.ts",
  "lib/bff-logging.ts",
  "lib/constants.ts",
  "lib/env.ts",
  "lib/logging.ts",
  "lib/i18n.ts",
  "lib/server-time.ts",
  "lib/auth-fetch.ts",
  "app/api/auth/login/route.ts",
  "components/offer/offer-session-provider.tsx",
  "data/locales/en/common.json",
  "data/locales/en/auth.json"
 ],
 "handoff": {
  "stage": "build-task",
  "outcome": "pass",
  "forge": {
   "title": "TSK-W2-01 offer route: INIT-MK47APP-002",
   "head_ref": "initiative/INIT-MK47APP-002-TSK-W2-01",
   "base_ref": "feature/INIT-MK47APP-002",
   "body-from": "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-01.md",
   "includable": [
    "docs/spec/INIT-MK47APP-002/tasks/TSK-W2-01.md",
    "app/api/mk47app-api/offers/route.ts",
    "lib/offer-types.ts",
    "tests/unit/offers-route.test.ts"
   ]
  }
 }
}
```

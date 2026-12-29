---
contract-version: "3"
skill: review-change
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: code-reviewer
lane: build
act: review
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-opus-5-6
---

# Change review: mk47app/mk47app-console, TSK-W1-04

Reviewed `mk47app/mk47app-console` pull request 20, task TSK-W1-04, at head `738864e8b0692664599a93c3a6eb7c6bc23cf4cb`. Outcome: **pass**, no blocking finding, three advisory.

This is a comment review by an agent. It is not an approval and does not verify the task.

## Findings

- `TCS-068` advisory: tests/verify/sign-in.spec.ts:272 turns every failure to read a reply body into an empty string, so a body that could not be read passes as holding no token. At this head no body was skipped, so the check holds today. Fix: allow the empty string only for redirects (status 300-399) and let any other failure fail the check.
- `REQ-08` advisory: docs/specification/as-built/implementation-status.md:8 and tests/README.md:46 name sign-in.spec.ts as the live check for 'Screens reachable only with a session', but no browser check visits /offers/new without a session; TCS-069 covers only a session from before a server restart. The case for a visit without a session is not one of this task's. Fix: say 'after a restart only' in both rows, or add the visit.
- `record: callouts` advisory: the pull request body says the builder printed spec sections the task's context does not name, printed more test cases than the covering ones, and listed a harness folder; the record's callouts name none of these. Fix: add them to the callouts of docs/spec/INIT-MK47APP-002/tasks/TSK-W1-04.md.

## What was checked

All runs were in a scratch copy of this head.

- **Proof:** `npm run test:verify && npm run format:check` passed: 14 browser checks, format clean. Lint, typecheck and the 162 unit tests also pass.
- **Cases:** TCS-001, 002, 003 (six runs), 004 (two runs), 006, 067, 068 and 069 each have a test named with the id that asserts the case's `then`. For TCS-004 the browser check allows up to 11 seconds; the reply came after 10.07 seconds, measured from before the click. The spec file leaves the exact limit to the unit tests.
- **"failed-first": false:** the reason holds, as the diff changes no application code. I broke the app five ways and the checks concerned failed each time: token in the reply body, token written to storage by the page (caught in the script file that held it, before the storage check), MSG-07 shown from the start, MSG-07 never shown, username trimmed.
- **TCS-068 and Set-Cookie:** the narrow reading is right. The spec keeps the token in an httpOnly cookie, so that header must carry it, and the check requires HttpOnly on it.
- **Live mode:** the five `@live` checks pass with `MK47APP_VERIFY_API_BASE_URL` set to a second copy of the stand-in. Nothing here has run against a real mk47app-api, as the documents say.
- **Route map:** `/`, `/login`, `/offers/new` and the 400 of the sign-in route answer as it says.
- **Scope:** the diff's files are the task's declared files plus its record.
- **Security:** no change to access control or input handling. No secret or real personal data: the credentials are the contract's made-up examples, and the live ones come from the environment. The stand-in listens on 127.0.0.1 only. The one dependency added, `@playwright/test` 1.66.1 (development only, asked for by SDC-07), brings `playwright` and `playwright-core`; all three lockfile hashes match the npm registry, and `npm audit` reports no vulnerability.

## manifest

```json
{
  "item": "INIT-MK47APP-002",
  "task": "TSK-W1-04",
  "head": "738864e8b0692664599a93c3a6eb7c6bc23cf4cb",
  "outcome": "pass",
  "findings": [
    {
      "ref": "TCS-068",
      "severity": "advisory",
      "finding": "tests/verify/sign-in.spec.ts:272 turns every failure to read a reply body into an empty string, so a body that could not be read passes as holding no token. At this head no body was skipped, so the check holds today. Fix: allow the empty string only for redirects (status 300-399) and let any other failure fail the check."
    },
    {
      "ref": "REQ-08",
      "severity": "advisory",
      "finding": "docs/specification/as-built/implementation-status.md:8 and tests/README.md:46 name sign-in.spec.ts as the live check for 'Screens reachable only with a session', but no browser check visits /offers/new without a session; TCS-069 covers only a session from before a server restart. The case for a visit without a session is not one of this task's. Fix: say 'after a restart only' in both rows, or add the visit."
    },
    {
      "ref": "record: callouts",
      "severity": "advisory",
      "finding": "the pull request body says the builder printed spec sections the task's context does not name, printed more test cases than the covering ones, and listed a harness folder; the record's callouts name none of these. Fix: add them to the callouts of docs/spec/INIT-MK47APP-002/tasks/TSK-W1-04.md."
    }
  ],
  "sources": [
    {
      "artifact": "task-record",
      "repo": "mk47app/mk47app-console",
      "path": "docs/spec/INIT-MK47APP-002/tasks/TSK-W1-04.md",
      "commit": "738864e8b0692664599a93c3a6eb7c6bc23cf4cb",
      "status": "unsigned"
    }
  ],
  "callouts": [
    {
      "source": "task-record",
      "what": "the task record is on the task branch only, not on the integration branch yet",
      "effect": "the review holds for the record at this head"
    }
  ],
  "handoff": {
    "stage": "review-change",
    "outcome": "pass"
  }
}
```

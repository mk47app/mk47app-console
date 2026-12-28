---
contract-version: "3"
skill: ground-solution
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: mk47app/mk47app-console
role: tech-lead
lane: spec
act: judge
actor: claude-code
actor-type: agent
on-behalf-of: kmanoj845
model: claude-sonnet-5-6
---

# Grounding report — INIT-MK47APP-002: mk47app-console

Verdict: **in**. The signed solution holds for this repo: there is no application code that it could conflict with. One product question was asked and answered by someone acting (Q1).

## in-or-out

mk47app-console is the consumer of contract CTR-01 v1 (sha256 `bebbf48071fa85893d280a57bbd1a5583eb94522d9f07688576a039a4075e041`). All three capabilities and all eleven requirements are in. Nothing exists yet for any of them; the whole repo was searched.

| REQ | CAP | Verdict | What this repo builds |
|---|---|---|---|
| REQ-01 | CAP-01 | in | the screen that states the shop and each part, takes the agreement confirmation, sends the attempt, shows MSG-01 and clears the stated parts |
| REQ-02 | CAP-01 | in | showing MSG-02 with each missing part that CTR-01 names |
| REQ-03 | CAP-01 | in | showing MSG-03, telling an end date before the start date from one already past |
| REQ-04 | CAP-01 | in | showing MSG-04 while waiting, for no longer than 10 seconds |
| REQ-05 | CAP-01 | in | showing MSG-05, and setting the latest time the offer may be kept (8 seconds after the operator asks, on mk47app-api's clock) |
| REQ-06 | CAP-01 | in | creating the attempt identity and keeping it for a repeat with nothing changed |
| REQ-07 | CAP-02 | in | dropping the confirmation on any change to a part, sending it with the attempt, showing MSG-06 |
| REQ-08 | CAP-03 | in | the sign-in screen, the server session that holds the token, and MSG-07 |
| REQ-09 | CAP-03 | in | sending the signed-in token with each attempt, so that mk47app-api can keep who and when (CTR-01 traces to it) |
| REQ-10 | CAP-03 | in | showing no recorded offer, no history and no record of who did what, and clearing the parts after a recorded outcome |
| REQ-11 | CAP-01 | in | showing MSG-08 |

## as-built

- At 36763b9 the repo holds no application code, package manifest or tests (CTR-01, REQ-01). Its own files are `.github/`, `.gitmodules`, the `constitution` submodule and empty `docs/grounding/`, `docs/migration/` and `docs/spec/`, beside the harness files. This matches the impact map.
- The paths `.harness/profile.yaml` names for the specification, as-built file, ADRs and tests do not exist (REQ-01).
- The constitution sets the shape for what is built: Next.js App Router, upstream calls only from the server, the session in an httpOnly cookie, user-facing text from locale files (CTR-01, REQ-08).

As built, by requirement (whole repo searched):

- REQ-01: no screen or server call to state or record an offer.
- REQ-02: no handling of a missing part and no MSG-02.
- REQ-03: no handling of refused dates and no MSG-03.
- REQ-04: no waiting state, MSG-04 or 10-second limit.
- REQ-05: no MSG-05 and no latest time for keeping an offer.
- REQ-06: no attempt identity.
- REQ-07: no agreement confirmation or MSG-06.
- REQ-08: no sign-in, login page, session or MSG-07.
- REQ-09: no token is held or sent with a request.
- REQ-10: no screen shows any offer or record of who did what.
- REQ-11: no shop part and no MSG-08.

## gaps

To be built, all new:

- The application itself (REQ-01).
- Sign-in with username and password, the server session holding the token, and MSG-07 (CTR-01, REQ-08).
- The offer screen: each part, the shop by name, the two stock statements, the agreement confirmation that drops on any change (REQ-01, REQ-07).
- The server call that records an attempt: attempt identity, latest time, mapping each outcome and problem to MSG-01 to MSG-08 (CTR-01, REQ-02, REQ-03, REQ-05, REQ-06, REQ-11).
- The waiting state and the 10-second failure (REQ-04, REQ-05).
- Keeping the stated parts and confirmation across a new sign-in on the same open screen (Q1, REQ-08).

## impact

No existing behaviour, data or caller changes: there is none (CTR-01). The console keeps no offer of its own and shows none (REQ-10). CTR-01 has no other consumer.

## harness

There is no test command: the repo has no package manifest and no `tests/` (REQ-01). The item's acceptance tests cannot run until the application and a test runner are set up (GRI-02).

## risks

- An offer kept in time whose reply does not reach the screen stays recorded, although the operator was told it was not (REQ-05); the owner accepted this for this item only.
- The latest time rests on mk47app-api's clock not being reset (ASM-18, REQ-05).
- A change made while MSG-04 shows drops the confirmation (SLD-04, REQ-07), and the stated parts are cleared if the outcome is recorded (CTR-01, REQ-10).
- CTR-01 states no reply for a sign-in that cannot be completed; the signed solution has a person who cannot sign in see MSG-07 (SLD-01, REQ-08).
- The test shop's name and the test operator's username and password are not set, and no one is named to set the operator up (REQ-08, REQ-11); a live check needs them.
- The constitution's error shape does not carry CTR-01's list of problems (REQ-02, GRI-03).

## questions

| Item | Route | Question | Answer |
|---|---|---|---|
| GRI-01 | product | Q1 in `questions.md` (REQ-08) | A, answered by someone acting |

Q1: the stated parts and the confirmation are still there after a new sign-in on the same open screen; nothing is sent by itself. It holds for this item only. It is to be settled again before real staff use the product; reload and sign-out are not decided. It does not change the signed solution.

Engineering items left for `/write-spec`: GRI-02 to GRI-06 (manifest).

## manifest

```json
{
  "item": "INIT-MK47APP-002",
  "sources": [
    {
      "artifact": "solution",
      "repo": "mk47app/mk47app-design",
      "path": "docs/solution/INIT-MK47APP-002.md",
      "commit": "650a00a72bcbde59b85066c8a7cf5f96b482742d",
      "status": "signed"
    },
    {
      "artifact": "impact",
      "repo": "mk47app/mk47app-design",
      "path": "docs/impact/INIT-MK47APP-002.md",
      "commit": "650a00a72bcbde59b85066c8a7cf5f96b482742d",
      "status": "signed"
    },
    {
      "artifact": "contract",
      "repo": "mk47app/mk47app-api",
      "path": "contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
      "commit": "c0a2b9c33ef387439ce8fc8766657e41c33c1664",
      "status": "signed"
    }
  ],
  "callouts": [
    {
      "source": "code",
      "what": "mk47app-console holds no product code, package manifest or tests at 36763b9",
      "effect": "no in row cites evidence; all of this repo's share is new"
    },
    {
      "source": "questions",
      "ref": "Q1",
      "what": "Q1 was answered by the decider acting for the product manager, not by the owner; the decider's note: settle it again before real staff use the product; reload and sign-out are not decided",
      "effect": "the retention of stated parts across a new sign-in holds for this item only, with test data and one test operator"
    },
    {
      "source": "assumption",
      "ref": "ASM-16",
      "what": "nobody has checked that the operator can record offers in a web console",
      "effect": "if false, another surface is needed and this repo's share changes"
    },
    {
      "source": "assumption",
      "ref": "ASM-18",
      "what": "nobody has checked that mk47app-api's clock is not reset between a reply and the next attempt; the owner accepted this for this item only until release",
      "effect": "if false, the latest time the console sets does not hold"
    },
    {
      "source": "author",
      "what": "this run had the bot team's rules file, CLAUDE.md in the folder above the repos, and messages from the coordinator session in context; they are outside the read scope and are not in the read list. A text search over this repo's own files also printed some matching lines from .github/prayog/",
      "effect": "the content rests on the coordinator's messages only through the answer to Q1, and on nothing from .github/prayog/"
    }
  ],
  "solution_source": {
    "repo": "mk47app/mk47app-design",
    "via": "clone",
    "sha": "194b54a4921fbbc2b7961b46e32678cf7def2679"
  },
  "read": [
    "docs/grounding/INIT-MK47APP-002/solution.md",
    "docs/grounding/INIT-MK47APP-002/questions.md",
    "../mk47app-design/docs/solution/INIT-MK47APP-002.md",
    "../mk47app-design/docs/impact/INIT-MK47APP-002.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/contract.md",
    "../mk47app-api/contracts/INIT-MK47APP-002-CTR-01/v1/openapi.yaml",
    "../mk47app-meta/docs/prd/INIT-MK47APP-002.md",
    "../mk47app-meta/.prayog/programme.json",
    "../mk47app-meta/.prayog/service-catalog-mk47app.yaml",
    ".harness/profile.yaml",
    ".gitmodules",
    ".github/CODEOWNERS",
    ".github/workflows/prayog.yml",
    "constitution/code-guidelines-index.mdc",
    "constitution/nextjs-app-router-stack.mdc",
    "constitution/nextjs-repository-layout.mdc",
    "constitution/nextjs-bff-server-auth.mdc",
    "constitution/nextjs-bff-route-handlers.mdc",
    "constitution/client-forms-patterns.mdc",
    "constitution/testing-verify-flows.mdc",
    "constitution/no-hardcoded-strings.mdc",
    "constitution/spec-driven-development.mdc",
    "constitution/documentation-project-guidance.mdc",
    ".claude/skills/ground-solution/SKILL.md",
    ".claude/skills/ground-solution/references/grounding.md",
    "prayog-skills/references/next-step.md",
    "prayog-skills/references/sources.md",
    "prayog-skills/references/assumptions.md",
    "prayog-skills/references/manifest-core.md",
    "prayog-skills/references/question-message.md",
    "prayog-skills/references/code-access.md",
    "prayog-skills/references/forge-reads.md",
    "prayog-skills/delivery-contract.yaml"
  ],
  "code_access": [
    "workspace"
  ],
  "caps": [
    {
      "id": "CAP-01",
      "verdict": "in",
      "why": "the screen that states an offer part by part and shows each outcome"
    },
    {
      "id": "CAP-02",
      "verdict": "in",
      "why": "taking the shop's agreement confirmation and dropping it on any change"
    },
    {
      "id": "CAP-03",
      "verdict": "in",
      "why": "the operator's sign-in, the server session, and showing no recorded offer"
    }
  ],
  "reqs": [
    {
      "id": "REQ-01",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "the screen that states the shop and each part, takes the agreement confirmation, sends the attempt, shows MSG-01 and clears the stated parts",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-02",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "showing MSG-02 with each missing part that CTR-01 names",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-03",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "showing MSG-03, telling an end date before the start date from one already past",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-04",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "showing MSG-04 while waiting, for no longer than 10 seconds",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-05",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "showing MSG-05, and setting the latest time the offer may be kept (8 seconds after the operator asks, on mk47app-api's clock)",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-06",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "creating the attempt identity and keeping it for a repeat with nothing changed",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-07",
      "cap": "CAP-02",
      "verdict": "in",
      "why": "dropping the confirmation on any change to a part, sending it with the attempt, showing MSG-06",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-08",
      "cap": "CAP-03",
      "verdict": "in",
      "why": "the sign-in screen, the server session that holds the token, and MSG-07",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-09",
      "cap": "CAP-03",
      "verdict": "in",
      "why": "sending the signed-in token with each attempt, so that mk47app-api can keep who and when (CTR-01 traces to it)",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-10",
      "cap": "CAP-03",
      "verdict": "in",
      "why": "showing no recorded offer, no history and no record of who did what, and clearing the parts after a recorded outcome",
      "evidence": [],
      "searched": [
        "."
      ]
    },
    {
      "id": "REQ-11",
      "cap": "CAP-01",
      "verdict": "in",
      "why": "showing MSG-08",
      "evidence": [],
      "searched": [
        "."
      ]
    }
  ],
  "contracts": [
    {
      "id": "CTR-01",
      "role": "consumer",
      "version": 1,
      "sha256": "bebbf48071fa85893d280a57bbd1a5583eb94522d9f07688576a039a4075e041",
      "evidence": [],
      "searched": [
        "."
      ]
    }
  ],
  "assumptions": [
    {
      "id": "ASM-16",
      "assumption": "the local operator can record offers in a web console where they work",
      "kind": "bet",
      "evidence": "assumed",
      "kills_shape": false,
      "confirm_by": {
        "who": "PM",
        "stage": "release"
      },
      "status": "accepted-risk",
      "status_note": "Carried from the impact map and the solution; code cannot settle it",
      "if_false": "a phone surface is needed and mk47app-web or mk47app-shopper comes in",
      "shown_false_by": "the operator cannot record an offer in the console from where they meet the shop"
    },
    {
      "id": "ASM-18",
      "assumption": "mk47app-api's clock is not reset between the reply mk47app-console took its time from and the keeping of the offer",
      "kind": "bet",
      "evidence": "assumed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "release"
      },
      "status": "accepted-risk",
      "status_note": "Accepted by the owner for this item only until release (solution decision packet Q5); this repo's code cannot settle it",
      "if_false": "the time limit is measured another way, such as holding the offer until a second call",
      "shown_false_by": "an offer is kept after the console reported failure for lateness, or an attempt sent in time is refused as late"
    },
    {
      "id": "ASM-19",
      "assumption": "mk47app-console's rules allow a token held in a server session and send a refused request to the login page",
      "kind": "code",
      "evidence": "observed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "spec"
      },
      "status": "confirmed",
      "status_note": "constitution/nextjs-bff-server-auth.mdc: httpOnly session cookie set by a route handler; authFetch redirects to login on 401. Checked by the tech-lead agent in this run",
      "if_false": "the spec has to define where the token is held"
    },
    {
      "id": "ASM-20",
      "assumption": "mk47app-console has no existing behaviour, name, state or limit that the solution or CTR-01 would change",
      "kind": "code",
      "evidence": "observed",
      "kills_shape": false,
      "confirm_by": {
        "who": "tech-lead",
        "stage": "spec"
      },
      "status": "confirmed",
      "status_note": "git ls-files at 36763b9 shows no application code (only .github, .gitmodules, constitution and empty docs folders, apart from harness files). Checked by the tech-lead agent in this run",
      "if_false": "the existing code has to be assessed for impact"
    }
  ],
  "items": [
    {
      "id": "GRI-01",
      "route": "product",
      "refs": [
        "REQ-08",
        "REQ-05"
      ],
      "text": "the signed papers do not say what happens to the stated parts when the sign-in is refused at the time of recording",
      "q": "Q1",
      "changes_solution": false
    },
    {
      "id": "GRI-02",
      "route": "engineering",
      "refs": [
        "REQ-01",
        "REQ-04"
      ],
      "text": "the repo has no application, test runner or test command, so the item's acceptance tests cannot run",
      "for_spec": "set up the Next.js application with a unit test runner in tests/unit, live verification in tests/verify, and the commands constitution/testing-verify-flows.mdc asks CI to run"
    },
    {
      "id": "GRI-03",
      "route": "engineering",
      "refs": [
        "CTR-01",
        "REQ-02",
        "REQ-03",
        "REQ-07",
        "REQ-11"
      ],
      "text": "constitution/nextjs-bff-route-handlers.mdc requires every route error to be { error: string }, while CTR-01 answers with several problems, each with a code and a part, and the console shows a message for each",
      "for_spec": "the shape in which the console's route handler passes every problem to the screen within the constitution, or an ADR for the departure"
    },
    {
      "id": "GRI-04",
      "route": "engineering",
      "refs": [
        "CTR-01",
        "REQ-08"
      ],
      "text": "a 401 redirect to the login page would drop the stated parts, the confirmation and the attempt identity that Q1 keeps; the login page has to show MSG-07, also for any sign-in that does not succeed (SLD-01)",
      "for_spec": "how the parts, confirmation and attempt identity survive a new sign-in on the same open screen, how MSG-07 is shown, and that nothing is sent by itself"
    },
    {
      "id": "GRI-05",
      "route": "engineering",
      "refs": [
        "CTR-01",
        "REQ-04",
        "REQ-05"
      ],
      "text": "the latest time is server_time from the latest reply plus time measured since, 8 seconds after the operator asks on the screen; the browser cannot call mk47app-api and server_time arrives at the console's server",
      "for_spec": "where server_time and the elapsed time are held and measured, how keep_by is worked out, and how the 10-second failure is enforced"
    },
    {
      "id": "GRI-06",
      "route": "engineering",
      "refs": [
        "CTR-01"
      ],
      "text": "constitution/nextjs-repository-layout.mdc names route folders by the upstream service named in docs/specification/product/, which does not exist, and no setting holds mk47app-api's address",
      "for_spec": "the upstream service name, the route paths, the server-only setting for the address, and the product and as-built documents to create"
    }
  ],
  "programme_repos": [
    "mk47app-meta",
    "mk47app-design",
    "mk47app-api",
    "mk47app-console",
    "mk47app-web",
    "mk47app-shopper"
  ],
  "harness": {
    "command": "none",
    "runs_acceptance": false,
    "item": "GRI-02"
  },
  "verdict": "in",
  "handoff": {
    "stage": "ground-solution",
    "outcome": "pass"
  }
}
```

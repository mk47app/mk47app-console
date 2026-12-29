---
status: accepted
date: 2026-12-28
concern: cross-cutting-convention
decision-makers: tech-lead
consulted: quality-engineer
informed: software-engineer
supersedes:
---

# A business refusal is an outcome of the console's route, not a route error

## Context and Problem Statement

The console's offer route calls mk47app-api over CTR-01 (contract: recording an offer). One 422 reply can carry
several problems, and the console shows a message for each (REQ-02, REQ-03, REQ-07, REQ-11).
`constitution/nextjs-bff-route-handlers.mdc` requires every route error to be `{ error: string }` through
`bffError`, and asks for upstream errors to be mapped to client status codes with `mapUpstreamStatus`. The repo
holds no route handler yet. The route's reply shape has to be fixed before the screen can be built.

## Decision Drivers

* The screen shows a message for every problem in the reply.
* The mandatory error shape stays as written.
* MSG-01 is shown only for an offer that was recorded.

## Considered Options

* A refusal is an outcome
* Status 422 with the problems in the error body

## Decision Outcome

Chosen option: "A refusal is an outcome", because it carries every problem and leaves the error shape unchanged.
The route answers 200 with `outcome` and `problems`. The option not chosen keeps status 422 and answers
`{ error, problems }`.

When mk47app-api answers 422 with offer problems, the route answers 200 with `{ "outcome": "refused",
"problems": [...] }`, each problem with its `code`, and its `part` where CTR-01 gives one. A lapsed or refused
sign-in (401), a failed or unreadable reply, no reply in time and INVALID_REQUEST stay errors with a non-2xx
status through `bffError`, shape `{ error: string }`.

Treating a 422 refusal as not being an upstream error is this record's interpretation. The constitution does not
state it.

### Consequences

* Good, because the screen reads every problem from one list and the error shape is untouched.
* Good, because later routes with several reasons for refusing have a convention to follow.
* Bad, because a refusal does not keep the upstream status, and a 200 alone does not mean success. Client code
  must read `outcome`.

### Confirmation

Unit tests of the route and of the client outcome reader: a 422 with several problems answers 200 `refused` with
all of them, and MSG-01 is shown only for `outcome` equal to `recorded`, never for a 200 alone.

## Pros and Cons of the Options

### A refusal is an outcome

* Good, because it meets the mandatory error shape.
* Bad, because the status no longer says that the offer was refused.

### Status 422 with the problems in the error body

* Good, because the status says the offer was refused and the list travels whole.
* Bad, because it departs from a mandatory rule that the shared error handling depends on.

## More Information

CTR-01 v1; REQ-02, REQ-03, REQ-07, REQ-11; spec decision SDC-02; spec questions log Q2. The answer to Q2 was given
by someone acting for the tech lead; the owner confirmed it at /resolve-spec (spec decision packet Q3), so this
record is `accepted`. No earlier ADR
exists in this repo.

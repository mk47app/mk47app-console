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
model: claude-sonnet-5-6
on-behalf-of: kmanoj845
---

# Questions — INIT-MK47APP-002

## Q1 — Stated parts after the sign-in is refused · round 1, 1 of 1

- question: When the operator asks to record and the sign-in has expired or is refused, what happens to the offer they had stated, once they sign in again?
- scenario: The operator states every part, confirms the shop's agreement and asks to record; the reply says the token is no longer accepted, so they see MSG-07 (this person cannot record an offer) and sign in again. The signed papers do not say whether what they typed is still there.
- example: When a request to record is answered that the sign-in is expired or refused, the console shows MSG-07 and asks the operator to sign in again; the stated parts and the confirmation are still there while the page stays open, and asking again with nothing changed is the same attempt.
- recommendation: A — It behaves like trying again after any other failed attempt, and it adds no second record. This item has one test operator and test data only, so the parts left on screen expose little.
- rests-on: a refused or expired token records nothing from that sending, and the console shows MSG-07 and has the operator sign in again [observed: contract CTR-01 v1 errors]; a repeat with the same attempt identity and parts records nothing more, and a new confirmation takes a new identity [observed: contract CTR-01 v1 operations]; the console's rules send a refused request to the login page, so keeping the parts has to be built [observed: constitution/nextjs-bff-server-auth.mdc]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | The parts and the confirmation are still there after sign-in; asking again with nothing changed is the same attempt | Nothing is typed twice; an offer already kept under that attempt is not recorded a second time | Whoever signs in next on that open screen sees the unrecorded parts |
| **B** | The parts are still there, but the operator confirms the shop's agreement again | Nothing is typed twice; the agreement is confirmed by the person now signed in | A new confirmation is a new attempt, so an offer whose reply was lost earlier can be recorded twice |
| **C** | The form is empty after sign-in | Nothing stated is left on the screen; least to build | The operator types everything again; an offer whose reply was lost earlier can be recorded twice |

- raiser: tech-lead
- blocks: true
- kind: user-visible
- answer: A. When the operator asks to record and the sign-in has expired or is refused, they see MSG-07 and nothing from that sending is recorded. After they sign in again on the same open screen, the stated parts and the shop-agreement confirmation are still there. Nothing is sent by itself: the operator asks to record again. If no part and no confirmation has changed, it is the same attempt, with the same identity and a new latest time. If any part is changed, the confirmation drops and must be given again, and it is a new attempt. This holds for this item only, with test data and one test operator.
- answered-by: acting
- round: 1
- applies-to: 1
- targets: SLD-01

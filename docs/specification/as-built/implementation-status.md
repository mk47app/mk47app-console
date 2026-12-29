# Implementation status

Nothing is deployed.

| Feature                                                 | Status | Unit                                                                                                               | Live verify                                                                  |
| ------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Sign-in (REQ-08)                                        | Built  | `login-route.test.ts`, `session.test.ts`, `upstream-fetch.test.ts`, `bff.test.ts`                                  | `sign-in.spec.ts`                                                            |
| Screens reachable only with a session                   | Built  | `dashboard-guard.test.ts`                                                                                          | `sign-in.spec.ts`                                                            |
| Return to login on a 401, with time held                | Built  | `auth-fetch.test.ts`                                                                                               | `record-offer.spec.ts`, for a 401 while recording, against the stand-in only |
| English strings and key lookup                          | Built  | `i18n.test.ts`                                                                                                     | none                                                                         |
| Recording an offer (REQ-01 to REQ-07, REQ-09 to REQ-11) | Built  | `offers-route.test.ts`, `offer-state.test.ts`, `keep-by.test.ts`, `record-offer.test.ts`, `offer-messages.test.ts` | `record-offer.spec.ts`, against the stand-in only                            |

## Testing harness

- Unit: Vitest, in `tests/unit/`.
- Live verify: Playwright, in `tests/verify/`, run by `npm run test:verify`.
- Stand-in for `mk47app-api`: `tests/fixtures/mk47app-api-stub.mjs`. It serves sign-in and the recording of an offer.
- Commands, against the stand-in and against a running `mk47app-api`:
  [tests/README.md](../../../tests/README.md).

The checks have not yet been run against a running `mk47app-api`.

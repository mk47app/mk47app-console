# Implementation status

Nothing is deployed.

| Feature                                  | Status                        | Unit                                                                              | Live verify       |
| ---------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------- | ----------------- |
| Sign-in (REQ-08)                         | Built                         | `login-route.test.ts`, `session.test.ts`, `upstream-fetch.test.ts`, `bff.test.ts` | `sign-in.spec.ts` |
| Screens reachable only with a session    | Built                         | `dashboard-guard.test.ts`                                                         | `sign-in.spec.ts` |
| Return to login on a 401, with time held | Built, no screen calls it yet | `auth-fetch.test.ts`                                                              | none              |
| English strings and key lookup           | Built                         | `i18n.test.ts`                                                                    | none              |
| Recording an offer                       | Not built                     | none                                                                              | none              |

## Testing harness

- Unit: Vitest, in `tests/unit/`.
- Live verify: Playwright, in `tests/verify/`, run by `npm run test:verify`.
- Stand-in for `mk47app-api`: `tests/fixtures/mk47app-api-stub.mjs`. It serves sign-in.
- Commands, against the stand-in and against a running `mk47app-api`:
  [tests/README.md](../../../tests/README.md).

The checks have not yet been run against a running `mk47app-api`.

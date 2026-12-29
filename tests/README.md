# Tests

## Layers

| Layer       | Where           | Needs a running stack                        | Command               |
| ----------- | --------------- | -------------------------------------------- | --------------------- |
| Unit        | `tests/unit/`   | No                                           | `npm run test:unit`   |
| Live verify | `tests/verify/` | Builds and starts the console and a stand-in | `npm run test:verify` |

## Browser checks

Once on a machine: `npx playwright install chromium`.

`npm run test:verify` builds the console, then runs every check. Ports 3100, 3101 and
4010 must be free.

### Against the stand-in

The default. `tests/fixtures/mk47app-api-stub.mjs` stands in for `mk47app-api`, built
from the examples of contract `INIT-MK47APP-002-CTR-01` v1. It serves sign-in and the
recording of an offer, and keeps no offer.

The record-offer checks type dates day first: they start the browser with the `en_GB`
language.

```bash
npm run test:verify
```

### Against a running mk47app-api

Give its address and the test operator set up in it. Never commit these values.

```bash
MK47APP_VERIFY_API_BASE_URL=http://127.0.0.1:8000 \
MK47APP_VERIFY_USERNAME=... \
MK47APP_VERIFY_PASSWORD=... \
npm run test:verify
```

The address above is an example. Only the checks tagged `@live` run: TCS-001, TCS-006,
TCS-067, TCS-068 and TCS-069. The others need replies that only the stand-in can be told
to give.

## Feature map

| Feature                                        | Unit                                                                                                                          | Live verify                                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Sign-in                                        | `tests/unit/login-route.test.ts`, `session.test.ts`, `upstream-fetch.test.ts`, `bff.test.ts`                                  | `tests/verify/sign-in.spec.ts`                                                            |
| Screens reachable only with a session          | `tests/unit/dashboard-guard.test.ts`                                                                                          | `tests/verify/sign-in.spec.ts`                                                            |
| Return to login on a 401, with time held       | `tests/unit/auth-fetch.test.ts`                                                                                               | `tests/verify/record-offer.spec.ts`, for a 401 while recording, against the stand-in only |
| Recording an offer                             | `tests/unit/offers-route.test.ts`, `offer-state.test.ts`, `keep-by.test.ts`, `record-offer.test.ts`, `offer-messages.test.ts` | `tests/verify/record-offer.spec.ts`, against the stand-in only                            |
| English strings and key lookup (`lib/i18n.ts`) | `tests/unit/i18n.test.ts`                                                                                                     | none                                                                                      |

## All checks

```bash
npm run lint && npm run typecheck && npm run format:check && npm run test:unit && npm run build && npm run test:verify
```

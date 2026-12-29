# Route map

## Upstream

The one upstream service is `mk47app-api`, over contract `INIT-MK47APP-002-CTR-01` v1.
Its address is the server-only setting `MK47APP_API_BASE_URL`. The browser never calls
it.

## Screens

| Path          | Shows                                          | Without a session     |
| ------------- | ---------------------------------------------- | --------------------- |
| `/`           | Redirects to `/offers/new`                     | Leads to `/login`     |
| `/login`      | The sign-in form, also when a session is there | Shown                 |
| `/offers/new` | The offer screen, with the form for one offer  | Redirects to `/login` |

`/offers/new` also redirects to `/login` when the time cannot be measured, as after a
console server restart. That sign-in shows no "cannot record" message.

## Routes of the console

| Route                          | Calls on `mk47app-api`    | Replies                                                                                                                    |
| ------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/login`         | `POST /api/v1/auth/login` | 200 `{}` and sets the session; 400, 401, 502 or 504 `{ error }` otherwise                                                  |
| `POST /api/mk47app-api/offers` | `POST /api/v1/offers`     | 200 `{ outcome, problems }`, `outcome` being `recorded` or `refused`; 400, 401, 422, 502, 503 or 504 `{ error }` otherwise |

The token is kept in an httpOnly session cookie. A reply that follows a readable
`mk47app-api` reply with a valid `server_time` carries it in `x-server-time`.

The offer route needs a session: without one it answers 401 and calls nothing. It passes
only the contract's fields on, with the session's token. A 200 alone does not mean
recorded: the screen reads `outcome`. 422 is used for `INVALID_REQUEST` only
([ADR 0001](../adr/adr-0001-refusal-is-an-outcome.md)). No route reads an offer.

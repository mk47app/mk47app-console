# mk47app-console

The screen where the test operator signs in and records an offer for a shop. It is a
Next.js app that calls `mk47app-api` from its server only. Nothing is deployed.

Sign-in is built. Recording an offer is not built yet: see
[what is live](docs/specification/as-built/implementation-status.md).

## Set up

Node 20.19 or later.

```bash
npm install
cp .env.example .env.local   # then fill in MK47APP_API_BASE_URL
npm run dev                  # http://localhost:3000
```

Open the console on `localhost` or over HTTPS.

## Settings

All are read on the server only. Never commit real values.

| Variable               | Meaning                                                   |
| ---------------------- | --------------------------------------------------------- |
| `MK47APP_API_BASE_URL` | Address of `mk47app-api`, with any path prefix. Required. |
| `LOG_LEVEL`            | Log level; `info` when unset.                             |
| `LOG_REQUESTS`         | Request lines; on unless `false`.                         |
| `LOG_UPSTREAM_CALLS`   | Lines for calls to `mk47app-api`; on unless `false`.      |
| `LOG_API_INBOUND`      | Lines for incoming route calls; on unless `false`.        |

## Checks

See [tests/README.md](tests/README.md).

## Documents

- [Specification](docs/specification/README.md): routes, decisions and what is live
- [Project guidance](docs/project-guidance/README.md): how the screens are laid out

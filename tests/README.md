# Tests

## Layers

| Layer | Where         | Needs a running stack | Command             |
| ----- | ------------- | --------------------- | ------------------- |
| Unit  | `tests/unit/` | No                    | `npm run test:unit` |

Browser checks in `tests/verify/` are not set up yet.

## Feature map

| Feature                                        | Unit                      | Live verify |
| ---------------------------------------------- | ------------------------- | ----------- |
| English strings and key lookup (`lib/i18n.ts`) | `tests/unit/i18n.test.ts` | none        |

## All checks

```bash
npm run lint && npm run typecheck && npm run format:check && npm run test:unit && npm run build
```

# AI Usage Log

> Curated record of how AI tools were used in this solution. One entry per work block:
> goal, representative prompts, what was accepted/adjusted/rejected and how it was verified.
> Final summary lives in `CHALLENGE_SUBMISSION.md`.

## Step 0 — Baseline and setup

- Goal/plan: verify the repo as-is (baseline), prepare gitignore/dockerignore and documentation skeletons.
- Representative prompt(s): "Review the repo and confirm the baseline flaws: 9-code generator, global Map, no persistence, Dockerfile without Prisma."
- AI output accepted/adjusted/rejected: baseline confirmation accepted after verifying it manually (typecheck + dev server + direct file reading).
- Verification: `pnpm typecheck` OK; dev server responds 200 on `/` and 404 on `/s/aa`.
- Own decision/tradeoff: fork + branch `jhon-barrios/url-shortener`; SQLite chosen over Postgres for reviewer reproducibility (see commits).
- Commit: 438735d chore: prepare repo for persistence and document AI workflow

## Step 1 — Pure domain in libs/engine + web rewiring

- Goal/plan: replace the global Map and the 9-code generator with a pure domain
  (link.ts, short-code.ts, url.ts), Zod validation, Vitest tests; and rewire web routes
  to use a `LinkRepository` port with a temporary in-memory implementation.
- Representative prompt(s): "Design the LinkRepository port and the service use cases";
  "Write URL validation tests covering javascript:, data:, credentials and length".
- AI output accepted/adjusted/rejected: port/service structure with bounded collision retry accepted;
  hostname validation corrected (reject empty labels like `https://.com`) and one badly-designed
  reserved-codes test fixed; decided to add a temporary in-memory repository so every commit keeps
  the tree green (the port is proven with two implementations).
- Verification: `pnpm test` 14/14 green; `pnpm typecheck` OK; manual curl smoke:
  POST /?index creates a link, GET /s/:code → 302, javascript: rejected, 404 for invalid codes.
- Own decision/tradeoff: injectable rng for deterministic tests; `?index` is React Router's convention
  for index-route actions (the initial 405 was curl omitting ?index, not an app bug).
- Commit: refactor(engine) pure domain commit (see git log)

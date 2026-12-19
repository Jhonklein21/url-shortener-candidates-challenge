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
- Commit: b813770 refactor(engine) pure domain commit (see git log)

## Step 2 — Prisma persistence + repository adapter

- Goal/plan: add Prisma 6 + SQLite, schema/migration, PrismaClient singleton, PrismaLinkRepository
  (P2002 → DuplicateCodeError, P2025 → null), swap routes to it, service unit tests + repo
  integration tests, early Docker gate.
- Representative prompt(s): "Map Prisma error codes to domain errors in a LinkRepository adapter";
  "Write a Prisma repository integration test against a throwaway SQLite file".
- AI output accepted/adjusted/rejected: adapter and integration test accepted; pinned Prisma to v6
  (v7 requires prisma.config.ts + driver adapter for SQLite — out of the timebox); added
  `onlyBuiltDependencies` to pnpm-workspace.yaml because pnpm 10 blocks postinstall scripts, which
  would leave Prisma engines missing both locally and in Docker (verified in the install log).
- Verification: `pnpm test` 25/25; `pnpm typecheck` OK; manual smoke: create link → restart dev
  server → link still resolves (SQLite persisted); clicks=3 recorded after 3 redirects; `docker
  compose build` green.
- Own decision/tradeoff: keep PrismaClient external to the server bundle (vite ssr.external) so the
  generated client resolves from node_modules in the Docker production stage; InMemoryLinkRepository
  stays as the test double — two implementations of one port prove the abstraction.
- Commit: (see git log)

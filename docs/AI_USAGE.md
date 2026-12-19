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

## Step 3+4 — Listing/stats routes, status codes and abuse protection

- Goal/plan: loader returns recent links + aggregate stats; action returns real status codes
  (400 invalid URL, 429 rate limited) that render as inline form errors; sliding-window rate
  limiter per IP with injectable clock; security headers and friendlier 404.
- Representative prompt(s): "How do I return a 400 status from a React Router action so the
  error still shows as form data instead of hitting the ErrorBoundary?"
- AI output accepted/adjusted/rejected: `data()` helper suggested and accepted, but the first
  draft annotated the action return type directly, which collides with RR7's branded
  `DataWithResponseInit` type — fixed by typing the generic on each `data<T>()` call instead
  (typecheck errors guided the correction).
- Verification: `pnpm typecheck` OK; `pnpm test` green (rate limiter: limit, per-key isolation,
  window expiry, IP extraction); manual curl: 400 for ftp://, 429 on 11th creation, all four
  security headers present.
- Own decision/tradeoff: stats computed server-side with Prisma count/aggregate rather than
  client-side sums over the page list; in-memory rate limiter over Redis (documented as
  production follow-up, single-process delivery).
- Commit: (see git log)

## Step 5 — Reusable UI with Radix primitives

- Goal/plan: replace the intentionally ugly UI with a clean, consistent interface: reusable
  components (Button, Input, Card, Alert, Badge, Label), shorten form with loading state and
  inline errors, links table with click statistics, copy-to-clipboard, empty state, a11y basics.
- Representative prompt(s): "Generate shadcn-style Button/Input/Card components with Radix Slot,
  cva and tailwind-merge without the shadcn CLI."
- AI output accepted/adjusted/rejected: component skeletons accepted with tweaks (no dark mode,
  single neutral palette, focus rings); hand-adjusted the table to truncate long URLs with a
  title attribute and to keep copy buttons in both the result alert and the table.
- Verification: `pnpm typecheck` OK; SSR smoke shows header, form, stats badges and table rows;
  POST still returns the short link rendered inside the success alert.
- Own decision/tradeoff: skipped the shadcn CLI (monorepo friction in the timebox) and built the
  five primitives directly on Radix Slot/Label + cva + cn(); loading state via `useNavigation`
  instead of custom pending flags.
- Commit: (see git log)

## Step 6 — Docker delivery

- Goal/plan: make the solution run and persist on Docker: openssl for Prisma engines on alpine,
  prisma dir copied to production, `migrate deploy` at startup, SQLite on a named volume,
  updated README Docker Setup.
- Representative prompt(s): "What does Prisma 6 need to run on node:20-alpine (engines, openssl)?"
- AI output accepted/adjusted/rejected: openssl + migrate-deploy entrypoint accepted; adjusted the
  DATABASE_URL to an absolute path inside the volume (relative paths resolve against the schema
  dir and would point outside the mount).
- Verification: `docker compose up --build` → migration applied on first boot; created link → 302;
  `docker compose restart` → still 302 and clicks persist; `docker compose down` + `up` → still 302,
  stats show 1 link / 3 clicks (volume).
- Own decision/tradeoff: single service + volume instead of a Postgres container; migrations run
  idempotently at every boot so reviewers never need a manual step.
- Commit: (see git log)

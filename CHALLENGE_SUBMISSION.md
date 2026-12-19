# Submission

## What I Did

<!-- Briefly describe what you implemented or improved. What did you prioritize and why? -->

Refactor delivered in blocks, one commit per block (see `git log`):

1. **Pure domain (`libs/engine`)**: removed the global `Map` and the 9-code generator;
   now `generateShortCode` (62-char alphabet, length 7, injectable rng), `urlSchema`
   (http/https only, no credentials, max 2048 chars) and the `LinkRepository` port with
   `DuplicateCodeError`. Unit tests with Vitest.
2. **Use cases + thin routes (`applications/web`)**: `LinkService` (creation with collision
   retry, resolution with click tracking, listing), `getPublicUrl` kept outside the domain,
   and routes that only parse input and map responses. Temporary in-memory repository keeps
   the flow working; Prisma replaces it in the next block.
3. **Persistence with Prisma + SQLite**: `Link` model with `@unique` code, initial migration,
   PrismaClient singleton, and `PrismaLinkRepository` mapping infra errors to domain vocabulary
   (P2002 → `DuplicateCodeError` retry, P2025 → null). Atomic click counting via a single
   `UPDATE ... increment` (no read-modify-write race). SQLite was chosen so the reviewer runs
   one command with zero infrastructure; the repository port makes a later switch to Postgres
   a config change.
4. **HTTP contract + abuse protection**: index loader returns recent links plus aggregate stats
   (server-side count/aggregate); action responds 400 for invalid URLs and 429 when the per-IP
   creation limit is hit (sliding window, 10/10min, in memory — limitation documented below).
   Security headers on every response, and a friendlier 404 page.
5. **Clean, reusable UI**: the deliberately ugly page was replaced with a consistent neutral
   design. Reusable primitives built on Radix Slot/Label + cva + tailwind-merge (Button, Input,
   Card, Alert, Badge, Label), a shorten form with loading state (`useNavigation`), inline error
   feedback (`aria-live`), copy-to-clipboard, and a links table showing short link, original URL,
   clicks, last click and creation date with an empty state. SSR-rendered and responsive.
6. **Docker delivery**: openssl for Prisma engines on alpine, `prisma generate` during build,
   `migrate deploy` applied automatically at startup, and SQLite stored on a named volume so data
   survives `restart` and `down`/`up`. README Docker Setup updated and verified end-to-end.

## What I Would Do With More Time

<!-- What would you tackle next if you had more time? -->

## AI Usage

<!-- How did you use AI tools (if any)? Include some example prompts if you used any agent. -->

## Feedback

<!-- Any feedback on the challenge? Was it clear? Too easy/hard? Suggestions? -->

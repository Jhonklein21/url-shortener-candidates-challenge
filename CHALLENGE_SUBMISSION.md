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

## What I Would Do With More Time

<!-- What would you tackle next if you had more time? -->

## AI Usage

<!-- How did you use AI tools (if any)? Include some example prompts if you used any agent. -->

## Feedback

<!-- Any feedback on the challenge? Was it clear? Too easy/hard? Suggestions? -->

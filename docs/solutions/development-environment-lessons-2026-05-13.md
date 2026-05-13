---
title: Development environment lessons for phishing training platform
date: 2026-05-13
category: engineering-process
component: local-development
---

# Development Environment Lessons

## Context

During the first MVP build for the internal phishing training platform, the implementation reached passing tests and production build, but several environment-specific issues slowed the execution loop.

## Lessons

- Run Vitest with elevated permissions in this workspace when esbuild tries to inspect parent directories. The sandbox can block config loading with `Cannot read directory "../../../..": Access is denied`.
- Keep Vitest config in `vitest.config.mjs` with an absolute alias based on `process.cwd()` to avoid Windows path resolution issues.
- Add a lint config before running `next lint`; otherwise Next.js prompts interactively and blocks automation.
- Mark DB-backed App Router pages as `force-dynamic` so `next build` does not try to query Prisma during static generation.
- Provide `DATABASE_URL` when running Prisma validation. Schema validation fails before reaching actual database connectivity if the variable is missing.
- Docker being installed is not enough. Confirm Docker Desktop's Linux engine is running before relying on `docker compose up`.
- In this shell environment, `next dev` reaches Ready when run directly, but background process attempts can exit quickly. Treat this as an environment limitation and verify with direct foreground execution when needed.

## Commands That Verified The Current State

```powershell
npm.cmd run test
npm.cmd run build
npm.cmd run lint
$env:DATABASE_URL='postgresql://phishing:phishing@localhost:5432/phishing_training'; npx.cmd prisma validate
```

## Prevention

Before the next implementation cycle:

1. Start Docker Desktop before migration or seed work.
2. Run `npm.cmd run test` with the approved elevated test permission in this environment.
3. Keep DB-backed pages dynamic unless a mock/static data path is intentionally added.
4. Use foreground `npx.cmd next dev --hostname 127.0.0.1` for local browser checks if background server launch does not persist.

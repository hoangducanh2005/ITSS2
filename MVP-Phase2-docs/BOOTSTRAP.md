# Bootstrap & architecture — Greenfield MVP Phase 2

## Repository reality and authority

The user reports that the repo has only `MVP-Phase2-docs/`, no application or manifest; `main` and `origin/main` are at `89093b4` when inspected by their agent. Verify locally. This document supersedes any earlier requirement to reuse an existing app or avoid initialization. Creating real source code, config, routes, tests and migrations is explicitly authorized by this revised implementation plan. Do not stop solely because source is absent. No fake success. This architecture is a proposed implementation baseline, not an existing system.

Keep documentation at its actual path `MVP-Phase2-docs/` in the repo. Replace the contents with the revised docs; do not assume `docs/phase2/` exists. App is initialized at repository root, without overwriting docs or Git history.

## Shared stack

- Next.js App Router, React, TypeScript, Tailwind CSS, npm (single package.json and package-lock.json).
- Next.js Route Handlers for API, Node.js runtime for server-side database operations.
- Drizzle ORM + Neon PostgreSQL for deployed application; use a local/test PostgreSQL connection when available. SQL migrations for SQLite and D1 are separately required by source sheet; their SQL dialect and smoke tests must be documented; do not claim app runtime portability without evidence.
- Zod for validated payloads and combo schema; Vitest and Playwright for tests. Vercel deployment. Use Node version supported by chosen Next.js and Vercel, pinned in `.nvmrc` or engines. Commit `.env.example` without secrets.

## Bootstrap owner: Hoàng Đức Anh

1. Inspect git state and actual files. Create baseline on `chore/bootstrap` from main (preserve local frontend branch and any uncommitted work). Initialize a Next.js project at the repo root; if create-next-app rejects nonempty root, scaffold in a temporary directory and copy only generated source/config files into the repository, never copy `.git` or overwrite existing docs. Example: `npx create-next-app@latest phase2-app --ts --tailwind --eslint --app --src-dir --use-npm --import-alias '@/*'` in a temporary directory. Choose noninteractive flags according to installed CLI. Do not create a nested app.
2. Install shared dependencies (`drizzle-orm`, `@neondatabase/serverless`, `zod`, dev tools `drizzle-kit`, `vitest`, `@playwright/test`) once. Configure `npm run dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`; no fake passing scripts. Add Vitest/Playwright configs; initially test a real smoke assertion. Ensure Next build does not require production secrets at module initialization.
3. Create shared route placeholders with real navigable shell, define module boundaries below and shared types per contract. Stub routes/features must clearly indicate not implemented and must not pretend to succeed. Shared file changes after baseline require coordination.
4. Run install, lint, typecheck, build and smoke test; report failures. Commit baseline. Open PR into main; merge via authorized group workflow. Only after baseline is merged, each member branches from updated main. Do not force-push or auto-merge unapproved changes.
5. While bootstrap is underway Giang can design contract/migrations and Thắng can design guide/fixtures/tests, but no other person independently initializes the app.

## Canonical ownership and directory layout

```text
MVP-Phase2-docs/         # shared docs; Giang owns API contract changes
src/
  app/
    layout.tsx           # shared shell; Đức Anh
    page.tsx             # home; Đức Anh
    swap/page.tsx        # swap UI; Đức Anh
    combo/page.tsx       # combo editor/import/export; Thắng
    wishes/page.tsx      # minimal wish demo; Thắng
    api/                 # all Route Handlers; Giang
  components/
    swap/                # Đức Anh
    onboarding/          # Thắng
    combo/               # Thắng
  lib/
    contracts/           # Giang owns match contracts; Thắng owns combo schema
    api-client/          # Đức Anh (match API)
    server/              # Giang (auth, DB, services, seed)
    combo/               # Thắng (local persistence, validation)
  fixtures/              # demo fixture shape shared; Giang owns server seed
migrations/              # Giang: postgres, sqlite, d1
scripts/                 # Giang DB/seed scripts
tests/                  # Thắng: unit/API/e2e suites (actual directory `tests/`)
```

Home onboarding hooks agreed in advance: `data-tour="home-combo"`, `home-swap`, `class-code-copy`, `wishes`, `onboarding-replay`. Đức Anh mounts a Thắng-owned onboarding component at the shell; Thắng does not independently rewrite home/layout. Define a small replay integration with Thắng. Combo/wishes links lead to actual feature routes. Shared root config/package changes reviewed by all; one person handles dependency lockfile merge.

## Missing Phase 1: bounded demo prerequisites

Only the Phase 2 plan is confirmed. Implement minimal working foundations rather than pretending Phase 1 exists. Đức Anh: home navigation, matching list/detail and actor UI, a simple demo account selection UI using Giang's API. Giang: users A/B/outsider fixtures, class/course fixture metadata, persisted matches, server-verified actor sessions, seed and API. Thắng: minimal combo editor with course/class/alternatives, copy class code, local persistence, a minimal wishes screen allowing entry/removal of a desired class (local/demo only), onboarding and tests. Do not invent full timetable optimization, production identity integration, QLĐT integration, matching discovery algorithm, or registration automation; these require original requirements. Seed pre-created matches for demonstration. Explicitly report the scope as a Phase 2 demo, not a restored Phase 1.

Use demo-only identities, synthetic contact data, and demo sessions scoped to seeded fixtures. No real personal data or production authentication claims. Server validates signed, expiring HttpOnly cookies; demo account selection enabled explicitly by environment, not by trusting arbitrary actor IDs. Document public demo risk and restrict/reset demo as needed. Never publish secrets.

## Parallel handoff

- After baseline merge: Đức Anh `feat/phase2-frontend`; Giang `feat/phase2-backend`; Thắng `feat/phase2-feature-qa`. Existing local branch: rebase/merge updated main safely after baseline, preserve own changes.
- Giang publishes contract first; mock UI and tests follow exact shape. Thắng builds combo/onboarding independently; Đức Anh owns home/matching UI; Giang owns server. Merge in compatible slices; test integration after both UI and API available.
- Giang deploys integrated branch, Thắng tests desktop/mobile 375px on real URL, owners fix and retest. Missing original slide/PDF/interview script are external dependencies; create clearly labeled draft replacements only if originals unavailable and report that limitation.
- No deadline or estimate encoded in this plan. Completion requires working code and evidence, not just docs, mocked screens or passing empty tests.

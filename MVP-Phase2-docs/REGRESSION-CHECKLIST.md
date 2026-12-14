# Phase 2 regression checklist

This checklist maps the historical issues in sheet tasks #5, #6 and #11/#22 to automated coverage. It does not replace the required real-URL QA run.

| Regression | Automated evidence | Current status |
|---|---|---|
| 375px action/card overflow | `tests/e2e/*.spec.ts`, default Playwright `mobile` project at 375×812; `tests/qa/system.spec.ts` also checks horizontal overflow | Local pass |
| Loading state / duplicate mutation click | Mutation buttons use the shared `saving` guard; E2E covers consent and scheduling actions | Local pass |
| Vietnamese API error field | `tests/smoke.test.ts` validates `userFacingApiMessage`; server contract tests validate `{error:{code,message}}` | Local pass |
| Contact leakage before both consent | `tests/backend.test.ts` and `tests/qa/api.spec.ts` | Requires PostgreSQL/QA URL to execute |
| SQLite/D1/PostgreSQL timestamp and constraints | Migration files and backend runbook | PostgreSQL/Neon retest required |
| Demo seed repeatability and reserved IDs | `tests/seed.test.ts`; `scripts/seed-demo.ts` | Local pass |
| Onboarding skip/replay/storage blocked | `tests/qa/system.spec.ts` | Requires QA URL for full suite |

The official interview script, slide deck and PDF were not present in the repository. Draft replacements remain explicitly labelled until the source files and a current deployed URL are provided.

# Stage 1 plan

## Goal

Build the Firefox MV2 WXT skeleton, core persistence/messaging/job foundations, CI, and a temporary end-to-end debug path. Do not implement Stage 2 capture gating, extraction, chunking, or search.

## Stage 0 disposition

Yash explicitly directed the project to skip the unresolved Stage 0 gate and proceed. The Stage 0 retrieval gate remains failed on the available provisional inputs, and browser-runtime and owner market evidence remain incomplete. This is a recorded waiver of the sequencing gate, not a claim that Stage 0 passed.

## Assumptions

- Follow ADR-001's proposed Firefox MV2 target. Keep the manifest capabilities minimal to the Stage 1 permission list.
- Use exact dependency versions with lockfile; check release age against the 14-day policy before adding each dependency.
- The smoke path stores only a stub record containing sender URL and page title. It is development scaffolding and does not implement passive capture.
- Stage 1 is a foundation only. No Stage 2 functionality and no production UI are included.

## Files to create/update

- Root WXT/TypeScript/ESLint/Prettier/Vitest configuration and package manifest/lockfile.
- `entrypoints/background.ts`, content entrypoint, and temporary `entrypoints/debug/` page.
- `src/core/` logger, typed Zod messaging, browser adapter, settings, Dexie database/migrations, and resumable job queue.
- `src/core/flags.ts` with parked features disabled.
- Unit tests for messaging, settings, migration, and interrupted-job recovery/no duplicate execution.
- GitHub Actions workflow, permissions rationale, dependency rationale, and model-fetch script.
- README, `.gitignore`, `AGENTS.md`, and `docs/stage-1-report.md`.

## Risks

- Stage 0 did not validate Firefox/Zen runtime behavior; the build can be checked here, but the human install/browse checkpoint may remain outstanding.
- Firefox MV2 is the proposed ADR choice, not a completed AMO/runtime verification.
- IndexedDB transaction semantics and simulated worker interruption need deterministic tests to avoid flaky resume claims.
- Dependency registry access may be restricted; if install is blocked by the sandbox, request the required escalation rather than silently substituting versions.

# Mnemos repository instructions

The product requirements source is `prd/PRD-1-extension.md`. Product name: Mnemos.

## Environment

- Yash develops on Linux (Omarchy, Wayland) and tests in Firefox and Zen. Check the installed Node version before using new language features.
- When giving Yash terminal commands that print output, append `| tee >(wl-copy)` so the output is copied to his clipboard.

## Non-negotiable rules

1. Local only. No calls to servers we operate, no telemetry or analytics, no remote code, no remote models at runtime. The only network requests the extension may make are re-fetches of URLs the user has already visited (online PDF files, YouTube watch pages when a strategy needs it).
2. No external AI APIs. Retrieval only. No text generation features.
3. Firefox first. Keep browser-specific code behind small adapters in `src/core/browser/`.
4. Dependencies: as few as possible, exact versions, each published at least 14 days ago, lockfile committed, none that fetch code at runtime. Add a two-line justification for each in `docs/decisions/dependencies.md`.
5. Never invent browser or library APIs. If unsure, read official documentation or run a tiny experiment, then record the result in `docs/findings.md`. Prefer verified facts in PRD §4.
6. Anything that can take over 50 ms or be interrupted is a resumable job stored in IndexedDB.
7. Page content is hostile. Render with `textContent` only, validate every message with zod, cap all sizes.
8. TypeScript strict. No `any` without a comment. Small modules. Tests for every non-UI module.
9. Parked features (PRD §7) stay behind flags that default to false. Do not start them unless Yash asks.

## Stage method

- At the start of each stage, read its PRD section and referenced specifications. Write `docs/stage-N-plan.md` first; record assumptions and risks, then proceed without waiting for approval.
- Commit in small steps using conventional commits.
- Before declaring a stage done, run lint, typecheck, unit tests, and `web-ext lint`.
- End each stage with `docs/stage-N-report.md`: implementation, how to run and verify it, acceptance evidence, known issues, decisions, and manual checks Yash must perform.
- Do not start the next stage. Stop and report.

## Current stage state

Stage 0's gate did not pass. Yash explicitly waived the sequencing gate on 2026-11-28 and directed work to proceed to Stage 1. Preserve the recorded Stage 0 measurements and do not describe the gate as passed.

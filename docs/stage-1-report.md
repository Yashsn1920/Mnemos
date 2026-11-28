# Stage 1 report

## Result: IMPLEMENTED; HUMAN SMOKE CHECK PENDING

Stage 1 scaffolding and foundations are implemented. Stage 0 was explicitly waived by Yash on 2026-11-28; its failed status and measurements remain unchanged. This report does not claim that Stage 0 passed or that Mnemos is ready for everyday use.

## Acceptance checklist

| Requirement                                                                     | Status                            | Evidence                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1.1 WXT, strict TypeScript, ESLint, Prettier, Vitest; Firefox target           | PASS                              | Exact-pinned toolchain; `npm run check` passed.                                                                                                                                                                            |
| T1.2 MV2 manifest and permission rationale                                      | PASS                              | Manifest contains the listed API and HTTP/HTTPS permissions, stable add-on ID, minimum Firefox 140; see `docs/permissions.md`.                                                                                             |
| T1.3 Logger, typed messaging, settings, Dexie migrations, resumable jobs, flags | PASS                              | Implemented under `src/core/`; 9 Vitest tests cover logging, sender validation, settings defaults, v1→v2 migration, retry backoff, worker recovery, and atomic claims.                                                     |
| T1.4 GitHub Actions                                                             | PASS                              | `.github/workflows/ci.yml` runs install, lint, typecheck, tests, Firefox build, and `web-ext lint`. A hosted GitHub run has not yet occurred.                                                                              |
| T1.5 README, MIT license, ignore rules, AGENTS, model-fetch script              | PASS                              | README and setup instructions updated; existing MIT license retained; model fetch is pinned to the Stage 0 immutable revision and model files are Git-ignored.                                                             |
| T1.6 Title/URL stub end-to-end path and debug page                              | IMPLEMENTED; MANUAL CHECK PENDING | Content script sends `page/seen`; the background validates sender and schema, stores a stub Doc in IndexedDB, and `debug.html` lists stored records. No successful Firefox/Zen live run was available in this environment. |
| Dependency supply-chain check                                                   | PASS WITH RECORDED OVERRIDE       | Direct dependencies are exact-pinned and older than 14 days. `npm audit` reports 0 vulnerabilities after narrowly overriding `minimatch` under `@typescript-eslint/typescript-estree` to 11.0.1.                           |

## Verification

Environment: Node.js v26.12.0, npm 12.2.1.

- `npm run lint` — passed with zero warnings.
- `npm run typecheck` — passed.
- `npm test` — 5 test files, 9 tests passed.
- `npm run build` — Firefox MV2 build passed, 363.53 kB.
- `npm run web-ext:lint` — 0 errors, 1 warning. The warning is Android-specific: this project targets Firefox desktop and Zen; the selected data-collection permission metadata requires Firefox Android 142 while the desktop minimum is 140.
- `npm audit` — 0 known vulnerabilities at verification time.
- The production build emits Rollup notices about removable pure-call comments in Zod; the build succeeds and the notices are from dependency source.

## Implementation notes and limits

- `src/core/storage/database.ts` declares Dexie schema versions 1 and 2. The migration test seeds a v1 database and confirms records survive opening the current v2 schema.
- Queue claims are serialized in an IndexedDB transaction. On startup, jobs left `running` are returned to `queued`; retry uses capped exponential backoff. Processing is at-least-once across a crash: if a future handler commits an external side effect and dies before marking the job done, that handler must use the job ID as an idempotency key or commit its effect and completion atomically. The Stage 1 interruption test crashes before committing its test effect and verifies one successful commit after recovery.
- The development content script currently stores a title/URL stub on each matching HTTP/HTTPS page. Dwell gating, blocklist checks, private-window handling, and production controls belong to later stages.
- The Stage 0 report still records a failed retrieval gate. The Stage 1 scaffold does not resolve retrieval quality or the competing Chrome history-search feature.

## Manual checkpoint

- [ ] Run `npm run dev` in Firefox or Zen.
- [ ] Browse three ordinary HTTP/HTTPS pages.
- [ ] Open the temporary `debug.html` page and confirm that three stub documents appear.

## Next

Stage 1 implementation is ready for the manual smoke check. Do not treat the development scaffold as a production extension; the next product work is Stage 2 page capture and lexical search.

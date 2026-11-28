# Dependency decisions

All direct npm dependencies are pinned exactly in `package.json` and `package-lock.json`. Versions were selected with release dates more than 14 days before the Stage 1 work date (2026-11-28). Runtime dependencies do not fetch executable code at runtime.

| Dependency         |    Pin | Published  | Justification                                                                                                                                                                                           |
| ------------------ | -----: | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WXT                | 0.21.5 | 2026-10-26 | Firefox-first WebExtension build system with the MV2 target used by the existing Stage 0 spike. This version is more than 14 days old at selection.                                                     |
| TypeScript         |  5.8.3 | 2025-04-05 | Strict static checking for the extension and shared core modules. It is exact-pinned and well beyond the 14-day age requirement.                                                                        |
| Dexie              |  4.2.1 | 2025-10-03 | IndexedDB wrapper for schema versions, transactions, and persisted jobs. It is exact-pinned and well beyond the 14-day age requirement.                                                                 |
| Zod                |  4.6.6 | 2026-10-11 | Runtime schemas for extension messages and settings. This pin includes the published oversized-collection validation fix and is more than 14 days old at selection.                                     |
| Vitest             | 4.1.12 | 2026-10-15 | Runs TypeScript unit tests for core logic and persistence using the Node test environment. This pin is beyond the published test-runner advisory range and more than 14 days old at selection.          |
| fake-indexeddb     |  6.2.4 | 2025-10-17 | Provides deterministic IndexedDB behavior for migration and resume tests without a browser. It is test-only and exact-pinned.                                                                           |
| ESLint             | 9.39.5 | 2026-07-10 | Lints TypeScript sources with the typescript-eslint flat config. This pin includes the published plugin-kit fix and is more than 14 days old at selection.                                              |
| typescript-eslint  | 8.26.1 | 2025-03-10 | Supplies the TypeScript ESLint parser and recommended rules without a custom parser plugin. It is development-only and exact-pinned.                                                                    |
| minimatch override | 11.0.1 | 2026-10-27 | Scoped to TypeScript ESLint's parser dependency to remediate the glob-amplification advisory without changing the minimatch version used by WXT or `web-ext`. It is more than 14 days old at selection. |
| Prettier           |  3.5.3 | 2025-03-03 | Applies consistent formatting to source and documentation. It is development-only and exact-pinned.                                                                                                     |
| web-ext            | 10.8.0 | 2026-10-15 | Lints the built Firefox extension manifest and packaging compatibility. It is development-only and exact-pinned.                                                                                        |

Transitive dependency versions are locked by npm. Review lockfile changes with every dependency update and re-check the 14-day rule before updating direct dependencies.

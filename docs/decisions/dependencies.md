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

# Stage 2 dependencies

`@mozilla/readability@0.6.0` — Extracts article content from a cloned DOM using Mozilla's maintained Readability implementation; version published 2025-03-03.
It is bundled locally, receives no live-page DOM, and performs no network requests.

`minisearch@7.2.0` — Provides an in-process, serializable full-text index for local keyword retrieval; version published 2025-09-16.
It is bundled locally and indexes only Mnemos IndexedDB content; no service or remote code is involved.

`@huggingface/transformers@4.3.2` — Runs the Stage 0 validated BGE model in a dedicated local worker with remote models disabled; published 2026-10-27.
Version 3.8.1 carried high severity inherited `sharp` advisories in the current audit; 4.3.2 is the compatible patched line and the production dependency audit is clean.

`onnxruntime-web@1.31.1` — Supplies the ONNX WebAssembly runtime assets that are copied into the extension bundle; published 2026-10-26.
The WASM and companion module are pinned and bundled locally so inference does not fetch runtime code from a CDN.

`pdfjs-dist@6.5.438` — Extracts page text and metadata from fetched online PDFs in the bundled PDF worker; published 2026-11-01.
The worker is copied from the pinned package into the extension and never loaded from a remote URL; OCR remains disabled.

# Website dependencies

`next@16.4.6` — Provides the website's App Router and static export; published 2026-11-09.
It is exact-pinned and build-time only; the deployed site is static HTML, CSS, and local assets.

`react@19.1.1` and `react-dom@19.1.1` — Render the website pages and interactive components; published 2025-07-28.
They are exact-pinned build dependencies; post-export scripts remove the unused client runtime.

`lucide-react@0.468.0` — Supplies the small set of icons used by the website; published 2024-12-05.
Icons are included in the static build, with no external icon service or runtime download.

`tailwindcss@4.3.5` and `@tailwindcss/postcss@4.3.5` — Compile the website's utility styles; published 2026-11-06.
They run only during the build and are exact-pinned in the website manifest and lockfile.

`@types/node@22.14.0`, `@types/react@19.1.16`, and `@types/react-dom@19.1.9` — Provide TypeScript declarations for the website's runtime and UI libraries; published 2025-04-02, 2025-09-30, and 2025-08-28.
They are development-only type packages and introduce no runtime code.

`typescript@5.8.3` — Type-checks the static website's TypeScript sources; published 2025-04-05.
It is development-only, exact-pinned, and shared with the extension's strict TypeScript configuration.

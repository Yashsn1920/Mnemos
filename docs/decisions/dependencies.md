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

## Current marketing site dependencies

These are direct dependencies of `next-app/`. Each version is exact-pinned in its manifest and lockfile, and the publication dates were checked against npm metadata on 2026-12-04.

`@base-ui/react@1.9.0` — Supplies the accessible button primitive used by the site's shared button component; published 2026-10-09.
It is bundled into the site build and does not load code at runtime.

`class-variance-authority@0.7.1` — Defines the shared button's typed visual variants; published 2024-11-26.
It is a local build dependency and is not required as a remote service.

`lucide-react@1.76.0` — Provides the site's small set of interface icons; published 2026-11-19.
Icons are compiled into the site assets without a remote icon service.

`next@16.4.6` — Provides the App Router and build pipeline for the marketing site; published 2026-11-09.
It is exact-pinned and its production output is built from checked-in source.

`react@19.3.1` and `react-dom@19.3.1` — Render the site's pages and interactive components; both published 2026-10-14.
They are exact-pinned build dependencies; the site does not call an external rendering service.

`tw-animate-css@1.4.0` — Supplies CSS animation utilities used by the site's stylesheet; published 2025-09-24.
Its styles are compiled locally and introduce no runtime network requests.

`@tailwindcss/postcss@4.3.5` — Connects Tailwind CSS to the site's PostCSS build; published 2026-11-06.
It is build-only and transforms the checked-in styles locally.

`@types/node@20.19.43`, `@types/react@19.3.0`, and `@types/react-dom@19.3.0` — Provide TypeScript declarations for the site; published 2026-06-10, 2026-09-09, and 2026-09-09.
They are development-only type packages and introduce no runtime code.

`eslint@9.39.5` and `eslint-config-next@16.4.6` — Lint the site and apply Next.js rules; published 2026-07-10 and 2026-11-09.
They are development-only tools and do not ship with the website.

`prettier@3.10.1` and `prettier-plugin-tailwindcss@0.8.1` — Format the site's TypeScript and sort Tailwind classes; published 2026-11-12 and 2026-07-15.
They are development-only tools and do not ship with the website.

`tailwindcss@4.3.5` — Compiles the site's utility styles; published 2026-11-06.
It runs only during the local build and does not fetch styles at runtime.

`typescript@5.9.3` — Type-checks the site's strict TypeScript sources; published 2025-09-30.
It is exact-pinned and development-only.

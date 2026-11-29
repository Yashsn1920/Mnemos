# Mnemos

**A local-first browser extension for finding things you have already seen online.**

Mnemos is being built to search a user's own browsing history by meaning, including web pages, online PDFs, and YouTube videos.

## Project status

Stage 0's retrieval gate failed on provisional data (hybrid hit@5 9/13; dense-only 10/13). The project owner explicitly waived that gate to proceed with implementation. The evidence remains recorded in [the Stage 0 report](docs/stage-0-report.md); it is not represented as a pass.

### Work completed so far

- **Core extension (Stages 1–6):** Firefox MV2 foundations; dwell-gated page capture; local chunk storage and lexical/hybrid retrieval; privacy controls; resumable PDF processing; and YouTube transcript ingestion. Implementation is present, but real-browser, corpus-quality, and feature-specific acceptance checks remain outstanding.
- **Hardening and packaging (Stages 7–8):** source hardening is partial and release preparation is documented. Required security/privacy audits, dogfood and target-browser evidence, final listing assets and metadata, signing, and AMO submission are not complete.
- **User interface (UI Stages U0–U7):** a shared Light/Night design system, local fonts and original icons, component and mock-service harnesses, Search/Popup/Options/Welcome pages, responsive and accessibility-oriented styling, screenshots, and a design handoff have been delivered. See the [UI requirements](prd/PRD-2-ui.md), [UI stage reports](docs/), [accessibility evidence and gaps](docs/ui-a11y-report.md), and [design handoff](docs/design-handoff.md). This records implementation progress, not UI acceptance: browser keyboard/zoom checks, accessibility audit, performance measurements, and lifecycle/service integrations remain open.
- **Launch:** Stage 9 is conditional on launch and has not started. Mnemos has not been signed, submitted, or released.

The Stage 0 retrieval measurements remain failed and waived—not passed. Browser, dogfood, embedding-fidelity, retrieval-quality, security, privacy, accessibility, and performance evidence is still incomplete. Do not treat this build as release-ready.

## Development setup

Requirements: Node.js 22 or newer and npm. Dependencies are exact-pinned in `package.json` and `package-lock.json`.

```sh
npm ci
npm run dev
```

`npm run dev` starts WXT's Firefox MV2 development build. To build without launching a browser:

```sh
npm run build
```

Run the automated checks with:

```sh
npm run check
```

This runs ESLint, TypeScript checking, Vitest, the Firefox MV2 build, and `web-ext lint`. The WXT build generates `.wxt/`; do not commit that directory.

Fetch the pinned embedding model before building a usable local search index:

```sh
npm run fetch:model
```

The model is written under `public/models/` and ignored by Git. `npm run build` copies the pinned ONNX WASM assets from the installed dependency into `public/onnxruntime/`. The extension does not fetch model or runtime files from the network.

## Repository contents

- `prd/` — product requirements and staged delivery plan.
- `docs/` — core and UI stage plans/reports, findings, market notes, permissions, accessibility evidence, and architecture decisions.
- `src/core/` — browser APIs, capture, search, embeddings, persistence, settings, jobs, privacy controls, logging, and flags.
- `src/ui/` — shared UI styles, tokens, and copy.
- `entrypoints/` — WXT background and content script, Search, Popup, Options, and Welcome pages.
- `ui-dev/` — local UI gallery, harnesses, and mock service.
- `spikes/` — disposable Stage 0 experiments.
- `tests/` — unit tests for capture, storage, messaging, controls, and embeddings.
- `public/` — original icons, design tokens, and locally bundled fonts with license texts.

## Privacy and test data

Production privacy behavior is not fully verified. Stage 4 adds pause, deletion, export, blocklist, and open-tabs controls, but these still need live Firefox/Zen verification. The embedding worker, model, UI fonts, and runtime assets are intended to be bundled locally; do not use this scaffold as a released extension.

The checked-in Stage 0 seed URLs and query mappings are provisional and must not be interpreted as personal browsing history. Downloaded model weights, build output, dependencies, generated corpus files, and generated spike results are excluded from Git.

## Contributing

Work is defined in `prd/PRD-1-extension.md`. Stage 0 remains failed and waived for development work; do not claim its validation gate passed. Keep browser-specific code behind `src/core/browser/`, pin dependencies, and keep all indexed content local.

## License

MIT; see [LICENSE](LICENSE).

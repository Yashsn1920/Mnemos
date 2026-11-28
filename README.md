# Mnemos

**A local-first browser extension for finding things you have already seen online.**

Mnemos is being built to search a user's own browsing history by meaning, including web pages, online PDFs, and YouTube videos.

## Project status

Stage 0's retrieval gate failed on provisional data (hybrid hit@5 9/13; dense-only 10/13). The project owner explicitly waived that gate to proceed with implementation. The evidence remains recorded in [the Stage 0 report](docs/stage-0-report.md); it is not represented as a pass.

Stage 1 provides a Firefox MV2 development scaffold, versioned IndexedDB schema, settings store, typed Zod messaging, an in-memory logger, and a resumable job queue. The current content script writes a temporary title/URL stub for pages it runs on. It does not implement the Stage 2 dwell gate or production privacy controls and is for development use only.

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

The temporary debug page is packaged as `debug.html`. In Firefox's `about:debugging`, inspect the Mnemos background page and evaluate `browser.runtime.getURL("debug.html")` to get the page URL. It lists the stored stub documents. This page is scheduled for removal in Stage 4.

Run the Stage 1 checks with:

```sh
npm run check
```

This runs ESLint, TypeScript checking, Vitest, the Firefox MV2 build, and `web-ext lint`. The WXT build generates `.wxt/`; do not commit that directory.

Fetch the pinned embedding model only when a later local embedding experiment needs it:

```sh
npm run fetch:model
```

The model is written under `public/models/` and ignored by Git. The extension does not fetch model files at runtime.

## Repository contents

- `prd/` — product requirements and staged delivery plan.
- `docs/` — stage plans and reports, findings, market notes, permissions, and architecture decisions.
- `src/core/` — Stage 1 foundations for browser APIs, messaging, persistence, settings, jobs, logging, and flags.
- `entrypoints/` — WXT background, content script, and temporary debug page.
- `spikes/` — disposable Stage 0 experiments.
- `tests/` — Stage 1 unit tests.

## Privacy and test data

The production privacy behavior is not complete. The Stage 1 development content script stores only a stub record with page title and URL, but it runs on matching HTTP/HTTPS pages in the development extension. Do not use this scaffold as a released extension. Stage 2 adds dwell gating and privacy filters; later stages add pause, deletion, export, and auditing.

The checked-in Stage 0 seed URLs and query mappings are provisional and must not be interpreted as personal browsing history. Downloaded model weights, build output, dependencies, generated corpus files, and generated spike results are excluded from Git.

## Contributing

Work is defined in `prd/PRD-1-extension.md`. Stage 0 remains failed and waived for development work; do not claim its validation gate passed. Keep browser-specific code behind `src/core/browser/`, pin dependencies, and keep all indexed content local.

## License

MIT; see [LICENSE](LICENSE).

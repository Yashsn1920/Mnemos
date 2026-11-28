# Mnemos

**A local-first browser extension for finding things you have already seen online.**

Mnemos is being built to search a user's own browsing history by meaning, including web pages, online PDFs, and YouTube videos.

## Project status

Stage 0's retrieval gate failed on provisional data (hybrid hit@5 9/13; dense-only 10/13). The project owner explicitly waived that gate to proceed with implementation. The evidence remains recorded in [the Stage 0 report](docs/stage-0-report.md); it is not represented as a pass.

Stages 1–4 provide a Firefox MV2 development scaffold, dwell-gated web capture, local chunk storage, lexical and hybrid search foundations, privacy controls, and unstyled UI shells. Stages 2–8 have outstanding browser, dogfood, embedding-fidelity, retrieval-quality, security, performance, and release checks; Stage 9 is conditional on launch; do not treat this build as a release.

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
- `docs/` — stage plans and reports, findings, market notes, permissions, and architecture decisions.
- `src/core/` — browser APIs, capture, search, embeddings, persistence, settings, jobs, privacy controls, logging, and flags.
- `entrypoints/` — WXT background, content script, unstyled search, popup, and options pages.
- `spikes/` — disposable Stage 0 experiments.
- `tests/` — unit tests for capture, storage, messaging, controls, and embeddings.

## Privacy and test data

Production privacy behavior is not complete. Stage 4 adds pause, deletion, export, blocklist, and open-tabs controls, but these still need live Firefox/Zen verification. The embedding worker and model are bundled locally; do not use this scaffold as a released extension.

The checked-in Stage 0 seed URLs and query mappings are provisional and must not be interpreted as personal browsing history. Downloaded model weights, build output, dependencies, generated corpus files, and generated spike results are excluded from Git.

## Contributing

Work is defined in `prd/PRD-1-extension.md`. Stage 0 remains failed and waived for development work; do not claim its validation gate passed. Keep browser-specific code behind `src/core/browser/`, pin dependencies, and keep all indexed content local.

## License

MIT; see [LICENSE](LICENSE).

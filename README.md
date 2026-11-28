# Mnemos

**A local-first browser extension concept for finding things you have already seen online.**

Mnemos is intended to help people search their own browsing history by meaning, including saved web pages, online PDFs, and YouTube videos. The product is currently in **Stage 0: validation**. This repository does **not** yet contain an installable Mnemos extension.

## Project status

Stage 0 is **NO-GO / INCOMPLETE**. The current retrieval experiment used provisional URLs and queries, not a confirmed set of pages the project owner read and queries they wrote from memory.

On the available provisional data:

- 26 of 30 candidate web pages were extracted.
- Hybrid retrieval reached 9/13 hit@5 (MRR 0.6024).
- Dense-only retrieval reached 10/13 hit@5 (MRR 0.6901).
- Two of 15 queries had no expected page in the captured corpus.

The technical retrieval gate therefore fails its current threshold. These measurements do not establish user-query provenance or real-world product quality. See the [Stage 0 report](docs/stage-0-report.md) and [findings](docs/findings.md) for methods, other spike results, and remaining validation.

## What this repository contains

- `prd/` — product requirements and staged delivery plan.
- `docs/` — validation reports, findings, market-check template, and architecture decision records.
- `spikes/retrieval/` — Python web-page extraction and retrieval evaluation harness.
- `spikes/embed-ext/` — disposable Firefox extension experiment for local embeddings.
- `spikes/pdf-fetch/` — Node PDF parsing experiment and a separate Firefox background-fetch extension spike.
- `spikes/youtube/` — YouTube metadata/chapter extraction experiments and tests.
- `AGENTS.md` — repository-specific implementation guidance.

The spike folders are experiments, not production components. In particular, the core extension scaffold and user-facing UI have not been built.

## Privacy and test data

The product goal is local-first processing; production privacy behavior has not yet been implemented or audited. The retrieval corpus consists of locally fetched webpage text and is deliberately excluded from Git. Downloaded model weights, build output, dependency directories, and generated results are excluded as well. The checked-in test manifests and query mappings are provisional and must not be interpreted as personal browsing history.

## Running the spike checks

Use Node.js and Python versions listed in the [Stage 0 report](docs/stage-0-report.md). Each spike has an isolated dependency manifest and lockfile.

```sh
# Retrieval evaluator tests (after installing spikes/retrieval/requirements.txt)
.venv/bin/python -m unittest discover -s spikes/retrieval -p 'test_*.py'

# YouTube extraction tests
npm --prefix spikes/youtube install
npm --prefix spikes/youtube test

# Firefox PDF extension spike
npm --prefix spikes/pdf-fetch/extension ci
npm --prefix spikes/pdf-fetch/extension test
npm --prefix spikes/pdf-fetch/extension run compile
npm --prefix spikes/pdf-fetch/extension run build
npm --prefix spikes/pdf-fetch/extension run lint:firefox
```

The embedding spike requires fetching model files for its local-only runtime experiment; see its scripts and the Stage 0 documentation. The full retrieval evaluator also requires the pinned model to be cached, or an explicit `--allow-model-download` option. No production installation command is available yet.

## Contributing

Work is organized by the stages in `prd/PRD-1-extension.md`. Stage 0's validation gate must be resolved before product implementation begins. Please label measurements from the supplied seed set as provisional and do not add fetched corpus contents, private history, or model weights to commits.

## License

This project is licensed under the [MIT License](LICENSE).

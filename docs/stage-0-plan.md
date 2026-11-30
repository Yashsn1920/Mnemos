# Stage 0 plan

## Retrieval tuning follow-up (2026-11-30)

### Goal

Add a local-only, repeatable experiment runner for E1-E5 from the retrieval tuning guide, using the already pinned/cached embedding model and user-supplied corpus/query files. Do not change production ranking from provisional measurements.

### Assumptions

- The checked-in seed corpus and query mappings remain provisional and are not a substitute for the user's reading history or memory-written query sets.
- The runner must never fetch model files or contact an external AI API; it only loads the pinned model from the local cache.
- No personal browser history or query text is collected, generated, or committed.
- BM25 uses existing pinned dependencies; no new package is needed for E1-E5.

### Risks

- A cache miss must fail clearly without attempting a download.
- Small provisional query sets produce noisy results; experiment output is diagnostic only until the guide's dev/cross-check/test protocol is met.
- Page-vector and chunking experiments can increase local CPU and memory use.

## Continuation (2026-11-28)

### Goal

Close the remaining Stage 0 technical checks that can be performed from this machine, correct any plan/report inconsistencies, and publish an evidence-backed final status. Stage 0 only; do not scaffold the product extension.

### Assumptions

- The previously recorded provisional retrieval corpus, spike measurements, and owner-specific market checks are not replaced or fabricated.
- This continuation can complete public documentation checks and local browser experiments, but the owner's own reading history, iLinkVault use, Memex review, and go/no-go remain owner actions.
- Any gate item without direct evidence remains explicitly incomplete.

### Files to update

- `docs/stage-0-plan.md`
- `docs/findings.md`
- `docs/decisions/ADR-001-manifest.md` through `ADR-004-youtube.md` as new evidence warrants
- `docs/market-notes.md`
- `docs/stage-0-report.md`

### Risks

- Firefox is not installed; Zen is installed but browser-specific runtime checks may need a functioning graphical session and can remain unavailable here.
- Network-dependent fixture and vendor behavior can vary over time; record source and date.
- Stage 0 cannot pass its acceptance criteria on provisional retrieval inputs alone.

## Goal

Produce evidence for the Stage 0 validation gate without building the real extension.

## Assumptions

- Yash's supplied URLs, 15-memory queries, laptop details, YouTube videos, PDFs, and market findings are not currently present.
- Disposable spike code will remain in `spikes/` and no runtime model or corpus will be committed.
- The gate remains undecidable until all human-provided inputs and real measurements are available.

## Files to create

- `spikes/retrieval/fetch.py`, `eval.py`, `queries.template.json`, `urls.template.txt`
- `spikes/embed-ext/` minimal WXT worker spike, model fetch script, and comparison script
- `spikes/pdf-fetch/` a Node/pdf.js worker spike and PDF fixture manifest
- `spikes/youtube/` pure strategy chain and fixture runner
- `docs/decisions/ADR-001-manifest.md` through `ADR-004-youtube.md`
- `docs/findings.md`, `docs/market-notes.md`, and `docs/stage-0-report.md`

## Risks

- Python 3.14 may not be supported by some machine-learning packages.
- `bge-small-en-v1.5` download, PDF samples, and YouTube snippets require network access.
- Some gate tasks require Yash's personal browsing history and cannot be fabricated.

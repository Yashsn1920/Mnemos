# Stage 0 plan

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

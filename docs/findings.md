# Findings

## Stage 0 environment

- Date: 2026-11-28
- OS: Linux x86_64
- CPU: AMD Ryzen 7 7445HS, 12 logical CPUs
- Memory: 14 GiB physical, 29 GiB swap
- Node: v26.13.1
- npm: 11.20.0
- Python: 3.14.8

## Existing verified findings

All F1-F8 from the PRD §4 remain source facts and are not re-tested in this stage.

## Open measurements

- Retrieval quality: blocked on `spikes/retrieval/urls.txt` and `queries.json`.
- Firefox embedding worker: not yet measured.
- Online PDFs: not yet measured.
- YouTube breadth: no supplied video fixtures.
- Text-fragment support: not yet browser-tested.
- Market comparison: human checkpoint required.

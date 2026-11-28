# ADR-003: Embedding model

Status: Accepted for continued prototyping; retrieval quality and target-browser throughput remain open.

## Context
The product requires local semantic retrieval with bundled model files.

## Decision
Use quantized `bge-small-en-v1.5` with CLS pooling and normalization for the prototype. The browser test exceeded the cosine threshold and narrowly exceeded the throughput target. This does not yet establish retrieval quality on Yash's real browsing corpus.

## Evidence
- Python CPU and browser q8 vectors, 20 texts / 384 dimensions: minimum cosine 0.99604, mean cosine 0.99706.
- Browser test throughput over 200 synthetic 180-word chunks: 3.37 chunks/s.
- The ONNX MJS/WASM runtime is locally bundled; external HTTPS was blocked during a successful rerun.
- Provisional T0.1 retrieval over 26 available pages and 13 scorable queries: hybrid hit@5 9/13, MRR 0.6024; dense-only 10/13, MRR 0.6901; BM25-only 7/13, MRR 0.5838. The technical gate failed, and these URLs/queries do not establish user-reading or memory-query provenance.

## Evidence still required
- Re-run retrieval with at least 30 user-read pages and 15 user-written memory queries; investigate why hybrid underperformed dense-only before selecting a production retrieval configuration.
- Repeat speed and offline checks in Firefox/Zen; measure memory and page jank.

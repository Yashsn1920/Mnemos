# ADR-003: Embedding model

Status: Proposed pending Stage 0 comparison.

## Context
The product requires local semantic retrieval with bundled model files.

## Baseline
Use quantized `bge-small-en-v1.5` with CLS pooling and normalization, unless T0.1/T0.2 measurements disprove it.

## Evidence still required
- Cosine agreement versus Python.
- CPU throughput.
- Memory and jank.

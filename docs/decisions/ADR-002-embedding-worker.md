# ADR-002: Embedding worker location

Status: Proposed pending Stage 0 measurement.

## Context
Embeddings must be interruptible and must not jank active browsing.

## Decision
Place transformers.js inside a dedicated Web Worker, with jobs queued in IndexedDB and batching scheduled behind idle/low-duty-cycle checks.

## Evidence still required
- Firefox Worker/WASM CSP behavior.
- Throughput, memory, and page-jank measurements.

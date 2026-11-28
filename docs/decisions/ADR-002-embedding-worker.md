# ADR-002: Embedding worker location

Status: Accepted for the prototype; Firefox/Zen runtime behavior remains to be verified.

## Context
Embeddings must be interruptible and must not jank active browsing.

## Decision
Place transformers.js inside a dedicated Web Worker, with jobs queued in IndexedDB and batching scheduled behind idle/low-duty-cycle checks. Bundle the ONNX `.mjs` and `.wasm` assets locally; relying on Transformers.js's default jsDelivr URL violates the offline requirement.

## Stage 0 evidence
- The WXT Firefox MV2 build packages the worker, q8 model, and ONNX WASM runtime.
- A browser-side offline simulation passed after explicitly bundling both ONNX runtime assets; 0 external HTTPS requests were observed.
- 200 x 180-word throughput measured 3.37 chunks/s in the integrated browser test environment.
- Python-reference cosine on 20 texts: minimum 0.99604.

## Evidence still required
- Repeat runtime/offline test in Firefox and Zen.
- Heavy-page scroll/jank and worker-memory measurement.
- Confirm final CSP in target browsers.

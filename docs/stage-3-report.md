# Stage 3 report

## Result: IMPLEMENTATION IN PROGRESS; QUALITY AND BROWSER GATES PENDING

Stage 3 now contains a bundled embedding worker, int8 vector persistence, resumable batches, a lazy vector matrix, reciprocal-rank hybrid search, and a temporary search page that calls hybrid retrieval. The embedding package is updated to an audited release. This report does not claim the embedding fidelity or retrieval quality gates passed.

## Acceptance evidence

| Requirement                                    | Result                   | Evidence                                                                                                                                                                              |
| ---------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bundled worker and local model                 | Implemented and packaged | `.output/firefox-mv2/assets/worker-*.js` (554 KB), model files (35.41 MB) are emitted in the extension build. Runtime HTTP requests have not been audited in Firefox/Zen.             |
| CLS, normalization, q8, max length 256         | Implemented              | `src/core/embed/worker.ts`; model runtime verification is pending.                                                                                                                    |
| Int8 quantization                              | Implemented              | `src/core/embed/quantize.ts`; 1,000 deterministic random-vector comparisons are within 0.02 cosine error.                                                                             |
| Resumable embedding jobs                       | Implemented              | One batch of up to 8 chunks commits vectors and the remaining job payload in one IndexedDB transaction; recovery test confirms the second batch finishes once.                        |
| Idle-aware scheduling                          | Partial                  | Uses `browser.idle.queryState(30)`, one batch per 500 ms while idle and one per 10 s while active; long batches back off to 30 s. No target-browser jank or speed measurement.        |
| Lazy int8 vector matrix                        | Implemented              | Matrix is loaded from chunk records on first dense search and invalidated after vector commits. Deletion/restart repair is not yet implemented.                                       |
| Hybrid search and RRF                          | Partial                  | Dense and lexical top 50 are fused at k=60 and grouped to one passage per document. Filter oversampling is not implemented.                                                           |
| User corpus retrieval eval and 50k scale tests | Not run                  | The user-read corpus and user-written query set are absent; Stage 0's 9/13 hybrid and 10/13 dense measurements remain failed and unchanged. No latency or memory results are claimed. |

## Verification

- Firefox MV2 production build passed and emits a 68.45 MB package, including 35.41 MB model files and a 554 KB worker bundle.
- Production dependency audit reports 0 vulnerabilities. The earlier Transformers.js 3.8.1 dependency showed 2 high `sharp` advisories; the project now pins `@huggingface/transformers@4.3.2` and `onnxruntime-web@1.31.1`.
- Final repository checks pass: lint, strict TypeScript, 32 tests, Firefox MV2 build, `web-ext lint` (0 errors, 7 warnings), and formatting.

## Manual QA checklist

- [ ] Install in a clean Firefox profile and Zen; search a captured page and verify results while offline.
- [ ] Confirm first query initializes the worker without a remote request and returns a result.
- [ ] Browse an image-heavy page while embedding runs; watch for scroll jank, CPU use and memory.
- [ ] Stop/restart Firefox during a multi-batch job and confirm processing resumes without duplicate vectors.
- [ ] Run the Stage 0 15-query evaluation after supplying the real pages and query set; compare hybrid, dense and BM25 hit@5/MRR.
- [ ] Measure 10k and 50k chunk p95 search latency and worker memory on target hardware.

## Known limitations

- Worker model output has not been compared to the Python reference after the Transformers.js upgrade.
- The persisted lexical index is not yet repaired atomically with deletes, and vector cache repair after corruption/restart remains for Stage 4/7 hardening.
- The current 68.45 MB build size may be material for AMO review; Stage 8 will measure the source archive and verify current limits.
- The Firefox/Zen runtime, offline behavior, performance, and Stage 0 corpus gate remain unverified.

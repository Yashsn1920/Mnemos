# Stage 3 plan

## Goal

Add bundled local embeddings, resumable embedding jobs, a repairable int8 vector store, hybrid retrieval and a deterministic evaluation harness.

## Assumptions

- Reuse ADR-002/003 and the Stage 0 embedding spike as implementation evidence; Firefox and Zen runtime checks are still outstanding.
- Preserve the failed Stage 0 retrieval measurement and do not fabricate Yash's 15-query corpus, performance, memory, or dogfood results.
- Bundle all model and ONNX assets locally. The explicit fetch script is a developer setup step only; extension runtime remote models remain disabled.
- Keep all long embedding work resumable through IndexedDB jobs.

## Risks

- The owner-provided corpus and 15 queries are unavailable, so the PRD quality gate cannot be evaluated honestly.
- Hardware/runtime performance and memory require actual Firefox/Zen measurement.
- The Stage 0 model package contains proven implementation code but needs exact dependency age review and current build verification.

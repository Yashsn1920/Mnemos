# Stage 7 report

## Result: SOURCE HARDENING PARTIAL; REQUIRED AUDITS AND DOGFOOD NOT COMPLETE

This run added UTF-8 byte caps for web text, short-page gate handling, corrupt/missing lexical-index rebuild, PDF and YouTube boundary coverage, and a security review. The required two-week owner dogfood, Firefox/Zen network audit, model fidelity comparison, 10k/50k quality/latency tests, and target-device memory/jank profiling have not been performed.

## Acceptance evidence

| Requirement                       | Result                      | Evidence                                                                                                                                                                                         |
| --------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Security review                   | Draft complete              | `docs/audits/security-review.md` maps PRD §5.13 controls to source/tests and identifies remaining gaps.                                                                                          |
| Network audit                     | Procedure prepared; not run | `docs/audits/network-audit.md`; no browser network log exists.                                                                                                                                   |
| Storage caps and warning event    | Not implemented             | No 500 MB soft cap or 80% warning event yet. No eviction is performed.                                                                                                                           |
| Data integrity and index recovery | Partial                     | Existing migration tests, idempotent vector batch commits, and new MiniSearch missing/corrupt rebuild tests. Vector corruption repair from chunks after IndexedDB corruption is not implemented. |
| Performance and scale             | Not measured                | No Firefox/Zen performance trace, 10k/50k eval, p95 latency, or worker-memory result is available.                                                                                               |
| Retrieval accuracy                | Pending/failed baseline     | Stage 0 hybrid hit@5 remains 9/13 (failed); dense-only 10/13. No user-owned corpus/queries have been supplied.                                                                                   |
| Dogfood report and gating tune    | Not available               | `docs/dogfood-notes.md` is absent; defaults are not changed without false/missed capture counts.                                                                                                 |
| Claims ledger                     | Draft only                  | Evidence and caveats in `docs/claims-ledger.md`; target-browser claims remain unpublished/unverified.                                                                                            |

## Verification

- Automated checks after current source changes: 32 unit tests pass; strict TypeScript, lint, Firefox MV2 build, and `web-ext lint` pass with zero errors. `web-ext lint` reports seven warnings: dynamic-code/dynamic-sink patterns in bundled ONNX Runtime and pdf.js code, two sink patterns in Mozilla Readability's detached-document parsing, and worker dynamic-import patterns. The Android minimum-version warning was removed by declaring a separate minimum of 142. Formatting checks pass.
- Direct production dependencies audit clean at the last check. Re-run `npm audit` before a release build.
- Firefox package output is 68.45 MB with local model, ONNX runtime, embedding worker, and pdf.js worker assets.

## Required owner/browser evidence

- [ ] Two weeks of daily Firefox/Zen use and notes of missed and false captures.
- [ ] Fresh-profile network audit for ordinary pages, a visited PDF, a watched YouTube page, model initialization, and search.
- [ ] Runtime embedding comparison against 20 Python reference vectors, plus worker throughput, memory, and page-jank measurements.
- [ ] Eval at 1k/10k/50k chunks with the owner corpus and query set.
- [ ] Manual pause, deletion, export, private-window and PDF/YouTube checks.

Until this evidence exists, the privacy claims, performance bars, quality bar, and final capture defaults are not considered proven.

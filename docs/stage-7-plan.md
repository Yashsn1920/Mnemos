# Stage 7 plan

## Goal

Harden storage and recovery, document security controls, prepare a reproducible network-audit procedure, measure local performance, run scale evaluations, and consolidate release claims.

## Assumptions

- Do not claim browser network, performance, memory, scale, or two-week dogfood results without target-browser/human evidence.
- Stage 0 owner corpus and dogfood notes are not present; retain their gates as pending rather than substituting public fixtures.
- Continue with code and reproducible audit scaffolding that can be completed without the missing evidence.
- Do not change capture thresholds without measured dogfood counts.

## Risks

- The extension has not been installed in a live Firefox/Zen profile during this run.
- 10k/50k retrieval quality and p95 latency require representative corpus, hardware, and actual worker runtime.
- Stage 7 explicitly depends on two weeks of owner dogfooding and false-capture/missed-capture notes.

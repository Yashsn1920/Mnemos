# Stage 2 plan

## Goal

Replace the Stage 1 stub capture with private-by-default, dwell-gated web capture, chunking, idempotent IndexedDB ingestion, and local lexical search.

## Assumptions

- User instruction to work through all stages overrides the repository's stop-after-stage convention. Stage 0 remains waived with its gate failed.
- Stage 1 manual Firefox smoke check was not evidenced; continue from its committed scaffold and report browser checks honestly.
- Existing settings are the source of capture thresholds. Add a schema migration only when new persistent fields are needed.
- Avoid new runtime dependencies unless needed; if Readability/MiniSearch are added, verify exact versions and release age and record rationale.
- Private browsing is denied by checking the browser adapter's incognito context and sender tab metadata. If Firefox cannot expose a reliable signal to content scripts, fail closed and document it.

## Files likely to change

- `src/core/capture/`: pure dwell state machine, privacy, canonicalization, chunking, extraction, ingestion.
- `src/core/search/`: lexical index and query service.
- `src/core/storage/`, `src/core/messaging/`, `entrypoints/`: schema and message path.
- `tests/` and `tests/fixtures/`: unit and fixture coverage.
- `docs/stage-2-report.md`, README, dependency/findings records as evidence requires.

## Risks

- The current Stage 1 message protocol authorizes only one initial `page/seen`; full extraction requires a bounded payload and sender checks on follow-up messages.
- Firefox/Zen live capture, private-window behavior, and SPA navigation require manual browser verification unavailable from unit tests.
- The PRD's six real-page capture rate, extraction median, and 20-page dogfood checkpoint cannot be claimed without Yash's browsing session.
- MiniSearch persistence and concurrent writes need a rebuildable representation so database corruption does not strand search.

# Stage 2 report

## Result: CORE IMPLEMENTATION COMPLETE; BROWSER AND DOGFOOD CHECKS PENDING

Stage 2 adds dwell-gated page extraction, URL and privacy filters, chunking, IndexedDB ingestion, and a rebuildable MiniSearch index. Stage 0 remains failed and waived; Stage 1's manual browser smoke check remains unverified.

## Acceptance evidence

| Requirement                                      | Result        | Evidence                                                                                                                                                                                                          |
| ------------------------------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pure dwell state machine                         | Implemented   | `src/core/capture/dwell.ts`; fake-time unit test covers active threshold and SPA reset.                                                                                                                           |
| Idle cloned-DOM extraction                       | Implemented   | `src/core/capture/extract.ts` schedules Readability on a cloned Document; content script does not mutate the live page.                                                                                           |
| Capture thresholds                               | Implemented   | Background returns versioned `settings.capture`; content script uses those settings.                                                                                                                              |
| Canonicalization                                 | Implemented   | `src/core/capture/canonical.ts`; tests cover tracking parameters, fragment, trailing slash and same-site/cross-site canonical links.                                                                              |
| Privacy filters                                  | Partial       | Scheme, private-window sender metadata, password input, sensitive paths and initial default blocklist are checked. User-editable host blocklist and pause propagation to an already-running tab are Stage 4 work. |
| Chunking and locators                            | Implemented   | 180-word windows, 30-word overlap, title-prefixed embedding text and text-fragment locators.                                                                                                                      |
| Idempotent ingestion                             | Implemented   | Five repeated visits produce one canonical doc and update read time/lastSeen; chunk updates use a 25% distinct-token change ratio.                                                                                |
| Bounded, typed content message                   | Implemented   | Zod caps text at 200,000 characters and checks sender/request URL correspondence.                                                                                                                                 |
| Lexical search                                   | Implemented   | Temporary unstyled `dev-search.html` uses the typed extension-only search message; MiniSearch serialization rebuilds from chunks when absent/corrupt.                                                             |
| Six page-type fixtures and 20-page capture trial | Not completed | No representative real page fixtures or live browser session were available; no capture-rate claim is made.                                                                                                       |

## Verification

- `npm run check` — lint, typecheck, tests, Firefox MV2 build, and `web-ext lint` completed. 32 tests pass in the final repository check.
- `web-ext lint` reports 0 errors, 0 notices, and 7 warnings in the current build; see the Stage 7 security review for the dependency warning sources.
- `@mozilla/readability@0.6.0` (published 2025-03-03) and `minisearch@7.2.0` (published 2025-09-16) were exact-pinned; their justifications are in `docs/decisions/dependencies.md`.
- Extraction latency has not been measured on six representative fixtures; the under-150 ms target is not claimed.

## Manual QA checklist

- [ ] Install the built extension in Firefox or Zen; confirm ordinary pages are not recorded before the dwell and scroll thresholds.
- [ ] Confirm pages below 250 extracted words are ignored and eligible pages are captured after active reading.
- [ ] Confirm private windows, password forms, sign-in/payment paths and blocklisted hosts never appear.
- [ ] Navigate an SPA to a new route and confirm the old route's dwell does not carry over.
- [ ] Search indexed text with known keywords and check result links/locators.
- [ ] Browse at least 20 pages and record eligible misses and false captures in `docs/dogfood-notes.md`.

## Known limitations

- The Stage 2 content script polls for SPA URL changes once per second; target-browser routing behavior remains to be verified.
- Open-tabs indexing remains a Stage 4 partial: it is not persisted as resumable jobs and has no progress events. Target-browser capture acceptance remains pending.
- Browser runtime behavior, private-window sender metadata, performance, and the Stage 2 daily dogfood checkpoint need a live Firefox/Zen session.
- The temporary Stage 1 debug entrypoint has been removed.

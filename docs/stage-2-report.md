# Stage 2 report

## Result: IMPLEMENTED; LIVE CAPTURE AND EMBEDDING VERIFIED; SEARCH UI AND DOGFOOD ACCEPTANCE PENDING

Stage 2 adds dwell-gated page extraction, URL and privacy filters, chunking, IndexedDB ingestion, and a rebuildable MiniSearch index. Stage 0 remains failed and waived; Stage 1's manual browser smoke check remains unverified.

## Acceptance evidence

| Requirement                                      | Result                             | Evidence                                                                                                                                                                                                                                                |
| ------------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pure dwell state machine                         | Implemented                        | `src/core/capture/dwell.ts`; fake-time unit test covers active threshold and SPA reset.                                                                                                                                                                 |
| Idle cloned-DOM extraction                       | Implemented                        | `src/core/capture/extract.ts` schedules Readability on a cloned Document; content script does not mutate the live page.                                                                                                                                 |
| Capture thresholds                               | Implemented                        | Background returns versioned `settings.capture`; content script uses those settings.                                                                                                                                                                    |
| Canonicalization                                 | Implemented                        | `src/core/capture/canonical.ts`; tests cover tracking parameters, fragment, trailing slash and same-site/cross-site canonical links.                                                                                                                    |
| Privacy filters                                  | Partial                            | Scheme, private-window sender metadata, password input, sensitive paths and initial default blocklist are checked. User-editable host blocklist and pause propagation to an already-running tab are Stage 4 work.                                       |
| Chunking and locators                            | Implemented                        | 180-word windows, 30-word overlap, title-prefixed embedding text and text-fragment locators.                                                                                                                                                            |
| Idempotent ingestion                             | Implemented                        | Five repeated visits produce one canonical doc and update read time/lastSeen; chunk updates use a 25% distinct-token change ratio.                                                                                                                      |
| Bounded, typed content message                   | Implemented                        | Zod caps text at 200,000 characters and checks sender/request URL correspondence.                                                                                                                                                                       |
| Lexical search                                   | Implemented                        | Temporary unstyled `dev-search.html` uses the typed extension-only search message; MiniSearch serialization rebuilds from chunks when absent/corrupt.                                                                                                   |
| Hybrid search                                    | Implemented; browser query pending | `tests/core/search.test.ts` verifies local lexical/dense retrieval. The live Zen fixture reached indexed state with vectors on all four passages after fixing the ONNX factory blob import; the hybrid-search UI query still needs manual verification. |
| Six page-type fixtures and 20-page capture trial | Not completed                      | The local synthetic fixture now verifies live capture and indexing in Zen. Six representative page types and the PRD's real-page capture-rate trial remain unverified.                                                                                  |

## Verification

- Environment on 2026-12-04: Node.js v26.13.1, Zen 1.24.2b, Linux.
- `npm run check` — passed: ESLint, TypeScript, 15 test files / 34 tests, Firefox MV2 production build, and `web-ext lint`.
- The build completed at 68.65 MB with the pinned embedding model, ONNX runtime, and PDF.js worker bundled locally. Rollup printed removable `@__PURE__` comment notices from Zod.
- `web-ext lint` reported 0 errors, 0 notices, and 7 dependency/bundle warnings. The warnings are documented in the Stage 7 security review; do not suppress them or treat this as a clean release lint.
- `web-ext run` installed the built package as a temporary add-on in an isolated Zen 1.24.2b profile. The focused local fixture contained 494 words; after the dwell and scroll thresholds, IndexedDB contained one document, four passages with vectors, and an indexed document status. This verifies capture and local embedding/indexing, not a 20-page capture rate.
- The live hybrid-search UI query remains unverified. The browser automation used for the fixture cannot navigate directly to `moz-extension:` pages; manually search for `northern ridge quiet-sky survey` in Mnemos before treating search acceptance as complete.
- The embedding failure was traced to Transformers.js `useWasmCache`: its local WASM factory cache rewrites the `.mjs` path to a `blob:` URL, which the extension CSP blocks. The worker now disables that cache and loads the bundled extension-local runtime paths. The CSP remains unchanged.
- `@mozilla/readability@0.6.0` (published 2025-03-03) and `minisearch@7.2.0` (published 2025-09-16) were exact-pinned; their justifications are in `docs/decisions/dependencies.md`.
- Extraction latency has not been measured on six representative fixtures; the under-150 ms target is not claimed.

## Manual QA checklist

- [ ] Load the built extension in a visible Firefox/Zen session or clean temporary profile. Do not use a personal profile for this check.
- [ ] Serve `tests/fixtures/browser-capture.html` from `127.0.0.1`; confirm the page is not recorded before the dwell and scroll thresholds.
- [ ] After at least 25 seconds of active reading and 15% scroll, search for `northern ridge quiet-sky survey` and confirm the fixture passage appears in the extension search UI.
- [ ] Confirm pages below 250 extracted words are ignored and eligible pages are captured after active reading.
- [ ] Confirm private windows, password forms, sign-in/payment paths and blocklisted hosts never appear.
- [ ] Navigate an SPA to a new route and confirm the old route's dwell does not carry over.
- [ ] Search indexed text with known keywords and check result links/locators.
- [ ] Browse at least 20 pages and record eligible misses and false captures in `docs/dogfood-notes.md`.

## Known limitations

- The Stage 2 content script polls for SPA URL changes once per second; target-browser routing behavior remains to be verified.
- Open-tabs indexing remains a Stage 4 partial: it is not persisted as resumable jobs and has no progress events. Target-browser capture acceptance remains pending.
- Beyond the local fixture smoke test, private-window sender metadata, performance, and the Stage 2 daily dogfood checkpoint remain unverified.
- The live capture and local embedding test used a fictional fixture and synthetic input events; it is not a substitute for confirming the user-facing search flow. The PRD's 20-real-page capture-rate checkpoint and several days of owner dogfood remain outstanding.
- The temporary Stage 1 debug entrypoint has been removed.

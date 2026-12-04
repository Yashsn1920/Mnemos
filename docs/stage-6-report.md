# Stage 6 report

## Result: IMPLEMENTED; REAL WATCH-TIME QA PENDING

The YouTube capture path now gates on at least 60 seconds of visible video playback, resets on video-ID changes and `yt-navigate-finish`, and tries matching in-page player data, a bounded same-URL watch-page re-fetch, then visible DOM metadata. It stores title, cleaned description and chapters only. Captions and transcripts remain unsupported, and `ytCaptions` remains false.

## Acceptance evidence

| Requirement                                       | Result      | Evidence                                                                                                                                                                                         |
| ------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Playback-time trigger and SPA reset               | Implemented | `entrypoints/youtube.content.ts` accumulates only while a video is playing and the tab is visible; 60 seconds is required. No reload is required to reset per video ID.                          |
| Three-strategy pure extractor                     | Implemented | `src/sources/youtube/extract.ts` validates player ID against the URL, extracts watch-page JSON shapes, and falls back to DOM title/description. It uses no browser APIs.                         |
| Chapters and description fallback                 | Implemented | Supports title `simpleText`, joined `runs`, `timeRangeStartMillis`, and description timestamps. Sponsor/ad/intro/outro chapter metadata is retained with `embed: false`.                         |
| Description cleaning                              | Implemented | URLs, hashtags, promotional lines are removed and cleaned text is capped at 1,500 characters.                                                                                                    |
| Chapter deep links and diagnostics                | Implemented | `yt-time` locator opens `watch?v=<id>&t=<seconds>`; doc metadata stores video ID, channel, chapters and extraction strategy.                                                                     |
| Fixtures and break test                           | Implemented | Ten compact fixture snippets derived from recorded Stage 0 results cover varied real video titles and chapter lists; tests cover stale IDs, malformed fields, DOM fallback, and Short rejection. |
| Eight current real-video runs / playback controls | Pending     | Existing Stage 0 collector had 11 metadata successes and 7 chaptered results, but that does not verify this extension's current capture trigger, message path, or browser runtime.               |

## Verification

- Unit tests cover the extractor's three-strategy fallback, promo-heavy text, chapters, timestamps, corrupted inputs, and ten stored fixture snippets.
- Full check passed after Stage 5/6 edits: 28 unit tests, strict TypeScript, lint, Firefox MV2 production build, and `web-ext lint` with 0 errors. `format:check` also passed.
- The package currently builds at 68.45 MB. Mozilla's PDF.js worker, embedding worker, model, and ONNX WASM files are all local assets.

## Manual QA checklist

- [ ] Watch at least five videos for over one minute each, including one without chapters; search for their topics and verify title/description results.
- [ ] Pause before 60 seconds and confirm nothing is saved.
- [ ] Switch between videos without reloading and confirm watch time resets per video ID.
- [ ] Confirm sponsor/ad chapters remain in metadata but are not indexed.
- [ ] Confirm Shorts are ignored, and no caption/transcript requests occur.
- [ ] Confirm search chapter results open at the expected timestamp in Firefox/Zen.

## Known limitations

- YouTube's live page DOM and SPA event behavior were not tested in a browser during this run.
- The watch-page fetch rejects redirects to avoid requesting a new host; some legitimate YouTube navigation paths may therefore fall back to DOM-only extraction.
- The 60-second timer uses wall-clock time between one-second polls while playback is active; no video playback-rate correction is applied.
- Stage 0's recorded fixture results do not substitute for the Stage 6 browser acceptance run.

## YouTube SPA route follow-up (2026-12-04)

- The manual report that web pages captured but YouTube videos did not exposed a route-injection gap: the YouTube content script matched only `/watch*`, so it could not observe a video opened through YouTube's SPA navigation from Home.
- The script now injects on YouTube's `www` and apex hosts on all paths, while its URL gate still captures only `/watch?v=...`; Shorts remain unsupported. A route-helper regression test covers Home, standard watch URLs, and Shorts.
- The owner retest still showed zero videos, so a second issue was fixed: the background accepted only `www.youtube.com` although the extractor also accepted the apex `youtube.com` host. The handler now uses the same watch-URL validator for both. Added privacy-safe content-console diagnostics for script startup, route detection, playback observation, extraction and ingestion acceptance/rejection.
- The owner's console screenshot confirmed playback reached 60 seconds, then the message router rejected capture because YouTube changed watch URL parameters during playback. YouTube content messages now compare secure `/watch` URLs by their validated video ID and accepted YouTube hostname, tolerating playlist/tracking parameter changes while rejecting other IDs and non-watch pages. Regression tests cover both acceptance and rejection cases.
- `npm run check` passes with 15 test files / 36 tests; `web-ext lint` reports 0 errors and the same 7 existing dependency/bundle warnings.
- The updated extension build must be copied to the visible ignored `mnemos-firefox-test/` folder and reloaded before retesting. Live YouTube playback and indexing remain to be verified; capture still requires at least 60 seconds of visible playback, and captions/transcripts are not captured.

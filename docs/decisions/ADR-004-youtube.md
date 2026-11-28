# ADR-004: YouTube extraction strategy

Status: Strategy order validated on the current fixture set; description-only timestamps and auto-chapter breadth remain unverified.

## Strategy order
1. Page chapterRenderer entries.
2. Description timestamp lines.
3. Video-level title, description, and channel metadata.
4. Fail gracefully for Shorts and live streams where metadata is not usable.

## Stage 0 evidence
- Eleven non-Short watch-page fixtures returned non-empty title and description through the re-fetched watch-page strategy (11/11); the Short fixture was rejected before creating a document.
- Seven fixtures exposed chapterRenderer entries; the others had no extracted chapters.
- A real Hinglish-title video (`Python in Hindi - Python Kya Hai? Full Explanation`) returned metadata successfully.
- Six unit tests cover matching in-page metadata, mismatched video IDs, chapterRenderer extraction, description timestamp fallback, and Short rejection.
- Strategy and chapter counts are logged by `spikes/youtube/collect.mjs`.

## Evidence still required
An actual page with timestamps only in its description and no page chapters was not found in the current fixture set; the fallback is unit-tested. A live-stream title is covered, but premiere behavior and a specifically identified auto-chapter fixture remain unverified.

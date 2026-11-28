# ADR-004: YouTube extraction strategy

Status: Proposed pending varied-video evidence.

## Strategy order
1. Page chapterRenderer entries.
2. Description timestamp lines.
3. Video-level title, description, and channel metadata.
4. Fail gracefully for Shorts and live streams where metadata is not usable.

## Evidence still required
Creator chapters, automatic chapters, no chapters, description timestamps, Hinglish titles, long lectures, live/premiere, and Shorts fixtures.

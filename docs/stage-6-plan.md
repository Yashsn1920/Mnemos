# Stage 6 plan

## Goal

Capture YouTube watch pages after at least 60 seconds of visible playback, extract local page metadata and chapters through the documented strategy chain, and index video/chapter chunks with time locators.

## Assumptions

- Keep captions and transcripts disabled; no transcript endpoint or caption route is attempted.
- Re-fetch only the current YouTube watch URL after the user has watched it; bound the response size and use same-origin credentials.
- Store only the small extracted metadata/chapters, not full watch-page HTML.
- Preserve the Stage 0 fixture matrix and ADR-004 strategy order.

## Risks

- DOM script shapes and re-fetch behavior need real Firefox/Zen checks across eight videos.
- YouTube may return a different HTML shape for logged-in pages, Shorts, live streams, or age-restricted videos.
- The one-minute trigger and SPA reset require playback-time tests in a live tab.

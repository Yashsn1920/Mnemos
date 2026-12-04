# Stage 2 plan

## Goal

Verify and finish the Stage 2 web-capture foundation so Mnemos can be installed in Zen/Firefox, capture an eligible page locally, and find its text through the extension's search UI.

## Assumptions

- Stage 0's sequencing gate is waived for progression; its recorded retrieval measurements remain failed and are not changed to a pass.
- The Stage 2 implementation is already present. This pass validates the current code and repairs only concrete defects found.
- Use a fresh, isolated Zen profile and local synthetic test content where browser automation permits; do not capture or expose personal browsing data.
- Stage 1 and Stage 2 manual evidence is still absent. Report browser checks honestly, and do not claim the 20-real-page dogfood threshold without Yash's own browsing session.
- Existing settings are the source of capture thresholds. Add a schema migration only when new persistent fields are needed.
- Avoid new runtime dependencies. Any required dependency must meet the repository's exact-pin and 14-day age rules with a two-line decision record.
- Private browsing must fail closed if the browser cannot provide a reliable incognito signal.

## Work and evidence

- Run the repository lint, typecheck, unit tests, Firefox MV2 build, and `web-ext lint`.
- Attempt a live smoke test in an isolated Zen profile for eligible-page capture, local search, and privacy gates without using a personal profile.
- Fix only Stage 2 defects that are reproducible and add regression tests.
- Update `docs/stage-2-report.md` with measured evidence, remaining acceptance gaps, and exact manual steps for Yash.

## Risks

- Running a temporary browser may be blocked by the current graphical session or an existing Zen process; do not attach to or alter Yash's personal profile.
- Synthetic/local smoke content cannot establish real-site capture rates, privacy behavior across all browser settings, or personal-history retrieval quality.
- Stage 2 acceptance also calls for Yash's 20-page dogfood and a few days of daily use; these cannot be substituted with unit tests or synthetic pages.

# UI Stage U0 plan

## Scope

Establish local-only UI tokens, shared styles, typed service boundary and a static mock harness. PRD 2 is executed together with U1–U7 at the user's request; no backend service behavior will be changed.

## Assumptions

- Keep the existing vanilla TypeScript entrypoints instead of adding Preact: this avoids a new runtime dependency and lets the UI use the existing service protocol directly.
- Use extension-page `localStorage` for theme preference as CR-5 allows.
- Backend capability gaps in `docs/ui-contract.md` remain visibly documented and UI features depending on them stay hidden.
- Font source files and Dormly CSS are not in the repository; do not claim exact font matching or fabricate screenshots of a running browser.

## Files

- `src/ui/` tokens, shared components/styles, copy and service adapter.
- `entrypoints/` search, popup, and options UI only.
- `ui-dev/` offline token/gallery/mock harness.
- `public/icons/`, `docs/` reports and handoff, `prd/PRD-2-ui.md`.

## Risks

- No type/locator/filter/progress/tab-status API means some PRD 2 states cannot be honestly rendered.
- Font identification/licensing and visual comparisons need the Dormly source screenshots/CSS.
- First-run, omnibox, toolbar badge and commands require background/manifest changes outside the requested UI-only integration boundary.

# Mnemos design handoff

## Files

- Design tokens: [`src/ui/tokens.css`](../src/ui/tokens.css) and [`public/tokens.json`](../public/tokens.json).
- Fonts: `public/fonts/`; bundled Archivo Black, Space Mono (400 and 700), Space Grotesk Latin WOFF2 subsets. Licence texts are in `public/licenses/` (SIL Open Font License 1.1). Combined font size is 76,284 bytes.
- Brand assets: `public/icons/logo-color.svg`, `logo-black.svg`, and `logo-white.svg`; toolbar marks are `icon-16.svg`, `icon-32.svg`, `icon-48.svg`, `icon-96.svg`, and `icon-128.svg`.
- UI components: `src/ui/components.css`; component and screen examples in `ui-dev/gallery.html` and `ui-dev/harness.html`.
- Copy source: `src/ui/copy/strings.ts`; authoritative claims remain in `docs/claims-ledger.md`.

## Logo usage

Use the colour logo on light backgrounds, the white logo on dark backgrounds, and the black logo on light monochrome backgrounds. Keep clear space at least the width of the folded page's vertical stroke on every side. Do not stretch the mark, recolour it outside the design token palette, or add gradients.

## Colour rules

Text on cyan, yellow, green and magenta fills uses ink (`#0B0B0B`). Never use white text on magenta or magenta text on light paper. Pair semantic colour with a textual badge. Use the CSS tokens rather than hard-coded colours. The canvas uses the pale dot grid; cards use flat paper fills and hard black offset shadows.

## Copy bank

Use the strings in `src/ui/copy/strings.ts` and Appendix C of `prd/PRD-2-ui.md`. Trust statements must match claims in `docs/claims-ledger.md`; do not reuse claims absent from that ledger. UI copy uses sentence case, plain verbs, no emoji, no marketing language, and does not use “AI”.

## Reusable website components

The stat band, outlined card with hard offset shadow, semantic badges, primary/secondary/danger buttons, dot-grid canvas, locator tab, and typography tokens can be reused. The current real search API does not return result type or locator metadata; only use the full three-type locator treatment with verified source data.

## Screenshots

Store previews belong in `docs/ui-screenshots/` and must use the fictional fixtures in `ui-dev/harness.html`; never capture real browsing history. Browser-generated, store-sized captures require a review in Firefox/Zen before publication.

## Preview files

- Search with all three fictional types and locator tabs: `docs/ui-screenshots/01-search-sample.png`
- Popup counters: `docs/ui-screenshots/02-popup-sample.png`
- Capture and blocklist settings: `docs/ui-screenshots/03-options-sample.png`
- First-run page: `docs/ui-screenshots/04-welcome-sample.png`
- Night theme search: `docs/ui-screenshots/05-search-night-sample.png`

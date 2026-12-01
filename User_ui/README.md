# Mnemos website

Static Next.js website for Mnemos. Run `npm run dev` to work locally, `npm run build` to create the static export in `out/`, and `npm run preview` to serve that export locally.

The export keeps page content as HTML and removes the unused Next.js client runtime. Browser detection, the mobile menu, download feedback and the mobile sticky CTA use `public/site.js` (under 1 KB gzip); accordions use native `<details>`.

## Remaining TODO(owner) items

### `config/product.ts`

- Confirm the final product name before launch; visible names use this single constant.

### `config/download.ts`

- Set the released version and update date.
- Add signed Firefox XPI, Chromium ZIP, store listing URLs, and release notes URL when available.

### `app/layout.tsx`, `public/robots.txt`, `public/sitemap.xml`

- Replace the placeholder canonical domain with the production domain.

### `app/page.tsx`, `components/site.tsx`

- Confirm the listed browser families have been tested; currently Zen is tested and the other family members are identified as “should work”.
- Add the source repository, changelog and social URLs.

### `app/install/page.tsx`

- Add real Chromium and Firefox install screenshots after published builds exist.

### `app/privacy/page.tsx`

- Add a contact address before publication.
- Reconfirm the wording about removing extension storage against the release build.

### `components/site.tsx`

- Add real release URLs before enabling download actions (configured in `config/download.ts`).
- Replace the illustrative search panel with a real popup screenshot if/when one is approved.
- Replace placeholder social and repository labels with the actual URLs.

### Release

- Publish store listings and release files; until then download buttons intentionally remain disabled.

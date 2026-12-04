# Mnemos marketing site

This Next.js app contains the current marketing-site implementation. It is a work in progress, not a released product website.

## Development

Requirements: Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Both `npm run dev` and `npm run build` first invoke the root `package:extension` command. It creates `public/downloads/mnemos-firefox-unsigned.zip` before Next.js serves or exports the public directory.

The Firefox ZIP is unsigned and intended only for temporary testing through Firefox's `about:debugging` page. It is not a signed end-user install and is not available on Firefox Add-ons (AMO). Chromium and other browser builds are unavailable.

Run the checks and production build with:

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Dependencies are exact-pinned in `package.json` and `package-lock.json`. The site does not include analytics or third-party runtime scripts.

## Before publication

- Set the production domain in `lib/site.ts` and replace the placeholder canonical, robots, and sitemap URLs.
- Configure real store and release URLs in `lib/downloads.ts`; download actions intentionally remain disabled until then.
- Add approved GitHub, community, and contact links in `lib/site.ts`.
- Recheck browser support, product claims, privacy copy, and release details against the signed extension.
- Run the site checks and manually verify responsive layouts, keyboard navigation, and download states.

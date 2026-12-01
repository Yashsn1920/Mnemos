# WEBSITE.md — Promo + Download Website (PRD 3 of 3)

> For the coding agent. Build everything in one pass, section by section, exactly as specified. Do not invent features, copy claims or colours that are not in this file. Where this file says "TODO(owner)", leave a clearly marked placeholder instead of guessing.

Related docs: `PRD1` (extension development), `UI.md` (extension UI, PRD 2). The website must visually match `UI.md` (same neo-brutalist theme and the same palette as the Dormly UI references).

---

## 1. Purpose of the website

One job: **get a visitor to install the extension in under 30 seconds.**

Secondary jobs, in order:
1. Explain what the extension does in one glance (passive capture, search by meaning, fully local).
2. Build trust (local-first, no account, no external AI APIs, free, open about limits).
3. Answer the five questions people actually have (privacy, browsers, PDFs, YouTube, cost).

Non-goals: no login, no dashboard with user data, no analytics that identify people, no blog, no pricing page, no waitlist (the product is free and downloadable).

> The website is called a "dashboard" informally. It is a static marketing + download site. There is no user state and no backend.

---

## 2. Product facts the copy may rely on

Use only these. Anything else must be marked TODO(owner).

- Working name: **Mnemos** (not final; keep the name in one config constant `PRODUCT_NAME` so it can be changed in one place).
- What it is: a browser extension that passively captures pages you read and lets you search them later **by meaning**, not keywords.
- Search is retrieval-only: it returns the exact passage, it does not generate answers.
- Fully local: indexing and search happen on the user's device. No external AI APIs.
- Free. No account.
- Supported content in v1: web pages, online PDFs, YouTube video-level capture (title, description, chapters with timestamps).
- Scanned PDFs: OCR runs only on the single page the user dwells on (about one minute), automatically, never the whole document.
- **Known limits (must be stated honestly on the site):** local PDFs opened from disk are not captured in v1; YouTube transcripts/captions are not captured in v1 (title, description and chapters are).
- Target users: people who spend a lot of their day in the browser.

---

## 3. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript, **static export** (`output: "export"`) |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui + the neobrutalism components from `ekmas/neobrutalism-components` (MIT) |
| Icons | `lucide-react` |
| Fonts | Self-hosted via `next/font` (see §4.3) |
| Hosting | Any static host (Cloudflare Pages / Vercel / GitHub Pages) |
| JS on page | Minimal. Only: browser detection, theme-safe interactions, accordion, copy-to-clipboard |

Reference repo: https://github.com/ekmas/neobrutalism-components (docs: https://www.neobrutalism.dev/docs). Install components through the shadcn CLI as the repo docs describe, then edit them locally. Do not hand-roll components that exist in the repo.

Components to pull from the repo (the repo/docs also provide more than this list; use their versions when they exist): **Button, Accordion, Alert, Checkbox, Input, Marquee, Image Card, Slider, Pagination**, plus **Card, Badge, Tabs, Dialog/Sheet, Navigation** equivalents if present in the docs.

---

## 4. Design system

### 4.1 Required global tokens (verbatim from the owner)

```css
:root {
  --shadow: 4px 4px 0px 0px var(--border);
}

@theme inline {
  --spacing-boxShadowX: 4px;
  --spacing-boxShadowY: 4px;
  --spacing-reverseBoxShadowX: -4px;
  --spacing-reverseBoxShadowY: -4px;
  --radius-base: 5px;
  --font-weight-base: 500;
  --font-weight-heading: 900;
}
```

Rules that follow from these tokens:
- Every bordered surface (cards, buttons, inputs, badges, alerts) uses `border-2 border-border`, `rounded-base`, and `shadow-[var(--shadow)]` (a hard offset shadow, **no blur, no gradients**).
- Body text `font-weight: var(--font-weight-base)` (500). All headings `var(--font-weight-heading)` (900).
- Interactive hover/press pattern (use everywhere a surface is clickable):
  - rest: `shadow-[var(--shadow)]`
  - hover: `translate-x-boxShadowX translate-y-boxShadowY shadow-none` (the element sinks into its shadow)
  - active: same as hover
  - transition: `transition-all` at ~100ms, no easing flourishes
- `reverseBoxShadowX/Y` are for the opposite lift effect (element rises toward top-left), use sparingly, e.g. on the primary download button hover only if the sink effect feels wrong on mobile.

### 4.2 Colour palette

The extension UI uses the neo-brutalist theme and colours of the Dormly hostel complaint UI. **TODO(owner): paste the exact hex values from the Dormly screenshots / UI.md.** Do not guess hex values. Define them once as CSS variables and reference only the variables:

```css
:root {
  --background: /* TODO from UI.md */;
  --foreground: /* TODO from UI.md */;
  --border:     /* TODO from UI.md, normally near-black */;
  --main:       /* TODO from UI.md: primary accent (CTA buttons, highlights) */;
  --main-foreground: /* TODO */;
  --secondary:  /* TODO: second accent (Firefox button, badges) */;
  --tertiary:   /* TODO: third accent (Chromium button / section bands) */;
  --card:       /* TODO */;
  --muted:      /* TODO */;
}
```

Usage rules (so the agent can build before the hex values exist):
- Page background = `--background`. Section bands alternate between `--background` and a flat accent colour, separated by a `border-y-2 border-border`.
- Primary CTA = `--main`. Chromium download button = `--main`. Firefox download button = `--secondary`. They must be clearly distinguishable from each other but equal in size and weight (neither browser is "second-class").
- Text on any coloured surface must meet WCAG AA contrast. If a TODO colour fails contrast, flag it in a code comment and pick the foreground (black/white) that passes.
- Dark mode: **not in v1.** Light only, to match the extension UI.

### 4.3 Typography

- Headings: a heavy display/grotesque face at weight 900. Use the same heading face as `UI.md`. TODO(owner) if not specified there; fall back to `Space Grotesk` or `Archivo Black`.
- Body/UI: a clean sans at weight 500 (same as `UI.md`; fallback `Inter`/`DM Sans`).
- Mono (for code, versions, keyboard keys): `JetBrains Mono` or `Space Mono`.
- Scale: h1 `clamp(2.5rem, 6vw, 5rem)`, h2 `clamp(1.75rem, 4vw, 3rem)`, h3 `1.5rem`, body `1rem/1.6`, small `0.875rem`.
- Headings use tight leading (`1.05–1.15`) and are allowed to be uppercase for section labels only (small badges), not for h1/h2.

### 4.4 Layout and spacing

- Max content width `1200px`, centred, `px-4` mobile / `px-8` desktop.
- Section vertical padding `py-16` mobile / `py-24` desktop.
- 12-column grid on desktop, single column below `md` (768px).
- Gap rhythm: multiples of 4px. Card inner padding `p-6`.
- Mobile-first. Test at 360px, 768px, 1280px.

### 4.5 Decorative language (keep restrained)

- Thick borders, hard shadows, flat colour blocks, a slight (1–2°) rotation on a few badges/stickers only.
- One `Marquee` band (see §6.4) for the trust phrases. No other continuous animation.
- Respect `prefers-reduced-motion`: marquee pauses, hover translation stays (it is instant).
- No stock photos, no glassmorphism, no gradients, no emoji as icons. Use `lucide-react` icons inside bordered squares.

---

## 5. Site map

Single page, plus two small pages.

| Route | Purpose |
|---|---|
| `/` | Landing page with all sections in §6 |
| `/install` | Detailed install help per browser family (§8) |
| `/privacy` | Plain-language privacy statement (§9) |

Anchor links on `/`: `#download`, `#how`, `#features`, `#privacy`, `#limits`, `#faq`.

---

## 6. Landing page (`/`) — section by section

### 6.1 Top navigation (sticky)

- Left: logo block (`PRODUCT_NAME` in heading font inside a bordered, shadowed box).
- Centre/right links (desktop): How it works, Features, Privacy, FAQ.
- **Far right: a `Get the extension` Button (primary, `--main`). This is download location #1.** Clicking it scrolls to `#download` (it does not start a download by itself).
- Mobile: logo + the same `Get the extension` button + a menu Sheet for the links. Keep the button visible on mobile at all times.
- Nav has `border-b-2 border-border`, solid `--background`, no blur.

### 6.2 Hero

Two columns on desktop (text left, product visual right), stacked on mobile (text first).

Left column:
- Small badge: `FREE · LOCAL · NO ACCOUNT`
- h1 (draft, owner may edit): **"Find that thing you read. By what it was about."**
- Sub-heading (1–2 lines): "Passively remembers the pages, PDFs and videos you read, then finds the exact passage later by meaning. Everything stays on your device."
- **Download location #2 (primary): the `DownloadButtons` component (§7) in its `hero` variant.** Two equal buttons side by side: **Get for Chromium browsers** and **Get for Firefox browsers**, with the visitor's detected browser visually emphasised (§7.3).
- Under the buttons, one line of small text: "Chrome, Edge, Brave, Arc, Opera, Vivaldi · Firefox, Zen, LibreWolf, Floorp" (see §7.4 for the exact mapping). Plus: "Free. No account. Nothing leaves your device."

Right column:
- A framed (border + hard shadow) mock of the extension's search popup, built from real screenshots of the extension UI once available (`/public/screens/popup-search.png`). Until then, use a static HTML/CSS mock of the search box with 2–3 sample result rows (passage text, page title, domain, "read 3 weeks ago"). Mark clearly with a code comment `PLACEHOLDER-MOCK`.
- Two small rotated sticker badges overlapping the frame corners: `LOCAL ONLY`, `FINDS THE EXACT PASSAGE`.

### 6.3 "Problem" strip (short)

A flat accent-colour band, one sentence, large: "You read it. You know you read it. You can't find it." Under it, three small cards (Card component) with the scenarios: *an article from last month*, *a paragraph inside a long PDF*, *a talk where the answer was at 23:40*. Each card: icon in a bordered square, a one-line caption. No claims beyond these three.

### 6.4 Trust marquee

Use the repo's `Marquee` component. Items, separated by a bordered star/square glyph:
`LOCAL-FIRST` · `NO ACCOUNT` · `NO EXTERNAL AI APIS` · `SEARCH BY MEANING` · `FREE` · `RETURNS THE EXACT PASSAGE`

Full-bleed band with `border-y-2 border-border`, accent background. Pauses on hover and under reduced-motion.

### 6.5 How it works (`#how`)

Three numbered steps in a row (stacked on mobile), each is a Card with a big number in heading font:
1. **Read normally.** "It quietly notes the pages, online PDFs and videos you spend time on."
2. **Search later.** "Type what you remember: the idea, not the exact words."
3. **Jump to the spot.** "Get the passage itself, the PDF page, or the video chapter."

Below the steps, a small Alert component (info style): "Search never rewrites or summarises. It shows you what you actually read."

### 6.6 Features (`#features`)

Grid of Cards, 2 columns tablet / 3 desktop. Each card: icon in bordered square, h3, 1–2 line body.

1. **Search by meaning** — Finds notes by what they're about, not keywords.
2. **Exact passage, not a link** — Lands you on the passage, the PDF page, or the video chapter.
3. **Passive capture** — No saving, no tagging, no bookmark habit.
4. **Fully local** — Indexed and searched on your device.
5. **Scanned PDFs, only where you looked** — OCR runs on the single page you dwell on, never the whole file.
6. **YouTube by chapter** — Remembers the video's title, description and chapters, so a described memory points to the right video and section.

(Six cards only. Do not add a "coming soon" card here; roadmap items live in §6.9.)

### 6.7 Download section (`#download`) — **download location #3 (the main one)**

Full-width coloured band, `border-y-2`. This is the canonical download area. Full spec in §7. Layout:

- h2: **"Get {PRODUCT_NAME}"**
- Sub: "Pick your browser family. Same extension, same features."
- A `Tabs` component or two large side-by-side Cards (decision: **two large side-by-side Cards**, stacked on mobile; no tabs, so both options are visible without interaction):
  - **Card A: Chromium browsers**
  - **Card B: Firefox browsers**
- Under the cards: a row with "Version `x.y.z` · Updated `date` · [Release notes] · [Source/Changelog link TODO(owner)]" in small mono text.
- Under that, an Alert: "Not sure which one? If your browser's menu says *Extensions* and it looks like Chrome, choose Chromium. If it looks like Firefox, choose Firefox. We'll pre-select the likely one for you." (Show only when detection fails; see §7.3.)
- Safari line (small): "Safari isn't supported yet."

### 6.8 Privacy (`#privacy`)

Two columns: left, h2 "Your reading stays yours."; right, a Card with a bulleted list:
- Everything is indexed and searched on your device.
- No account, no sign-up.
- No external AI APIs are called.
- You can delete everything from the extension's settings. TODO(owner): confirm this exists in PRD1 before keeping this line.
- Link: "Read the full privacy statement" → `/privacy`.

Do not use the words "encrypted", "private by design" or "GDPR compliant" unless the owner confirms the facts. Say only what is in §2.

### 6.9 Honest limits (`#limits`)

Small section with an Alert in warning style, heading "What it can't do yet". Items:
- Local PDFs opened from your computer aren't captured yet. Online PDFs are.
- YouTube transcripts aren't captured yet; title, description and chapters are.
- Safari isn't supported.

Below, a muted line: "Working on: a built-in PDF viewer for local files, and YouTube captions." (Matches the parked work in PRD1. Keep the wording as "working on" only if the owner confirms; otherwise write "Planned".)

### 6.10 FAQ (`#faq`)

Use the repo's `Accordion`. Questions and answers (copy is final unless marked TODO):

1. **Is it really free?** Yes. No account, no trial.
2. **Does my data leave my device?** No. Capture, indexing and search run locally.
3. **Does it use AI?** It uses on-device models to match by meaning and returns passages you actually read. It doesn't call external AI APIs and doesn't generate answers. TODO(owner): confirm "on-device models" wording against PRD1.
4. **Which browsers work?** Chromium-based (Chrome, Edge, Brave, Arc, Opera, Vivaldi) and Firefox-based (Firefox, Zen, LibreWolf, Floorp). Safari doesn't.
5. **Why doesn't it capture my local PDFs?** Browsers block extensions from reading local PDF files. Online PDFs work. We're looking at a built-in viewer.
6. **Why not YouTube transcripts?** YouTube blocks the methods extensions can use. We capture title, description and chapters instead.
7. **How do I remove it and my data?** Remove the extension from your browser's extensions page; its stored data goes with it. TODO(owner): confirm.
8. **How is this different from bookmarking or browser history?** History matches titles and URLs; this matches what the page was about, and you don't have to save anything.

### 6.11 Final CTA band — **download location #4**

Big flat band, h2 "Stop re-finding things." Then `DownloadButtons` in its `hero` variant again (same component, same behaviour).

### 6.12 Footer

Bordered top. Columns: Product (How it works, Features, Download), Help (Install help `/install`, FAQ), Legal (Privacy `/privacy`), Links (Source repo TODO(owner), Reddit TODO(owner), Twitter/X TODO(owner)). Small line: "Built by Yash." and the version.

---

## 7. Download system (the core of this site)

### 7.1 Where the download options appear (summary)

| # | Location | Variant | Behaviour |
|---|---|---|---|
| 1 | Sticky nav, far right | single button "Get the extension" | Scrolls to `#download` |
| 2 | Hero | `hero` (two buttons) | Direct to the correct store/file |
| 3 | `#download` section | `cards` (two large cards) | Direct, with install notes and version info |
| 4 | Final CTA band | `hero` (two buttons) | Direct |
| 5 | `/install` page | `cards` + step guides | Direct |
| 6 | Mobile sticky bottom bar | single button | Scrolls to `#download`; shown only on `< md` after scrolling past the hero |

All real download actions go through one shared component, `DownloadButtons`, so link targets live in one config file only.

### 7.2 Config: single source of truth

`/config/download.ts`:

```ts
export const DOWNLOAD = {
  version: "0.0.0",                // TODO(owner)
  updated: "YYYY-MM-DD",           // TODO(owner)
  chromium: {
    label: "Get for Chromium browsers",
    // Preferred: store listing. Fallback: direct zip for manual install.
    storeUrl: "",                  // TODO(owner): Chrome Web Store listing URL
    edgeUrl: "",                   // TODO(owner): optional Edge Add-ons listing
    zipUrl: "/downloads/mnemos-chromium-0.0.0.zip", // manual "Load unpacked" fallback
  },
  firefox: {
    label: "Get for Firefox browsers",
    storeUrl: "",                  // TODO(owner): addons.mozilla.org listing URL
    xpiUrl: "/downloads/mnemos-firefox-0.0.0.xpi",  // signed XPI fallback
  },
  releaseNotesUrl: "",             // TODO(owner)
};
```

Resolution rule for each button's `href`:
1. If `storeUrl` is non-empty, use it (opens in a new tab, `rel="noopener noreferrer"`).
2. Else, use the direct file (`zipUrl` / `xpiUrl`) with the `download` attribute.
3. If both are empty, render the button disabled with the label suffix "(coming soon)" and a tooltip. Never render a dead link.

Notes for the owner (put in a code comment, not on the page):
- Firefox requires add-ons to be signed to install permanently in release Firefox. A raw unsigned `.xpi` will only work in Developer Edition / Nightly / temporary loading. For real users, submit to addons.mozilla.org (listed or self-distributed/unlisted signing) and use the signed file.
- Chromium browsers can't install a plain `.zip` permanently; users must enable developer mode and "Load unpacked". That is why the Chrome Web Store listing is the preferred route. The Brave/Arc/Opera/Vivaldi family installs from the Chrome Web Store.
- Edge can use the Chrome Web Store but also has its own Add-ons store; `edgeUrl` is optional.
- The extension must ship **two builds** from the same source: a Manifest V3 Chromium build and a Firefox build (Firefox-specific `browser_specific_settings.gecko.id`, and background-script differences). This is PRD1's concern; the website only links to both.

### 7.3 Browser detection and emphasis

Client-side only, no network call, no fingerprinting beyond the UA string.

- Detect on mount:
  - Firefox-family if the UA contains `Firefox/` (covers Firefox, Zen, LibreWolf, Floorp, which keep the Firefox token) → emphasise the Firefox button.
  - Chromium-family if `navigator.userAgentData?.brands` contains "Chromium", or the UA contains `Chrome/` or `Edg/` → emphasise the Chromium button.
  - Safari-only UA (no `Chrome/`) or unknown → no emphasis; show the "Not sure which one?" Alert (§6.7); if Safari, show "Safari isn't supported yet."
  - Mobile UA → show a short note "Install on a desktop browser. Mobile isn't supported yet." (Do not hide the buttons; people may be sending the link to themselves.)
- "Emphasised" means: a `Likely your browser` Badge (bordered, small) on that button/card and that button rendered first (left or top). The other is still full-size, fully visible and fully clickable.
- Server render both buttons identically (no layout shift); apply emphasis after hydration without moving elements (use order + badge only, reserve badge space).
- Brave note: Brave reports as Chromium; no special-casing.

### 7.4 Supported-browser mapping (shown as small text and on `/install`)

| Family | Button | Browsers named in copy |
|---|---|---|
| Chromium | Get for Chromium browsers | Chrome, Edge, Brave, Arc, Opera, Vivaldi |
| Firefox | Get for Firefox browsers | Firefox, Zen, LibreWolf, Floorp |

Only name browsers the owner has tested or that are standard members of the family. **TODO(owner): confirm which of these have actually been tested.** The owner has tested in Zen; remove any name that has not been tested before launch, or mark it "should work".

### 7.5 `DownloadButtons` component spec

Props: `variant: "hero" | "cards"`, `className?`.

`hero` variant:
- Two Buttons in a row (stack on `< sm`), each `min-h-14`, `px-6`, heading-weight label, icon on the left (`lucide-react`, e.g. `Download`; no browser trademark logos unless the owner supplies permitted assets).
- Chromium button: `bg-[--main]`; Firefox button: `bg-[--secondary]`. Both `border-2 border-border rounded-base shadow-[var(--shadow)]` with the sink hover.
- Below each label (small, 12px): "Chrome · Edge · Brave · Arc…" and "Firefox · Zen · LibreWolf…" (short forms).
- Keyboard: both are real `<a>` elements styled as buttons, focusable, with a visible focus ring (`outline-2 outline-offset-2 outline-border`).
- Accessible names: "Get for Chromium browsers, opens the extension store" / "…downloads the extension file" depending on resolved target.

`cards` variant (used in `#download` and `/install`):
Two Cards of equal size, each containing, top to bottom:
1. Badge row: family name, plus `Likely your browser` badge when detected.
2. h3: "Chromium browsers" / "Firefox browsers".
3. One line: browsers included.
4. The primary download Button (same resolution rule as §7.2), full width.
5. A secondary text link, only when both a store link and a file exist: "Prefer a file? Download the .zip" / "Download the .xpi". Small, underlined, mono.
6. A 3-line "How to install" summary:
   - Chromium (store): "1. Click Add to Chrome/Edge/Brave. 2. Confirm. 3. Pin the icon."
   - Chromium (zip fallback): "1. Unzip. 2. Open `chrome://extensions`, enable Developer mode. 3. Click Load unpacked and select the folder."
   - Firefox (store): "1. Click Add to Firefox. 2. Confirm. 3. Pin the icon."
   - Firefox (xpi fallback): "1. Click the .xpi. 2. Confirm the install prompt. 3. Pin the icon."
   The summary shown must match which target actually resolved (store vs file).
7. A "More help" link → `/install#chromium` or `/install#firefox`.

Click feedback: after click, the button label briefly (2s) changes to "Opening…" / "Downloading…", then restores. No modals, no email gates, no pop-ups.

### 7.6 Copy rules for download UI

- Always say "Get for …", never "Download for Chrome" (store installs are not file downloads).
- Never imply a specific browser is preferred beyond the "Likely your browser" badge.
- Always show the version and updated date near the download area.
- Never ask for an email to download.

---

## 8. `/install` page

Purpose: remove install friction.

Structure:
1. h1 "Install {PRODUCT_NAME}".
2. `DownloadButtons` `cards` variant at the top.
3. Section `#chromium`: numbered steps with screenshots (placeholders `/public/screens/install-chromium-*.png`), store route first, then "Manual install (zip)" collapsed in an Accordion.
4. Section `#firefox`: same structure; manual route is "Install from file" via the `about:addons` gear menu. Note for Zen/LibreWolf/Floorp: "Use the same steps; the menu looks the same."
5. Section "After installing": pin the icon, open the search shortcut (TODO(owner): shortcut from PRD1/UI.md), first-run behaviour (it starts remembering what you read from now on; it does not import your history. TODO(owner): confirm).
6. Section "Troubleshooting" (Accordion): "The extension doesn't show a button" (pin it from the puzzle menu), "Firefox says it can't verify the add-on" (unsigned build; use the store version), "Chrome says Developer mode extensions are disabled" (managed device policy).
7. Footer CTA back to `/`.

---

## 9. `/privacy` page

Plain text, short, readable, in a single bordered Card on the page background. Sections: What the extension stores (the pages, PDFs and video metadata you read, locally), What leaves your device (nothing, from the extension; the website itself uses TODO(owner): analytics choice, default none), Permissions it asks for and why (TODO(owner): list from the extension manifest; the agent must read the manifest from PRD1 output and write one plain sentence per permission), How to delete your data, Contact (TODO(owner)).

Do not copy legal boilerplate. Do not make claims not in §2.

---

## 10. Content, SEO and meta

- `<title>`: "{PRODUCT_NAME}: find what you read, by what it was about"
- Meta description (≤155 chars): "A free, local-first browser extension that remembers what you read and finds the exact passage later by meaning. No account."
- Open Graph image: 1200×630, neo-brutalist card with the logo block and tagline, generated statically (`/public/og.png`). TODO(owner): supply or generate.
- `lang="en"`, semantic landmarks (`header`, `main`, `section` with `aria-labelledby`, `footer`), one `h1` per page.
- `robots.txt` allows all; `sitemap.xml` lists the three routes.
- Favicon: the logo block mark, 32×32 and SVG.
- Structured data: `SoftwareApplication` JSON-LD with `applicationCategory: "BrowserApplication"`, `operatingSystem: "Any"`, `offers.price: "0"`. Only include fields that are true.

---

## 11. Performance, accessibility, quality bar

- Lighthouse targets on mobile: Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100.
- No third-party scripts. Analytics: none by default. If the owner wants any, it must be cookieless and privacy-first (TODO(owner)); the site must not contradict its own "local, private" message.
- Images: `next/image` or static export-safe equivalents, explicit width/height, `loading="lazy"` below the fold, WebP/AVIF.
- Keyboard: every control reachable, visible focus ring, accordion keyboard behaviour from Radix.
- Colour contrast AA on all text, including text on accent bands.
- `prefers-reduced-motion` honoured.
- Layout: no horizontal scroll at 360px; buttons at least 44×44px tap targets.
- Total JS shipped to the landing page under ~100KB gzipped (excluding fonts).

---

## 12. Build order for the coding agent (single pass)

Do all steps in sequence without asking questions; leave `TODO(owner)` placeholders where information is missing.

1. Scaffold Next.js (App Router, TS, static export) + Tailwind v4 + shadcn init.
2. Add the global tokens from §4.1 and the palette variables from §4.2 (placeholders if hex values missing).
3. Install the neobrutalism components from `ekmas/neobrutalism-components` listed in §3; wire them to the tokens.
4. Build `/config/download.ts` (§7.2) and `lib/detectBrowser.ts` (§7.3).
5. Build `DownloadButtons` (§7.5) with both variants and the disabled "coming soon" state.
6. Build the layout: nav (§6.1), mobile sticky bar, footer (§6.12).
7. Build landing sections in order §6.2 → §6.11.
8. Build `/install` (§8) and `/privacy` (§9).
9. Add SEO/meta (§10), `robots.txt`, `sitemap.xml`, JSON-LD.
10. Run the quality pass (§11): keyboard walk-through, 360/768/1280 screenshots, Lighthouse, reduced-motion check.
11. Output a short `README.md` listing every remaining `TODO(owner)` item, grouped by file.

---

## 13. Acceptance criteria

- A visitor on desktop Firefox or Zen sees the Firefox button flagged "Likely your browser" and can install in two clicks; same for Chrome/Brave/Edge with the Chromium button.
- Both browser options are visible and equally sized in every download location, with no interaction needed to see the second one.
- No dead download links: a button is either live or visibly "(coming soon)".
- The page states the known limits (local PDFs, YouTube transcripts, Safari) honestly.
- Visual style is consistent with `UI.md` (same theme, colours, heading weight 900, 4px hard shadow, 5px radius).
- Changing `PRODUCT_NAME` or a download URL requires editing exactly one file.
- All `TODO(owner)` items are listed in `README.md`.

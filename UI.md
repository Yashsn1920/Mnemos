# PRD 2 of 3: Extension UI Design

| | |
|---|---|
| **Codename** | `lookback` (placeholder; final name not decided, so every visible name is `{{PRODUCT_NAME}}`) |
| **Owner** | Yash |
| **Version** | 0.1, 2026-11-28 |
| **Scope** | Visual design, layout, components, states, microcopy, accessibility and front-end implementation of every extension surface |
| **Depends on** | PRD 1 (`prd/PRD-1-extension.md`), especially §5.11 service API and `docs/ui-contract.md` from its Stage 4 |
| **Feeds** | PRD 3 (website): design tokens, logo, icons, screenshots, copy bank |
| **Theme source** | The Dormly hostel complaint system UI (three screenshots: dashboard, complaints table, notices form). Colours below were **sampled from those screenshots**, not guessed |

---

## 0. How to use this document

**Where this sits**

| PRD | Covers |
|---|---|
| PRD 1 | Extension logic: capture, storage, search, sources, privacy, tests, packaging |
| **PRD 2 (this file)** | What the extension looks like and how it behaves on screen |
| PRD 3 | Promotional and download website, which reuses this file's tokens and assets |

**Rules for the UI work**

1. The UI may only call the service API in PRD 1 §5.11. It never touches IndexedDB, jobs, or capture code.
2. If a design needs something the API doesn't offer, write a change request in `docs/ui-change-requests.md` (the proposed list is in §9). Do not work around it. If a request is rejected, the dependent feature is cut, not faked.
3. UI work can start **in parallel with PRD 1 Stages 2 and 3** using the mock service harness (U0). Integration with the real services happens after PRD 1 Stage 4.
4. Every control keeps the `data-testid` values PRD 1 Stage 4 defined. New controls get new ones.
5. All rules from PRD 1 Appendix A still apply: local only, no remote fonts or scripts, exact dependency versions at least 14 days old, no telemetry, `textContent` for anything that came from a web page.

**Tags:** **[v1]** ships in the first release. **[v1.1]** designed now, built once its service exists. **[GATE]** must pass before moving on.

**Working method with the coding agent:** save this file in the repo as `prd/PRD-2-ui.md` (the stage prompts refer to that path), and otherwise work as in PRD 1 §0. Save PRD 1 Appendix A as `AGENTS.md`, paste the stage prompt from §10, and the agent writes `docs/ui-stage-N-report.md` and stops.

---

## 1. Design intent

**What the product is:** a quiet tool that remembers what you read and hands back the exact passage, PDF page or video chapter. People open it for a few seconds, usually while irritated that they can't find something.

**Visual direction (fixed by Yash's brief): neo-brutalist, as in Dormly.** Thick black outlines, hard offset shadows with no blur, flat saturated accents on an off-white dotted canvas, a heavy black display face, and monospace for structural labels. The Dormly look is followed exactly. Where the brief says nothing, the choices below are made for this product.

**Why this style suits the product**

- **It reads as honest.** Nothing is glossy or hidden. For a tool that reads your browsing, a design with no sparkle and no soft gradients supports trust.
- **It is fast to scan.** Heavy outlines and flat colour make result types and states obvious at a glance.
- **It screenshots well.** First reach comes from Reddit and Twitter posts, and a bold, distinctive UI is recognisable in a thumbnail.
- **It avoids the look of "AI products"** (glow, sparkles, purple gradients), which fits a retrieval-only tool.

**Principles**

1. **The passage is the hero.** Results show the matching text first and large, not the page title.
2. **Say where the click lands.** Every result carries a *locator tab* (PAGE 14, 12:31, PASSAGE). It is the signature element of this design and the one place boldness is spent.
3. **Privacy state is never hidden.** Whether capture is on, paused, or blocked for this site is visible on every surface.
4. **Colour always has a label.** A badge colour never carries meaning alone.
5. **Sparing motion.** Motion answers an action (press, open, confirm). Nothing animates on its own.
6. **Plain words.** Sentence case, active verbs, no marketing, never the word "AI" in the UI.

### 1.1 Design review: plan against the brief

The skill-level check for this design was to compare the plan with what a generic generator would produce for "browser extension search UI", and revise what read as a default.

| Area | Generic default | What this design does instead |
|---|---|---|
| Overall look | Soft cards, rounded corners, grey shadows, gradient accent | Square corners, 4 px black outlines, hard 10 px offset shadows, flat colour. **This one follows the brief.** |
| Result card | Title, snippet, grey metadata line with dots | Passage-first card with a black locator tab, a coloured type badge, domain as a chip and the date on the right. No dot-joined meta strings |
| Headings | A small tracked-out label above each heading | None. Headings stand alone. Uppercase mono is used only for structural labels: table headers, stat labels, badges, form labels. This also follows Dormly |
| Buttons and links | Arrow glyph appended to every action | Plain verbs, no arrows |
| Numbered markers | 01, 02, 03 on feature blocks | Numbering only on the first-run steps, which really are a sequence |
| Motion | Fade-and-slide on every section | One press interaction (shadow collapses), one reveal for the dialogs. Nothing else |
| Dark mode | Pure black with neon accent | A "Night" theme derived from Dormly's own dark stat band, off-white borders, same accents |

**Changes made after review:** the original idea of using yellow for both the PDF badge and "pending" status was dropped. Status uses green plus text, and type uses cyan, yellow and magenta, so the two systems don't collide.

---

## 2. Reading the Dormly theme

What the three screenshots show, and how each element carries into the extension.

| Dormly element | Observed detail | Used in the extension as |
|---|---|---|
| Top bar | Off-white bar, 4 px black bottom rule, logo and wordmark left, mono nav labels centre, user and action right | App header on the search and options pages |
| Active nav item | Cyan fill, 3 px black border | Current page in the header; selected filter chip |
| Role badge | Cyan, black border, mono uppercase | Capture state pill ("CAPTURING") |
| Page title | Very heavy black display face, 4 px black rule underneath | Page titles on options and first-run |
| Stat band | Black band with large coloured numbers (yellow, cyan, green, magenta) and small grey uppercase mono labels | "Memory counter": pages, PDFs, videos, indexed percentage |
| Card | Off-white fill, 4 px black border, hard black shadow about 10 px | Result cards, settings sections, dialogs |
| Icon tile | Cyan square with black border holding a line icon | Section headers in options |
| Bar chart row | Mono label, cyan fill in a 3 px bordered track, count at the right | Storage meter, indexing progress |
| Empty state | Dashed black border box with centred grey mono text | Empty and no-results states |
| Data table | Black header row with uppercase mono labels, 2 to 3 px row dividers, row highlight in pale cyan | Blocklist and skipped-items tables |
| Status badge | Filled block with black border and uppercase mono text (green "RESOLVED", cyan "IN PROGRESS") | Document status badges, type badges |
| Priority marker | Three small squares plus a word | Not used. Indexing progress uses the same square-segment idea |
| Form field | Uppercase mono label with a magenta square for required, 4 px black border input, grey mono character counter | Settings inputs, blocklist field |
| Primary button | Solid black, white mono text | Primary actions |
| Secondary button | Off-white, black border, hard shadow | Secondary actions |
| Page canvas | Pale blue-grey with a faint dot grid | Page background on every full-tab surface |
| Footer | Thin rule and small grey mono line | Footer with version and licence |

---

## 3. Design tokens

All values in `tokens.css` (Appendix A). Colours are sampled from the screenshots unless marked *designed*.

### 3.1 Colour: Light theme

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#0B0B0B` | Text, borders, shadows, primary button fill |
| `--band` | `#0B0F12` | Dark stat band, table header (a slightly blue-black) |
| `--paper` | `#F2F2F1` | Card and input fill |
| `--paper-tint` | `#F4F7F9` | Second stop of the faint card gradient |
| `--canvas` | `#E2E7EF` | Page background (dot grid on top) |
| `--dot` | `#C9D0DB` | Dot grid dots (*approximate*) |
| `--cyan` | `#01E5F7` | Primary accent: active state, progress, web type |
| `--cyan-tint` | `#B5F2F8` | Row highlight, query-term highlight, hover fill |
| `--yellow` | `#F6E902` | PDF type, warnings |
| `--green` | `#03FB47` | Healthy and done states: capturing, indexed |
| `--magenta` | `#F605CC` | Video type, required marker, danger zone |
| `--muted` | `#585F6D` | Secondary text, counters, placeholder text |
| `--band-label` | `#CDD0D6` | Small labels on the dark band |

### 3.2 Colour: Night theme (*designed*, derived from Dormly's dark band)

| Token | Hex | Role |
|---|---|---|
| `--ink` (text and borders) | `#F2F2F1` | Text, borders |
| `--canvas` | `#0B0F12` | Page background (dot grid `#1B232B`) |
| `--paper` | `#141A20` | Card and input fill |
| `--muted` | `#A7B0BC` | Secondary text |
| Accents | Same as Light | Cyan, yellow, green, magenta unchanged |
| `--on-accent` | `#0B0B0B` | Text on any accent fill (stays dark in both themes) |
| Shadows | Hero, dialogs and stat tiles `#F2F2F1`; result cards `#3A4654`, cyan on hover | Decide finally in U6 with real screenshots |

The theme follows the system setting by default and can be forced to Light or Night in Options.

### 3.3 Semantic colour use

| Meaning | Fill | Always paired with |
|---|---|---|
| Web result | `--cyan` | Text badge "WEB", globe icon |
| PDF result | `--yellow` | Text badge "PDF", file icon |
| Video result | `--magenta` | Text badge "VIDEO", play icon |
| Capturing, indexed, saved | `--green` | Text label |
| Indexing in progress | `--cyan` with square segments | Percentage |
| Paused | Hatched ink on `--paper` | Text "PAUSED" and the badge on the toolbar icon |
| Danger (delete all, block) | `--magenta` header strip | Warning icon and explicit text |
| Attention banner (storage 80%) | `--yellow` | Text and an action |

### 3.4 Contrast (computed from the hex values)

| Pair | Ratio | Rule |
|---|---|---|
| Ink on paper | 17.6 | Body text |
| Muted on paper | 5.7 | Secondary text, passes AA |
| Ink on cyan, yellow, green | 12.7, 15.5, 14.0 | Text on accent fills |
| Ink on magenta | 5.5 | Passes. **Always use ink text on magenta fills** |
| White on magenta | 3.6 | **Fails for normal text. Never use** |
| Magenta text on paper | 3.2 | **Fails. Never use magenta for text on light backgrounds** |
| Cyan, yellow, green on band | 12.4, 15.2, 13.7 | Stat numbers |
| Magenta on band | 5.3 | Passes for stat numbers and large text |
| Night: text on canvas, paper | 17.2, 15.6 | Passes |
| Night: muted on canvas, paper | 8.8, 8.0 | Passes |
| Night: magenta on paper | 4.9 | Passes, but prefer fills with ink text |

An automated check (U0) recomputes every pair used in `tokens.css` and fails the build below 4.5 for text or 3 for component boundaries.

### 3.5 Typography

**Identified from the screenshots (verify against Dormly's CSS `font-family` before locking):**

| Role | Typeface (appears to be) | Weight | Use |
|---|---|---|---|
| Display | **Archivo Black** | 400 (already black) | Page titles, card titles, stat numbers, wordmark |
| Structural labels and data | **Space Mono** | 700 for labels, 400 for data | Nav, badges, table headers, form labels, counters, locator tabs, dates |
| Body | **Space Grotesk** | 400 and 500 | Passages, descriptions, settings text, inputs |

All three are open-source (SIL OFL), as far as I know. **Verify each licence** and ship the licence texts in `public/licenses/`.

**Loading rule:** fonts are bundled as WOFF2 Latin subsets inside the extension. **No Google Fonts, no remote loading**, because the product's promise is that nothing is fetched. Total font budget 160 KB. Fallbacks: display `Impact, "Arial Black", system-ui, sans-serif`; mono `ui-monospace, "Cascadia Mono", Menlo, monospace`; body `system-ui, sans-serif`.

**Scale.** Dormly is a full-page admin dashboard; the extension is denser, so values are about 75% of Dormly's, with a larger scale for the full-tab search page.

| Token | Search page and options | Popup | Use |
|---|---|---|---|
| `--fs-title` | 44 px / 1.05, display | 24 px | Page title |
| `--fs-h2` | 24 px / 1.15, display | 18 px | Card and section titles |
| `--fs-h3` | 18 px / 1.25, display | 16 px | Result titles |
| `--fs-stat` | 40 px / 1, display | 28 px | Stat numbers |
| `--fs-body` | 16 px / 1.55, body | 14 px / 1.5 | Passages, text |
| `--fs-label` | 12 px, mono 700, letter-spacing 0.08em, uppercase | 11 px | Structural labels only |
| `--fs-data` | 13 px, mono 400 | 12 px | Dates, counters, URLs |

Line length of passages is capped at 72 characters. Never uppercase anything outside the structural labels listed above.

### 3.6 Space, borders, radii, shadows

| Token | Value | Notes |
|---|---|---|
| Spacing unit | 4 px base: 4, 8, 12, 16, 24, 32, 48, 64 | |
| `--bw` | 3 px | Inputs, buttons, badges, tracks (measured 3 to 4 px) |
| `--bw-lg` | 4 px | Cards, header rule, title rule (measured 4 px) |
| `--radius` | 0 | No rounded corners anywhere |
| `--shadow-card` | `10px 10px 0 var(--ink)` | Cards (measured about 9 to 10 px) |
| `--shadow-btn` | `5px 5px 0 var(--ink)` | Buttons |
| `--shadow-pressed` | `0 0 0 var(--ink)`, element translated by the removed offset | Pressed state |
| `--shadow-popup` | `6px 6px 0 var(--ink)` | Popup sections (smaller) |
| Header height | 64 px (page), 56 px (popup) | |
| Content width | 960 px max, centred | |
| Page padding | 32 px at 1100 px and above, 20 px below | Dormly uses about 70 px; the extension is denser |

Measurements are from the screenshots and approximate (plus or minus 1 px). Tune against Dormly's CSS if available.

### 3.7 Motion

| Interaction | Behaviour | Duration |
|---|---|---|
| Button and card press | Element moves down-right by the shadow offset while the shadow shrinks to 0 | 80 ms ease-out |
| Card hover | Moves up-left 2 px, shadow grows to 12 px | 100 ms ease-out |
| Dialog open | Hard slide down 12 px plus fade | 140 ms |
| Toast | Slides in from the bottom edge | 140 ms |
| Progress bar | Width changes in steps of its square segments, no easing | n/a |

Nothing animates on load. Under `prefers-reduced-motion: reduce` all transforms are removed and states change instantly; the pressed state shows through an inverted fill instead.

### 3.8 Iconography

Line icons (2 px stroke, square caps) from **Lucide**, bundled as inline SVG for only the icons used, inside cyan tiles with a 3 px border when used as section markers. ISC licence, as far as I know. **Verify** and keep the licence text in `public/licenses/`. Icons needed: search, globe, file-text, play, clock, pause, play-circle, trash, shield, download, upload, settings, external-link, x, check, alert-triangle, eye-off, chevron-down.

---

## 4. Components

Every component is built once, shown in the gallery (U0) in every state, and reused everywhere. Sizes below are for the full-tab pages; the popup uses the smaller tokens from §3.5 and §3.6.

### 4.1 Button

| Variant | Look | Use |
|---|---|---|
| Primary | `--ink` fill, `--paper` mono text, 3 px border, `--shadow-btn` in `--cyan` | One main action per area |
| Secondary | `--paper` fill, ink border, ink hard shadow | Everything else |
| Danger | `--magenta` fill, **ink** text, ink border, ink shadow | Delete all, forget, block |
| Ghost | No border or shadow, underlined mono text | Low-priority actions inside cards |

**States**

- **Hover:** fill lightens to `--cyan-tint` (secondary and ghost).
- **Pressed:** moves down-right by the shadow offset, shadow collapses (§3.7).
- **Focus-visible:** a 3 px ink outline with a 3 px offset, plus a 3 px cyan ring outside it.
- **Disabled:** 50% opacity, no shadow, `aria-disabled`, tooltip explaining why when it isn't obvious.
- **Busy:** label replaced by "Working" and a segmented bar; the button keeps its width.

Minimum height 44 px on full-tab pages, 40 px in the popup.

### 4.2 Search bar (hero)

A 64 px tall input with a 4 px ink border and a 6 px hard shadow, a search icon tile at the left, a mono keyboard hint (`/`) at the right when unfocused, and a clear button when it has text. Placeholder text is in `--muted`: "Describe what you remember". Focus: border stays ink, shadow turns cyan. Submits on Enter and debounces live search by 250 ms.

### 4.3 Chips and filters

Type filter chips (ALL, WEB, PDF, VIDEO) are mono uppercase with a 3 px border. Selected: cyan fill. They behave as a radio group. Date range and domain filters are a select and a text field with the same border treatment. Active filters appear as removable chips below the bar: label, value, an x button with an accessible name.

### 4.4 Badge

| Badge | Fill | Content |
|---|---|---|
| Type | Cyan, yellow, magenta | Icon plus "WEB", "PDF", "VIDEO" |
| Status | Green, cyan, ink | "CAPTURING", "INDEXING 62%", "PAUSED" |
| Skipped reason | `--paper` with ink border | "NO TEXT LAYER", "LOCAL FILE", "DOWNLOAD FAILED" |

All badges have 3 px ink borders and ink text on the fill.

### 4.5 Result card (signature component)

```
                                           ┌──────────────┐
┌──────────────────────────────────────────┤ PAGE 14      │  <- locator tab
│ [PDF] Attention Is All You Need          └──────────────┤
│                                                          │
│  ...the dominant sequence transduction models are based  │
│  on complex recurrent or convolutional neural networks   │
│  that include an encoder and a decoder...                │
│                                                          │
│ ──────────────────────────────────────────────────────── │
│  [ arxiv.org ]                          read 3 weeks ago │
│  [ Open ]  [ More from this page (3) ]  [ ... ]          │
└──────────────────────────────────────────────────────────┘
```

**Anatomy**

- **Locator tab:** a black tab that sits on the card's top-right edge with mono paper-coloured text. It states exactly where Open lands.
  - Web with a text fragment: `PASSAGE`
  - PDF: `PAGE 14`
  - YouTube with a chapter: `12:31`
  - YouTube without a chapter: `VIDEO START`
  - No locator: no tab
- **Type badge and title:** title in display face, 18 px, max 2 lines then ellipsis.
- **Passage:** body face, up to 5 lines, then a fade-free hard cut with an ellipsis. Query terms get a `--cyan-tint` highlight with a 2 px ink underline (a `<mark>` element). Text is set with `textContent` and highlighted by wrapping ranges, never by injecting HTML.
- **Footer row:** domain in a chip (mono), date at the right in mono ("3 weeks ago", full date in the `title` attribute).
- **Actions:** `Open` (primary), `More from this page (N)` (ghost, shown only if the service returns more passages), `...` menu.

**The `...` menu:** Copy link, Forget this page, Never index this site. Both destructive items confirm inline in the card ("Forget this page? Forget / Cancel"). No undo, so the wording is explicit.

**States:** hover and focus move the card (§3.7). The whole card is not a link; `Open` is, so the passage text stays selectable. Cards are in an ordered list. Long unbroken strings wrap (`overflow-wrap: anywhere`).

**Screen-reader name:** "PDF, Attention Is All You Need, arxiv.org, read 3 weeks ago. Opens at page 14."

### 4.6 Stat band and tile

A black band (`--band`) with 3 to 4 tiles divided by 3 px rules. Each tile has a large display-face number in an accent colour and a small uppercase mono label in `--band-label`.

| Tile | Number colour |
|---|---|
| WEB PAGES | Cyan |
| PDFS | Yellow |
| VIDEOS | Magenta |
| INDEXED | Green (percentage); turns cyan with segments while indexing |

Numbers use tabular figures and update without animation.

### 4.7 Progress and meters

A 3 px bordered track filled with cyan segments (one square per 5%). Used for indexing, storage and "Index open tabs". Always has a text value beside it and `role="progressbar"` with `aria-valuenow`. Storage meter turns yellow at 80% with a warning banner and magenta at 100%.

### 4.8 Card and section

Off-white card with a subtle `--paper` to `--paper-tint` gradient, 4 px border, `--shadow-card`. Section header: a cyan icon tile, display-face title, 4 px rule under the header. Danger sections get a magenta strip along the top edge (8 px tall) and a warning icon.

### 4.9 Form controls

- **Text input:** 3 px border, `--paper` fill, 44 px high, mono counter below when length-limited.
- **Label:** uppercase mono, with a magenta square for required fields.
- **Stepper** (for seconds, words): a text input with minus and plus buttons, unit shown in mono.
- **Toggle:** a square switch, 56 by 28 px, 3 px border; on = cyan fill with a check; off = paper with no check. The label always states what is on ("Capture web pages").
- **Checkbox and radio:** square with a 3 px border; radios use a filled inner square.
- **Textarea:** 3 px border, resize handle kept (as in Dormly's notice form).

### 4.7b Dialog

Centred card (max 480 px) over an ink scrim at 60% opacity. Focus is trapped, Esc closes, focus returns to the trigger. Destructive dialogs name the consequence in the title ("Delete everything?") and require typing `DELETE` to enable the danger button.

### 4.10 Toast

Bottom-left card with a 3 px border, one line of text, an optional action, auto-dismiss after 6 s (never for errors). `role="status"` for success, `role="alert"` for errors. Toast text repeats the action's verb: "Forgot this page", "Exported 1,284 items".

### 4.11 Empty-state box

A dashed 3 px ink border box with centred mono text in `--muted`, a short title in display face, and at most one action button (as in Dormly's "No overdue complaints").

### 4.12 Table

Black header row, uppercase mono labels, 3 px row dividers, pale cyan row highlight on hover and keyboard focus. Row actions are buttons with accessible names that include the row ("Remove example.com"). On narrow widths the table becomes stacked rows.

### 4.13 Banner

Full-width strip under the header: yellow (attention) or cyan (information) fill, ink text, an icon, one action, optionally dismissible. Used for paused capture, storage at 80%, and "still indexing".

### 4.14 Skeleton

Search loading uses hatched ink lines on the paper fill (diagonal stripes at 12% opacity), **not** a shimmer, to stay consistent with the no-ambient-motion rule.

---

## 5. Screens

### 5.1 Search page (full tab) [v1]

The main surface. Opened from the popup, the omnibox, the keyboard shortcut or the toolbar icon's middle click.

```
┌────────────────────────────────────────────────────────────────────┐
│ [logo] {{PRODUCT_NAME}}   [Search] [Settings]    [CAPTURING]  [help] │ header 64px, 4px rule
├────────────────────────────────────────────────────────────────────┤
│ banner (only when paused / storage / still indexing)                 │
│                                                                      │
│  ┌──────── dark stat band ───────────────────────────────────────┐  │
│  │ 1,284    41      63     92%                                    │  │
│  │ WEB      PDFS    VIDEOS INDEXED                                │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌ [icon] Describe what you remember                       [ / ] ┐    │ hero search
│  └─────────────────────────────────────────────────────────────┘    │
│  [ALL] [WEB] [PDF] [VIDEO]     [Any time v]  [Any site v]            │
│  filters: [PDF x] [Last month x]                                     │
│                                                                      │
│  18 results                                                          │
│  ┌────────────────────────────────────┬─────────┐                   │
│  │ result card (see 4.5)              │ PAGE 14 │                   │
│  └────────────────────────────────────┴─────────┘                   │
│  ┌ result card ... ┐                                                 │
│  [ Show 20 more ]                                                    │
│                                                                      │
│  footer: version, licences, source                                   │
└────────────────────────────────────────────────────────────────────┘
```

**Alignment:** everything is left-aligned in a 960 px column; the stat band and hero are full column width. Result cards stack with 32 px between them (the shadow needs room).

**Behaviour**

- The page opens with the search field focused and the stat band populated from `getStats()`.
- Typing searches after 250 ms. Enter searches immediately. Empty query shows the empty-query state (§5.7).
- Result count line is mono ("18 results") and doubles as the live region.
- Filters map to the `filters` argument of `search()`: type, date range, domain.
- "Show 20 more" re-queries with `limit` increased by 20.
- The URL hash holds the query (`#q=...`) so reload and back work.
- Header nav: Search, Settings. A **Recent** view [v1.1] is designed in §5.8 and waits for the `listRecent` service.

**Keyboard**

| Key | Action |
|---|---|
| `/` | Focus search (when not in a field) |
| `Esc` | Clear field, then clear filters; closes menus and dialogs first |
| `Down`, `Up` | Move between result cards (roving focus) |
| `Enter` | Open the focused result |
| `Ctrl+Enter` | Open in a new tab |
| `Delete` on a focused card | Starts the inline "Forget this page" confirmation |

### 5.2 Popup (toolbar) [v1]

360 px wide, up to 560 px high. Opens instantly: nothing in it waits on search.

```
┌──────────────────────────────────────┐
│ [logo] {{PRODUCT_NAME}}   [CAPTURING] │ 56px, 4px rule
├──────────────────────────────────────┤
│ THIS PAGE                             │ (needs getTabStatus, CR-2)
│ Counting 18 s of 25 s  ▮▮▮▮▮▯▯▯       │
│ [Forget this page] [Never this site]  │
├──────────────────────────────────────┤
│ Capture web, PDFs and videos  [ on ]  │ toggle = pause/resume
│ Pause on example.com          [ off ] │ pauseSite
├──────────────────────────────────────┤
│ ┌────────── stat band ─────────────┐ │
│ │ 1,284   41   63   92%            │ │
│ │ WEB     PDFS VIDEO INDEXED       │ │
│ └──────────────────────────────────┘ │
│ [ Describe what you remember  ][Go]  │ opens search page with query
│ [Index open tabs]  [Open search page] │
└──────────────────────────────────────┘
```

**Rules**

- The state pill and the toggle always agree. Pausing turns the pill hatched with "PAUSED".
- **This page** block shows the current tab's capture status in plain words: "Counting 18 s of 25 s", "Saved", "Not saved: this site is blocked", "Not saved: too short", "Not saved: private window". It needs `getTabStatus`; without it the block is hidden and nothing else changes.
- "Index open tabs" shows a segmented progress bar and "Indexing 7 of 20 tabs" from the progress events; it can be left running with the popup closed.
- The popup search field only forwards the query to the search page. It does not render results.
- Tab order follows visual order, and the first focus lands on the search field.

### 5.3 Options page (full tab) [v1]

One scrolling page of section cards with a sticky section index at 1100 px and above.

| Section | Contents |
|---|---|
| Capture | Dwell seconds (stepper, default 25), minimum words (250), minimum scroll (15%), toggles for web pages, PDFs (tab time 30 s) and YouTube (watch time 60 s) |
| Blocklist | Table of rules (pattern, source: default or yours, Remove), add field with validation, "Reset to defaults" |
| Skipped items [v1.1] | Table of documents recorded but not indexed (NO TEXT LAYER, LOCAL FILE, DOWNLOAD FAILED) with reason in plain words. Needs `listSkipped` (CR-4) |
| Data | Storage meter against the soft cap, cap field, "Export everything" and the danger zone with "Delete everything" |
| Appearance | Theme: Auto, Light, Night |
| About | Version, licence, source link, and the short list of what the extension does and doesn't do (taken only from `docs/claims-ledger.md`) |

**Rules**

- Settings save on change with a toast ("Saved"). Invalid values show an inline error and are not sent.
- The danger zone is visually separated: magenta strip, warning icon, plain text of the consequence.
- Delete everything opens the destructive dialog (§4.7b). On success the page shows the empty state and a toast.
- Export triggers a file download of the JSON from `exportAll()` and shows "Exported N items".
- No setting for a parked feature is shown in v1 (PDF viewer, captions).

### 5.4 First-run page (opens once after install) [v1]

A full-tab welcome page. It sets expectations, offers the cold-start action, and gets out of the way.

```
┌────────────────────────────────────────────────────────────────────┐
│ [logo] {{PRODUCT_NAME}}                                              │
│                                                                      │
│  Find what you read.                                  (title)        │
│  ───────────────────────────────────────────────────                │
│  ┌ 1  Read as usual ──────────────────────────────────────────┐     │
│  │ Pages, PDFs and videos you spend real time on are saved…    │     │
│  └─────────────────────────────────────────────────────────────┘    │
│  ┌ 2  Start with what is open now ────────────────────────────┐     │
│  │ [ Index my open tabs ]   progress: ▮▮▮▯▯  7 of 20           │     │
│  └─────────────────────────────────────────────────────────────┘    │
│  ┌ 3  Search by what you remember ────────────────────────────┐     │
│  │ [ Describe what you remember          ] [Search]            │     │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌ dark band: what stays true ────────────────────────────────┐     │
│  │ Everything stays on this device. No account. No tracking.   │     │
│  │ Pause or delete everything at any time.                     │     │
│  └─────────────────────────────────────────────────────────────┘    │
│  [Skip and open search]                                              │
└────────────────────────────────────────────────────────────────────┘
```

Numbering is used here because the three steps really are a sequence. The "what stays true" lines come verbatim from `docs/claims-ledger.md`; nothing is shown that the ledger doesn't prove. The model is bundled, so there is **no download step**; if the measured model size is worth stating, it appears here as a number from Stage 0, not an estimate.

### 5.5 Omnibox keyword (`rs`) [v1]

Firefox's omnibox suggestions are plain text, so no styling is available. **Verify the limits** (description length and number of suggestions) in Firefox and Zen.

| Part | Format |
|---|---|
| Default suggestion | `Search your reading for "%s"` (Enter opens the search page with the query) |
| Suggestion line | `[PDF p.14] Attention Is All You Need: ...passage start...` |
| Types | `[WEB]`, `[PDF p.N]`, `[VIDEO 12:31]` |
| Length | Trim to about 110 characters at a word boundary |
| Enter on a suggestion | Opens through `openResult` |

### 5.6 Toolbar icon and badge [v1]

| State | Icon | Badge |
|---|---|---|
| Capturing | Ink outline with cyan fill | None |
| Paused | Same mark, hatched fill | Magenta badge with "II" (ink text) |
| Indexing | Normal icon | None (progress lives in the popup, not on the icon) |

**Mark concept:** a page with a cut corner, drawn with a heavy outline and a hard offset shadow, with a cyan block marking "the place you want". It must read at 16 px, so at that size the shadow is 1 px and details are dropped. Provide 16, 32, 48, 96 and 128 px SVG/PNG, plus a light-toolbar and a dark-toolbar variant if Firefox's `theme_icons` supports it **(verify)**.

### 5.7 State catalogue

Every state PRD 1's contract lists (`docs/ui-contract.md`) has a design here. Copy is in Appendix C.

| State | Surface | Treatment |
|---|---|---|
| First run | First-run page | §5.4 |
| Empty index (nothing captured yet) | Search page | Empty-state box: title, one line, one action "Index my open tabs" |
| Empty query | Search page | Short hint under the hero ("Try describing the topic, not the title"); stat band visible |
| Searching | Search page | Skeleton rows; result count says "Searching" |
| Results | Search page | Cards |
| No results | Search page | Empty-state box with two concrete tips and the active filters offered for removal |
| Indexing in progress | Banner plus stat band | Cyan banner: "Still indexing, results may be incomplete", with percentage |
| Capture paused | Banner plus header pill plus toolbar badge | Yellow banner with a "Resume capture" button |
| Storage at 80% or more | Banner and options meter | Yellow banner with "Manage storage" |
| Service error | Inline error box in place of results | Plain cause and a "Try again" button; the error code is shown in small mono text for bug reports |
| Document skipped (no text, local file, failed) | Options, Skipped items | Reason badge and sentence |
| Delete one | Inline confirmation in the card | Toast "Forgot this page" |
| Delete everything | Destructive dialog | Type `DELETE`, then toast and empty state |
| Export | Options | Busy button, then toast |
| First result opens a deep link that fails (for example text fragment not found) | Browser tab | Handled by PRD 1's in-page highlight fallback; no UI here |

**Error codes:** every code in `docs/ui-contract.md` gets an entry in `src/ui/copy/errors.ts` with title, body and action. Unknown codes fall back to a generic message with the code visible.

### 5.8 Recent view [v1.1]

Added because of Reddit feedback (several users wanted structure and clean-up, not only search). Needs `listRecent` (CR-1).

```
Recent                                               [Today v] [All types v]
┌ Today ─────────────────────────────────────────────────────────┐
│ ▸ Morning session (9:10 to 10:25, 14 items)                    │
│    [WEB] Why long context is slow...   [x forget]              │
│    [PDF] Attention Is All You Need     [x forget]              │
│ ▸ Evening session (20:40 to 21:10, 6 items)                    │
└────────────────────────────────────────────────────────────────┘
```

Items are grouped by day and by gaps of about 30 minutes between captures. Each row has a one-click Forget with an inline confirmation, and a "Never this site" action. Session grouping is done in the UI from the document timestamps unless PRD 1 adds server-side grouping.

---

## 6. Content and microcopy

**Voice:** plain, direct, a little dry. Sentence case. Active verbs. No exclamation marks, no emoji, no marketing words, no "AI". Errors state what happened and what to do, and never apologise.

**Rules**

- A button names what happens: "Delete everything", not "Confirm".
- One action keeps one name everywhere. The button says "Forget"; the toast says "Forgot this page".
- Numbers are exact ("1,284") and dates are relative with the full date in `title`.
- Uppercase appears only in structural mono labels (§3.5).
- Technical terms ("embedding", "index", "vector") are never shown. Use "search model" only when unavoidable.
- Never claim anything that isn't in `docs/claims-ledger.md`.

The full copy bank is in Appendix C.

---

## 7. Accessibility, responsiveness and performance

### 7.1 Accessibility (WCAG 2.2 AA as the floor)

- **Contrast:** §3.4. Ink on accent fills; never magenta text on light backgrounds; never white on magenta.
- **Keyboard:** every action works without a pointer. Logical tab order. Roving focus in the result list. No keyboard traps. Dialogs trap focus and return it.
- **Focus:** always visible, high contrast (ink outline plus cyan ring), never removed.
- **Targets:** at least 40 by 40 px (44 on full-tab pages).
- **Semantics:** native elements first (button, a, input, table, dialog). Landmarks: header, main, nav. Result list is an ordered list. Live regions: result count, indexing progress, toasts.
- **Names:** icon-only buttons have accessible names; row actions include the row's subject.
- **No colour-only meaning:** every colour is paired with text or an icon.
- **Reduced motion:** honoured (§3.7). **Zoom:** usable at 200% and with a 400% text-only zoom without horizontal scrolling of the main column. **Forced colours:** borders use `CanvasText` so the hard-edged layout survives.
- **Language:** `lang="en"` on every page. Strings live in one module so they can be translated later.

### 7.2 Responsive behaviour

| Width | Behaviour |
|---|---|
| 1100 px and above | 960 px column, options section index sticky at the left |
| 720 to 1099 px | Single column, 24 px padding, stat band 2 by 2 |
| Below 720 px | Single column, 16 px padding, tables become stacked rows, filters wrap, shadows reduce to 6 px |
| Popup | Fixed 360 px; heights adapt, scrolls internally past 560 px |

### 7.3 Performance budgets

| Item | Budget |
|---|---|
| Search page JS plus CSS (gzipped, without fonts) | 120 KB |
| Popup JS plus CSS (gzipped) | 60 KB |
| Fonts | 160 KB total |
| Popup first paint | Under 100 ms after open |
| Search page first paint | Under 150 ms |
| Rendering 20 result cards | Under one frame (16 ms) of scripting |
| Layout shift | None after first paint (reserve space for the stat band and skeletons) |

---

## 8. Front-end implementation guide

**Decisions (record each as an ADR; the agent verifies before locking):**

| Decision | Default | Why |
|---|---|---|
| ADR-005 UI framework | **Preact** with `preact/hooks` | About 4 KB, component model suits dialogs, lists and roving focus. Fewer dependencies than React. If the agent finds a reason to keep plain TypeScript and custom elements instead, it records it |
| Styling | Plain CSS files using the tokens in Appendix A. BEM-style class names. **No Tailwind, no CSS-in-JS** | Keeps the hard-edged system explicit and the bundle small |
| Fonts | Bundled WOFF2 Latin subsets in `public/fonts/` | Local only |
| Icons | Lucide, inline SVG, only the icons used | No icon font, no remote sprite |
| State | Local component state plus one small store for `stats`, `settings`, `search` | No state library |
| Service access | One typed `services` client wrapping the PRD 1 messages | The only place the UI talks to the background |

**File layout (inside the PRD 1 repo)**

```
src/ui/
  tokens.css  base.css  components.css
  components/           # Button, Badge, ResultCard, StatBand, Dialog, ...
  screens/              # search/, popup/, options/, welcome/
  copy/                 # strings.ts, errors.ts
  services/             # typed client + mock client
  a11y/                 # focus trap, roving focus, live region helpers
ui-dev/
  gallery.html          # every component in every state, light and night
  harness.html          # each screen against the mock service, with a state switcher
public/fonts/  public/licenses/  public/icons/
```

**Mock harness (the most important tool in this PRD).** `ui-dev/` runs the screens in a normal browser tab against a `MockServiceClient` that implements the PRD 1 §5.11 interface with fixtures: 200 realistic results (long titles, very long unbroken strings, passages with no match, all three types), configurable latency, injectable errors, indexing progress, paused and storage-warning states. A control panel switches states. This lets the UI be built and reviewed before the real services exist and gives fast visual regression checks.

**Testing**

- Component tests with Vitest and a DOM environment: states, keyboard behaviour, focus handling.
- Automated contrast check recomputing every token pair (§3.4).
- A scripted screenshot pass of the gallery and harness in Firefox, light and night, kept in `docs/ui-screenshots/` for review and for PRD 3.
- Manual keyboard-only run and a 200% zoom run per screen.

**Security note:** passages, titles and URLs came from web pages. Set them with `textContent` or attribute setters; highlighting wraps ranges in `<mark>` nodes built with the DOM API. No `innerHTML` anywhere in `src/ui/`.

---

## 9. Change requests to PRD 1

Raise these in `docs/ui-change-requests.md` before UI Stage U2. Each has a default if it is rejected.

| ID | Request | Needed for | If rejected |
|---|---|---|---|
| CR-1 | `listRecent({ cursor, limit, filters })` returning documents by `lastSeen` | Recent view (§5.8) | Cut Recent view |
| CR-2 | `getTabStatus(tabId?)` returning `{ state: 'counting' \| 'saved' \| 'blocked' \| 'too-short' \| 'paused' \| 'private' \| 'unsupported', secondsActive, threshold, docId?, reason? }` | Popup "This page" block, "Forget this page" in the popup | Hide the block |
| CR-3 | `getDocPassages(docId, query, limit)` | "More from this page" on result cards | Hide that button |
| CR-4 | `listSkipped()` returning docs with `status` and `failReason` | Skipped items table | Show only counts from `getStats()` |
| CR-5 | A `ui` namespace in settings: `{ theme: 'auto' \| 'light' \| 'night', onboardingDone: boolean }` | Theme choice, show first-run once | Store these in extension-page `localStorage` instead |
| CR-6 | `openResult(result, { newTab })` | Ctrl+Enter, middle click | Always open per PRD 1 default |
| CR-7 | `getStats()` also returns `softCapBytes`, `skippedCount`, `indexedPercent` | Stat band and storage meter | Compute percent from existing fields |

---

## 10. Delivery stages

UI Stages U0 and U1 can run alongside PRD 1 Stages 1 to 3. U2 onwards needs the PRD 1 contract (`docs/ui-contract.md`), and real-service integration needs PRD 1 Stage 4.

| Stage | Name | Tag | Rough time |
|---|---|---|---|
| U0 | Foundations and mock harness | [GATE] | 3 to 4 days |
| U1 | Component library | [v1] | 5 to 6 days |
| U2 | Search page | [v1] | 5 days |
| U3 | Popup | [v1] | 2 to 3 days |
| U4 | Options page | [v1] | 3 to 4 days |
| U5 | First-run, omnibox, toolbar icon | [v1] | 3 days |
| U6 | Polish, Night theme, accessibility and performance | [v1] | 4 to 5 days |
| U7 | Assets and handoff to PRD 3 | [v1] | 3 days |

---

### Stage U0: Foundations and mock harness [GATE]

**Tasks**

- **TU0.1** Create `tokens.css`, `base.css` from Appendix A. Light and Night themes. Dot-grid canvas.
- **TU0.2** Bundle fonts as WOFF2 subsets. Verify the three typefaces against Dormly's CSS, and confirm licences. Record in `docs/decisions/ADR-005.md` and `public/licenses/`.
- **TU0.3** Icon set: the icons in §3.8 as inline SVG components.
- **TU0.4** `ui-dev/` with a **tokens page** (colours, type scale, borders, shadows, motion) and the mock service client with fixtures.
- **TU0.5** Automated contrast check from the token file.

**Acceptance:** the tokens page renders in Light and Night and visibly matches the Dormly screenshots side by side; fonts load with the network blocked; contrast check passes; font budget met; mock client implements every service in PRD 1 §5.11.

**Human checkpoint:** put the tokens page next to your Dormly screenshots and confirm the match. Confirm or correct the font identification.

**Coding-agent prompt: Stage U0**

```text
You are executing Stage U0 (Foundations and mock harness) of prd/PRD-2-ui.md (UI.md). Read §0 to §3, §8, Appendix A and Stage U0. PRD 1 (prd/PRD-1-extension.md) §3 and Appendix A rules apply.

Implement TU0.1 to TU0.5. Requirements:
- Copy the tokens from Appendix A into src/ui/tokens.css exactly; do not invent new colours. Add a Night theme through [data-theme="night"] and prefers-color-scheme.
- Fonts: obtain WOFF2 for Archivo Black, Space Mono (400, 700) and Space Grotesk, subset to Latin, place them in public/fonts/, include licence texts in public/licenses/. Verify each licence from the source and record the sources in docs/decisions/ADR-005.md. No remote font loading anywhere. Prove it by running the tokens page with the network blocked.
- Icons: Lucide, inline SVG, only the ones listed in §3.8.
- ui-dev/: a Vite-based static dev page (dev dependency only, not part of the extension bundle). tokens.html shows every token. The MockServiceClient implements every service and event in PRD 1 §5.11 with fixtures (200 results with long titles, unbroken strings, all three types, latency settings, error injection, indexing progress, paused, storage warning).
- Contrast script: parse tokens.css, compute WCAG ratios for every text/background and border/background pair listed in §3.4, fail below 4.5 (text) or 3 (boundaries).
- Do not build any screen yet.

Follow PRD 1 Appendix A. Write docs/ui-stage-U0-plan.md first, implement, then docs/ui-stage-U0-report.md with screenshots of the tokens page in both themes, the contrast table and the font budget. Stop after the report.
```

---

### Stage U1: Component library [v1]

**Tasks:** build every component in §4 with all listed states, keyboard behaviour and accessible names: Button, SearchBar, Chip and filters, Badge, ResultCard (all three types and every locator tab), StatBand, Progress and meters, Card and Section, Form controls, Dialog (focus trap), Toast, EmptyState, Table, Banner, Skeleton. Show each in `ui-dev/gallery.html`, light and night.

**Acceptance**

- The gallery shows every state in §4, light and night.
- Keyboard-only walkthrough of every interactive component succeeds.
- Component tests cover focus trap and return, roving focus, destructive-dialog typed confirmation, toggle and radio semantics.
- No `innerHTML` in `src/ui/` (lint rule enforced).
- Result card never overflows with a 300-character unbroken title or passage.

**Human checkpoint:** open the gallery, compare against the wireframes in §4.5 and §5, tab through everything.

**Coding-agent prompt: Stage U1**

```text
You are executing Stage U1 (Component library) of prd/PRD-2-ui.md. Read §3, §4, §7.1 and §8, and the U0 report.

Build every component in §4 under src/ui/components/ with the tokens only (no hard-coded colours or sizes). Requirements:
- Preact function components, plain CSS in src/ui/components.css using BEM-style classes.
- ResultCard: implement the locator tab for every case in §4.5 (PASSAGE, PAGE n, mm:ss, VIDEO START, none); highlight query terms by wrapping text ranges in <mark> nodes created with the DOM API; never use innerHTML (add an ESLint rule that bans it in src/ui/). Titles clamp to 2 lines, passages to 5 lines; long unbroken strings wrap.
- Press interaction per §3.7: the element moves by the shadow offset while the shadow shrinks to 0; under prefers-reduced-motion, use an inverted fill instead of movement.
- Dialog: focus trap, Esc closes, focus returns to the trigger; destructive variant requires typing DELETE to enable the danger button.
- Focus ring: 3 px ink outline with 3 px offset plus a 3 px cyan ring; never removed.
- Every icon-only button has an accessible name; row actions in tables include the row subject.
- Add every component in every state to ui-dev/gallery.html with a light/night switch.
- Write Vitest component tests for focus handling, roving focus, dialog typed confirmation, toggle and radio semantics.

Follow PRD 1 Appendix A. Plan first (docs/ui-stage-U1-plan.md), implement, then docs/ui-stage-U1-report.md with gallery screenshots in both themes and a checklist mapped to §4. Stop after the report.
```

---

### Stage U2: Search page [v1]

**Tasks:** header and nav, capture-state pill, stat band from `getStats()`, hero search, filters, results list, banners, the full state catalogue from §5.7, keyboard map from §5.1, URL-hash query, inline Forget and Never-index-this-site flows, "Show 20 more", live region for the count. Against the mock first, then the real service after PRD 1 Stage 4.

**Acceptance**

- Every state in §5.7 reachable in the harness and screenshotted.
- Keyboard map in §5.1 works end to end.
- 20 results render within the performance budget; no layout shift.
- With the real service: a real search returns the correct locator tab per type, and Open lands where the tab says.
- Reload keeps the query through `#q=`.

**Human checkpoint:** use it for real for a few days with the real extension. List every moment you hesitated or couldn't tell what would happen.

**Coding-agent prompt: Stage U2**

```text
You are executing Stage U2 (Search page) of prd/PRD-2-ui.md. Read §4.5, §5.1, §5.7, §6, §7 and Appendix C, and docs/ui-contract.md from PRD 1 if it exists (otherwise use PRD 1 §5.11).

Build src/ui/screens/search/ using only the components from U1 and the typed services client. Requirements:
- Call only the services in the contract. If something is missing (for example more passages for one document), check docs/ui-change-requests.md; if its change request is not approved, hide the feature instead of working around it.
- Debounce live search by 250 ms; Enter searches immediately; cancel stale requests so older results never overwrite newer ones.
- Persist the query in the URL hash (#q=...). Restore on load.
- Implement every state in §5.7 with the copy from Appendix C. Unknown error codes fall back to the generic message and show the code.
- Roving focus across result cards; keyboard map exactly as in §5.1.
- The result count is a polite live region; indexing progress updates the banner and stat band without animation.
- Forget and Never-index-this-site confirm inline; Delete is never one click.
- Build against the MockServiceClient first, then switch to the real client behind a flag and verify with PRD 1 Stage 4 builds.

Follow PRD 1 Appendix A. Plan first, implement, then docs/ui-stage-U2-report.md with screenshots of every state (light and night) and the keyboard test log. Stop after the report.
```

---

### Stage U3: Popup [v1]

**Tasks:** 360 px popup per §5.2: state pill, pause toggle (global), pause for this site, stat band, quick search forwarding to the search page, Index open tabs with progress events, "This page" block if CR-2 is approved. Opens with no waiting on search.

**Acceptance:** first paint under 100 ms; the pill, toggle and toolbar badge always agree; indexing progress survives closing and reopening the popup; keyboard-only operation; works at 200% zoom.

**Human checkpoint:** pause, resume, pause a site, index open tabs, and confirm the toolbar badge matches every time.

**Coding-agent prompt: Stage U3**

```text
You are executing Stage U3 (Popup) of prd/PRD-2-ui.md. Read §5.2, §4, §7 and the U1 and U2 reports.

Build src/ui/screens/popup/ at 360 px wide using U1 components and the smaller popup tokens in §3.5 and §3.6.
- Do not wait on search or any slow call before first paint; render from cached stats then update.
- The state pill, the global toggle and the toolbar badge must be driven from the same getStats()/capture-paused-changed event so they cannot disagree. Add a test.
- Index open tabs: subscribe to progress events, show a segmented bar and 'Indexing N of M tabs'; the operation continues if the popup closes and the popup resumes the display when reopened.
- 'This page' block only if getTabStatus exists (CR-2); otherwise hide it with no layout gap.
- The quick search field only forwards the query to the search page (opens it with #q=...).

Follow PRD 1 Appendix A. Plan, implement, then docs/ui-stage-U3-report.md with screenshots (light and night, each state). Stop after the report.
```

---

### Stage U4: Options page [v1]

**Tasks:** sections per §5.3: Capture, Blocklist, Skipped items (if CR-4), Data (storage meter, cap, export, delete everything), Appearance, About. Save on change with toasts. Destructive dialog with typed confirmation. About text sourced only from the claims ledger.

**Acceptance**

- Every setting writes through `setSettings` and survives reload.
- Invalid input is rejected inline and never sent.
- Delete everything: typed confirmation required; afterwards the search page shows the empty state.
- Export downloads valid JSON and shows the item count.
- Blocklist add, remove and reset-to-defaults work with validation of patterns.

**Human checkpoint:** change every setting, restart the browser, confirm they stuck; run delete-all on a test profile.

**Coding-agent prompt: Stage U4**

```text
You are executing Stage U4 (Options page) of prd/PRD-2-ui.md. Read §4.7b, §4.9, §5.3, §6 and Appendix C, plus docs/claims-ledger.md.

Build src/ui/screens/options/ with the section layout in §5.3 (sticky section index at >= 1100 px).
- Settings save on change and show a toast. Validate before sending: numeric ranges (dwell 10 to 120 s, words 100 to 2000, scroll 0 to 50%), blocklist patterns (non-empty, no spaces, host or wildcard host).
- Danger zone: magenta strip, warning icon, the consequence in plain words; destructive dialog requires typing DELETE.
- Export uses exportAll() and triggers a download; show 'Exported N items'.
- About lists only claims present in docs/claims-ledger.md, rendered from that file's data at build time so the two cannot drift.
- Hide any setting for parked features (PDF viewer, captions).
- Theme choice writes through the settings 'ui' namespace if CR-5 is approved, otherwise to localStorage of the options page.

Follow PRD 1 Appendix A. Plan, implement, then docs/ui-stage-U4-report.md with screenshots and a settings round-trip test log. Stop after the report.
```

---

### Stage U5: First-run, omnibox, toolbar icon [v1]

**Tasks:** the first-run page per §5.4 (opened once after install, never again unless reset), omnibox suggestions per §5.5, toolbar icon states and badge per §5.6, an extension command to open the search page (default shortcut `Alt+Shift+L`, **verify it doesn't collide** in Firefox and Zen).

**Acceptance:** fresh profile opens first-run once; "Index my open tabs" works from it; skipping lands on the search page empty state; omnibox lists type-prefixed suggestions and Enter opens through `openResult`; icon and badge match the pause state within a second; shortcut opens the search page.

**Coding-agent prompt: Stage U5**

```text
You are executing Stage U5 (First-run, omnibox, toolbar icon) of prd/PRD-2-ui.md. Read §5.4 to §5.6, §6 and Appendix C.

- First-run page: build src/ui/screens/welcome/. Open it only on install (runtime.onInstalled reason 'install') and record onboardingDone. All reassurance lines come from docs/claims-ledger.md. State the model size only if Stage 0 measured it; never an estimate.
- Omnibox: keyword 'rs'. Verify Firefox's real limits on suggestion count and description length by experiment and record them in docs/findings.md. Suggestions are plain text: '[PDF p.14] Title: passage start', trimmed to about 110 characters at a word boundary. Enter on a suggestion calls openResult; Enter on the default opens the search page with #q=.
- Toolbar icon: states capturing and paused, with a magenta 'II' badge on paused. Drive from the same capture-paused-changed event as the popup. Provide 16, 32, 48, 96 and 128 px assets (placeholder drawings are fine until U7).
- Add a 'commands' entry to open the search page; check for shortcut collisions in Firefox and Zen.

Follow PRD 1 Appendix A. Plan, implement, then docs/ui-stage-U5-report.md with screenshots and the verified omnibox limits. Stop after the report.
```

---

### Stage U6: Polish, Night theme, accessibility, performance [v1]

**Tasks:** finish the Night theme with real screenshots (decide the shadow treatment in §3.2); run the full accessibility checklist (§7.1) on every screen; keyboard-only and 200% zoom passes; forced-colours check; responsive checks at the widths in §7.2; measure bundle sizes and first paint against §7.3; fix regressions; review every string against §6.

**Acceptance:** every item in §7 passes with evidence; no accessibility violations reported by an automated checker run in Firefox on each screen; budgets met or the gap documented with a plan; Night theme approved by Yash from screenshots.

**Coding-agent prompt: Stage U6**

```text
You are executing Stage U6 (Polish, Night theme, accessibility, performance) of prd/PRD-2-ui.md. Read §3.2, §3.4, §6, §7 and all earlier UI reports.

- Night theme: generate screenshots of every screen and state in Light and Night. Propose the final shadow treatment (uniform off-white vs the split in §3.2) with screenshots of both and recommend one; do not decide silently.
- Accessibility: run an automated checker (a dev dependency) against every screen in the harness and the real extension; fix all violations; run the manual keyboard-only, 200% zoom, forced-colours and prefers-reduced-motion passes; record results in docs/ui-a11y-report.md.
- Responsive: verify the widths in §7.2.
- Performance: measure JS+CSS gzip size per page, popup first paint, search first paint, 20-card render time and layout shift against §7.3. Report numbers; fix regressions.
- Copy: review every string against §6 and Appendix C; list deviations.

Never loosen a budget or criterion to pass; report the gap instead. Follow PRD 1 Appendix A. Write docs/ui-stage-U6-report.md. Stop after the report.
```

---

### Stage U7: Assets and handoff to PRD 3 [v1]

**Tasks:** final logo and toolbar icons as SVG, store screenshots, copy bank, tokens export, and `docs/design-handoff.md` for the website.

**Deliverables**

- Logo (mark plus wordmark in Archivo Black) in SVG: colour, black, white; icon sizes 16, 32, 48, 96, 128 px.
- Five store-ready screenshots at 1280 by 800 px: (1) search results with all three types and visible locator tabs, (2) popup with the stat band, (3) privacy controls in options, (4) first-run page, (5) Night theme. Captured with sample data, **never real browsing history**.
- `docs/design-handoff.md`: tokens (CSS file and JSON), font files and licences, logo usage rules and clear space, colour do and don't (the contrast rules in §3.4), the copy bank, and a list of components worth reusing on the website (stat band, cards, badges, buttons).

**Acceptance:** assets render correctly on light and dark backgrounds; screenshots contain only sample data; the handoff file is enough for PRD 3 with no access to the code.

**Coding-agent prompt: Stage U7**

```text
You are executing Stage U7 (Assets and handoff) of prd/PRD-2-ui.md. Read §3, §5.6, §11 and Appendix C.

Produce: logo SVGs (colour, black, white) and toolbar icon sets (16, 32, 48, 96, 128 px) following the mark concept in §5.6 and checking legibility at 16 px; five 1280x800 store screenshots using a sample-data fixture (no real browsing data); tokens exported as CSS and JSON; docs/design-handoff.md covering tokens, fonts and licences, logo rules, colour do and don't, the copy bank and reusable components.

Constraints: all assets are original or properly licensed; list licences. Do not add colours outside the token set. Follow PRD 1 Appendix A. Write docs/ui-stage-U7-report.md and stop.
```

---

## 11. Handoff to PRD 3 (website)

PRD 3 may reuse: the token file, the three typefaces (with licences), the stat band, cards with hard shadows, badges, buttons, the dot-grid canvas, the logo and icon set, and the screenshots. PRD 3 must **not** add claims that aren't in `docs/claims-ledger.md`, and must use the copy bank's wording for privacy statements.

---

## 12. Definition of done for the UI

- Stages U0 to U7 complete with reports and every acceptance criterion met.
- Every state in §5.7 has been designed, built and screenshotted in Light and Night.
- Accessibility pass logged in `docs/ui-a11y-report.md`, budgets in §7.3 met or documented.
- No remote fonts, scripts or images anywhere; verified with the network blocked.
- No `innerHTML` in `src/ui/`.
- Change requests resolved: each is approved and built, or its feature is cut.
- Handoff package delivered for PRD 3.

---

## Appendix A: `tokens.css` (copy into `src/ui/tokens.css`)

```css
/* Fonts: bundled WOFF2 Latin subsets (no remote loading). Verify licences in U0. */
@font-face { font-family: "Archivo Black"; src: url("../fonts/archivo-black-latin.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Space Mono"; src: url("../fonts/space-mono-400-latin.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Space Mono"; src: url("../fonts/space-mono-700-latin.woff2") format("woff2"); font-weight: 700; font-display: swap; }
@font-face { font-family: "Space Grotesk"; src: url("../fonts/space-grotesk-latin.woff2") format("woff2"); font-weight: 400 700; font-display: swap; }

:root {
  /* colour: sampled from the Dormly screenshots */
  --ink: #0B0B0B;
  --band: #0B0F12;
  --paper: #F2F2F1;
  --paper-tint: #F4F7F9;
  --canvas: #E2E7EF;
  --dot: #C9D0DB;            /* approximate */
  --cyan: #01E5F7;
  --cyan-tint: #B5F2F8;
  --yellow: #F6E902;
  --green: #03FB47;
  --magenta: #F605CC;
  --muted: #585F6D;
  --band-label: #CDD0D6;
  --on-accent: #0B0B0B;

  /* theme roles (Light) */
  --text: var(--ink);
  --border: var(--ink);
  --surface: var(--paper);
  --shadow-hero: var(--ink);
  --shadow-card-rest: var(--ink);
  --shadow-card-hover: var(--ink);

  /* type */
  --font-display: "Archivo Black", Impact, "Arial Black", system-ui, sans-serif;
  --font-mono: "Space Mono", ui-monospace, "Cascadia Mono", Menlo, monospace;
  --font-body: "Space Grotesk", system-ui, sans-serif;
  --fs-title: 44px; --fs-h2: 24px; --fs-h3: 18px; --fs-stat: 40px;
  --fs-body: 16px; --fs-label: 12px; --fs-data: 13px;

  /* space, borders, shadows */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px; --s8: 64px;
  --bw: 3px; --bw-lg: 4px; --radius: 0;
  --shadow-card: 10px 10px 0 var(--shadow-card-rest);
  --shadow-card-up: 12px 12px 0 var(--shadow-card-hover);
  --shadow-btn: 5px 5px 0 var(--ink);
  --shadow-popup: 6px 6px 0 var(--ink);

  /* motion */
  --press: 80ms ease-out; --lift: 100ms ease-out; --reveal: 140ms ease-out;
  color-scheme: light;
}

/* Night theme (designed). Final shadow treatment decided in U6. */
:root[data-theme="night"] {
  --text: #F2F2F1; --border: #F2F2F1;
  --canvas: #0B0F12; --dot: #1B232B;
  --surface: #141A20; --paper: #141A20; --paper-tint: #161D24;
  --muted: #A7B0BC;
  --shadow-hero: #F2F2F1; --shadow-card-rest: #3A4654; --shadow-card-hover: var(--cyan);
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not([data-theme="night"]) {
    --text: #F2F2F1; --border: #F2F2F1;
    --canvas: #0B0F12; --dot: #1B232B;
    --surface: #141A20; --paper: #141A20; --paper-tint: #161D24;
    --muted: #A7B0BC;
    --shadow-hero: #F2F2F1; --shadow-card-rest: #3A4654; --shadow-card-hover: var(--cyan);
    color-scheme: dark;
  }
}

/* base */
html { background: var(--canvas); color: var(--text); }
body {
  margin: 0; font: 400 var(--fs-body)/1.55 var(--font-body);
  background-color: var(--canvas);
  background-image: radial-gradient(var(--dot) 1.5px, transparent 1.6px);
  background-size: 40px 40px;
}
:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; box-shadow: 0 0 0 6px var(--cyan); }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
```

## Appendix B: Component CSS starters

```css
.btn {
  font: 700 14px/1 var(--font-mono); text-transform: none; min-height: 44px; padding: 0 var(--s4);
  border: var(--bw) solid var(--border); border-radius: 0; cursor: pointer;
  background: var(--paper); color: var(--text); box-shadow: var(--shadow-btn);
  transition: transform var(--press), box-shadow var(--press), background var(--press);
}
.btn:hover { background: var(--cyan-tint); color: var(--ink); }
.btn:active { transform: translate(5px, 5px); box-shadow: 0 0 0 var(--ink); }
.btn--primary { background: var(--ink); color: var(--paper); box-shadow: 5px 5px 0 var(--cyan); }
.btn--primary:hover { background: var(--ink); color: var(--paper); }
.btn--danger { background: var(--magenta); color: var(--on-accent); }
.btn[aria-disabled="true"] { opacity: .5; box-shadow: none; cursor: not-allowed; }

.card {
  position: relative; background: linear-gradient(135deg, var(--paper), var(--paper-tint));
  border: var(--bw-lg) solid var(--border); box-shadow: var(--shadow-card);
  padding: var(--s5);
}
.card--result:hover { transform: translate(-2px, -2px); box-shadow: var(--shadow-card-up); }
.card--result { transition: transform var(--lift), box-shadow var(--lift); }

.locator {
  position: absolute; top: calc(-1 * var(--bw-lg)); right: var(--s5); transform: translateY(-100%);
  background: var(--ink); color: var(--paper); font: 700 var(--fs-label)/1 var(--font-mono);
  letter-spacing: .08em; text-transform: uppercase; padding: var(--s2) var(--s3);
  border: var(--bw) solid var(--border); border-bottom: 0;
}

.badge {
  display: inline-flex; gap: var(--s1); align-items: center; padding: var(--s1) var(--s2);
  border: var(--bw) solid var(--ink); color: var(--on-accent);
  font: 700 var(--fs-label)/1 var(--font-mono); letter-spacing: .08em; text-transform: uppercase;
}
.badge--web { background: var(--cyan); } .badge--pdf { background: var(--yellow); }
.badge--video { background: var(--magenta); } .badge--ok { background: var(--green); }

.input {
  min-height: 44px; padding: 0 var(--s3); width: 100%; box-sizing: border-box;
  border: var(--bw) solid var(--border); background: var(--paper); color: var(--text);
  font: 400 var(--fs-body)/1 var(--font-body); border-radius: 0;
}
.label { font: 700 var(--fs-label)/1 var(--font-mono); letter-spacing: .08em; text-transform: uppercase; }
.label--required::after { content: ""; display: inline-block; width: 8px; height: 8px; margin-left: 8px; background: var(--magenta); }

.statband { background: var(--band); display: grid; grid-auto-flow: column; border: var(--bw-lg) solid var(--ink); }
.stat { padding: var(--s4) var(--s5); border-left: var(--bw) solid #1c2228; }
.stat:first-child { border-left: 0; }
.stat__n { font: 400 var(--fs-stat)/1 var(--font-display); font-variant-numeric: tabular-nums; }
.stat__l { margin-top: var(--s2); color: var(--band-label); font: 700 11px/1 var(--font-mono); letter-spacing: .08em; text-transform: uppercase; }
.stat--web .stat__n { color: var(--cyan); } .stat--pdf .stat__n { color: var(--yellow); }
.stat--video .stat__n { color: var(--magenta); } .stat--ok .stat__n { color: var(--green); }

.empty { border: var(--bw) dashed var(--border); padding: var(--s6); text-align: center; color: var(--muted); font: 400 var(--fs-data)/1.6 var(--font-mono); }
mark { background: var(--cyan-tint); color: var(--ink); text-decoration: underline; text-decoration-thickness: 2px; }
```

## Appendix C: Copy bank

Sentence case, plain, no apologies. Replace `{{PRODUCT_NAME}}` after naming. Strings live in `src/ui/copy/strings.ts`.

| Where | String |
|---|---|
| Search placeholder | Describe what you remember |
| Empty query hint | Try describing the topic, not the title. |
| Result count | `N results` / `1 result` |
| Searching | Searching |
| No results title | Nothing matches yet |
| No results body | Try fewer words or the main idea. Pages are saved after you spend about 25 seconds on them. |
| No results action | Clear filters |
| Empty index title | Nothing saved yet |
| Empty index body | Read as usual, or start with the tabs you have open. |
| Empty index action | Index my open tabs |
| Indexing banner | Still indexing. Results may be incomplete. `62%` |
| Paused banner | Capture is paused. Nothing you read is being saved. |
| Paused action | Resume capture |
| Storage banner | Storage is 80% full. Older items can be removed to make room. |
| Storage action | Manage storage |
| Service error title | Search didn't finish |
| Service error body | Something failed inside the extension. Try again. If it keeps happening, report the code below. |
| Service error action | Try again |
| Forget confirm | Forget this page? |
| Forget actions | Forget / Cancel |
| Forget toast | Forgot this page |
| Never-index confirm | Stop saving anything from `example.com`? |
| Never-index toast | Blocked `example.com` |
| Delete-all title | Delete everything? |
| Delete-all body | This removes every saved page, PDF and video from this device. It cannot be undone. Type DELETE to continue. |
| Delete-all actions | Delete everything / Cancel |
| Export toast | Exported `N` items |
| Skipped reason: no text | No text layer. This PDF is a scan, so there is nothing to search yet. |
| Skipped reason: local file | Local file. The extension can't read files from your computer. |
| Skipped reason: download failed | The site refused the download. |
| Popup this page: counting | Counting `18` s of `25` s |
| Popup this page: saved | Saved |
| Popup this page: blocked | Not saved: this site is blocked |
| Popup this page: too short | Not saved: too short |
| Popup this page: private | Not saved: private window |
| Locator tab | PASSAGE / PAGE `14` / `12:31` / VIDEO START |
| First-run title | Find what you read. |
| First-run step 1 | Read as usual. Pages, PDFs and videos you spend real time on are saved on this device. |
| First-run step 2 | Start with what is open now. |
| First-run step 3 | Search by what you remember. |
| Trust lines | Taken verbatim from `docs/claims-ledger.md`. Starting set: everything stays on this device; no account; no tracking. |

## Appendix D: Open items for Yash

- [ ] Confirm the typefaces against Dormly's CSS (`font-family`), or send the CSS file.
- [ ] Final product name (every visible string uses `{{PRODUCT_NAME}}` until then). The name Mnemos looked crowded; names need a check before any logo work in U7.
- [ ] Approve or reject the change requests CR-1 to CR-7 in §9 (each has a default).
- [ ] Decide whether the Recent view (§5.8) belongs in v1 or v1.1.
- [ ] Approve the Night theme direction after U6 screenshots.
- [ ] Logo direction: the mark concept in §5.6, or your own sketch.

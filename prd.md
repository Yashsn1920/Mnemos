# PRD 1 of 3 — Extension Development

| | |
|---|---|
| **Codename** | `lookback` (placeholder only; the real product name is decided during PRD 2 and PRD 3) |
| **Owner** | Yash |
| **Version** | 0.1, 2026-11-28 |
| **Scope of this PRD** | How the extension works and is coded: capture, storage, search, sources, privacy controls, tests, packaging |
| **Not in this PRD** | Visual and UX design of the extension (PRD 2). The promotional and download website (PRD 3) |

---

## 0. How to use this document

**The three PRDs**

| PRD | Covers | Consumes from PRD 1 |
|---|---|---|
| **PRD 1 (this file)** | Extension logic, data, search, sources, privacy, tests, packaging | n/a |
| PRD 2 | Extension UI and UX design | `docs/ui-contract.md` (produced in Stage 4) |
| PRD 3 | Website for promotion and downloads | `docs/claims-ledger.md` and `docs/release/` (Stages 4 and 8) |

**Document map:** §1 product, §2 boundaries, §3 principles, §4 verified findings, §5 technical specification, §6 delivery stages (Stage 0 to 9, each with tasks, acceptance criteria and an agent prompt), §7 parked tracks (not rejected), §8 cross-PRD interfaces, §9 risks, §10 definition of done, Appendices A to C.

**Tags used throughout**

- **[v1]** build for the first release.
- **[GATE]** must pass before moving on.
- **[PARKED]** postponed on purpose, not rejected. See §7.

**Working method with the coding agent**

1. The agent must have this file in the repo at `prd/PRD-1-extension.md`.
2. Save Appendix A as `AGENTS.md` at the repo root (also as `CLAUDE.md` if your agent reads that name).
3. For each stage, paste that stage's agent prompt from §6.
4. The agent finishes by writing `docs/stage-N-report.md`. It does not start the next stage.
5. Yash runs the stage's human checkpoint, then tags the commit `stage-N-done`.
6. If acceptance criteria fail, fix them or record a decision in `docs/decisions/`. Never skip silently.

---

## 1. Product summary

**One line:** A free, open-source, fully local browser extension that quietly remembers the pages, PDFs and videos you actually read or watch, and lets you find them later by describing them in your own words. Results point to the exact passage, PDF page or video chapter.

**Problem:** Browser history stores that you visited a page, not what was on it. "That article about why long context is slow" fails unless the title matches. People also lose things they read but never bookmarked, and saving manually is a habit most people don't keep.

**Target user:** People who read a lot in the browser: students, developers, researchers. First audience is Yash's own Reddit and Twitter followers.

**Face value: what goes in, what comes out**

| | Detail |
|---|---|
| **Passive input** | Web pages the user reads (dwell-gated). Online PDFs (https) the user reads. YouTube videos the user watches for about a minute or more (title, channel, description, chapters) |
| **Active input** | A plain-language query typed into the search page or the address-bar keyword |
| **Output** | A ranked list. Each result has a type badge, title, the matching passage, domain, date read, and a deep link: web page scrolled to the passage, PDF opened at the page, YouTube opened at the chapter or the video start |
| **Never produced** | Generated answers, summaries or chat. Everything shown is the user's own captured content |

**Non-goals for v1**

- No generative features, no accounts, no cloud, no sync, no telemetry, no mobile.
- No local (`file://`) PDFs, no OCR, no YouTube caption transcripts. These are **parked, not rejected** (§7).
- English-first retrieval. Multilingual and Hinglish handling is a later track.
- No Chrome Web Store release at launch (costs money; see Stage 9).

**Positioning and honesty notes**

- Closest known product: iLinkVault. Per its own marketing page (self-reported, unverified) it is manual-save, cloud-based and caps the free tier at 100 links. Our edge is passive capture, fully local, free and open source.
- Not yet verified: Chrome's native history search, Memex and its reviews, and whether iLinkVault searches page content or only titles and notes. These are checked in Stage 0 (task T0.6).

---

## 2. Boundaries between the three PRDs

| Concern | PRD 1 (this) | PRD 2 (UI design) | PRD 3 (website) |
|---|---|---|---|
| Capture, gating, storage, search, jobs | Owns | n/a | n/a |
| Service API, messages, data shapes | Owns and documents | Consumes | n/a |
| Screens, layout, visual style, copy | Provides unstyled functional shells with test ids | Owns | n/a |
| Empty, loading, error and progress states | Lists every state and error code in `docs/ui-contract.md` | Designs each one | n/a |
| Privacy and trust claims | Owns the truth and the evidence (`docs/claims-ledger.md`) | Surfaces them in product | Publishes them accurately |
| Packaging, store assets | Produces the build and `docs/release/` facts | Supplies icons and screenshots | Hosts downloads and the listing story |

**Rule:** UI work in this PRD is limited to unstyled shells in Stage 4. They exist to exercise the services. PRD 2 replaces the visuals but must not need changes to the services.

---

## 3. Principles and hard constraints

1. **Retrieval only.** No text generation, summaries or chat.
2. **Local only.** No requests to servers we operate. No telemetry or analytics. No remote code. No remote models at runtime: the embedding model ships inside the extension.
3. **No external AI APIs.**
4. **Zero capital.** Nothing in v1 may require a paid service, certificate or fee.
5. **Firefox first** (Firefox, Zen, LibreWolf, Floorp). Browser-specific code lives behind small adapters so a Chromium build is possible later.
6. **Resumable background work.** Anything slow or interruptible is a job stored in IndexedDB and survives browser restarts.
7. **Private by default.** Dwell gating, a default blocklist, a pause switch, per-item delete and delete-all.
8. **Degrade gracefully.** If a source breaks (for example YouTube changes its page data), the extension loses that feature only, never the whole product.
9. **Open source.** MIT licence unless Yash decides otherwise.
10. **Supply-chain hygiene.** Few dependencies, exact versions, each version published at least 14 days before use, lockfile committed, no dependency that fetches code at runtime.
11. **Measure, don't guess.** Performance and quality claims need numbers from tests in this repo.

---

## 4. Verified findings from experiments so far

All experiments ran in Zen (Firefox-based) on Linux with temporary extensions using a Manifest V2 style manifest. Treat these as facts. Do not re-test them; extend them.

| # | Experiment | Result | Implication |
|---|---|---|---|
| F1 | Content script on normal https sites (claude.ai, github.com, youtube.com) | Injected | Normal page capture is viable |
| F2 | Content script on Firefox's built-in PDF viewer (https PDF from arxiv, and a local PDF) | **Not injected** | Cannot read page number or dwell inside the built-in viewer |
| F3 | Content script on a local `file://` HTML test page, with `file:///*` in the match patterns | **Not injected** (cause not identified) | `file://` pages are not reachable by content scripts in this setup |
| F4 | Background page `fetch("file:///…/Experiment-8.pdf")` | **Blocked**: Security Error, "Content at moz-extension://… may not load or link to file://…" | The extension cannot read local files itself. Local PDFs need user-initiated input (§7, F1) |
| F5 | Built-in PDF viewer address bar while scrolling a local PDF | URL did not change (no `#page=N`) | Cannot track the current page from tab URL events |
| F6 | YouTube caption track list in page HTML, then fetch of the track URL with `&fmt=json3` | Track list present (`en (auto)`). Fetch returned **200 with an empty body** | Direct caption fetch is unusable |
| F7 | YouTube `youtubei/v1/get_transcript` using params from the page, escapes decoded | **400 FAILED_PRECONDITION** | Direct transcript API unusable. Assumed cause is missing proof tokens, unconfirmed |
| F8 | YouTube watch-page HTML (fetched again from a content script) | Contains `videoDetails.title`, `shortDescription`, and chapter data as `chapterRenderer` entries with `timeRangeStartMillis`. On the one video tested: 9 chapters. The description itself had **no** timestamp lines | Video-level capture plus chapters is viable. **Only one video tested** so far |

**Not yet tested (the Stage 0 gate exists for these)**

- Retrieval quality of hybrid search over real browsing data.
- Embedding speed, memory and page jank inside a Firefox extension.
- Background fetch and pdf.js parsing of online PDFs.
- YouTube extraction across varied videos (no chapters, creator-typed timestamps, non-English titles, live streams).
- Manifest V2 versus V3 behaviour on Firefox and AMO (host-permission prompts, background persistence).
- Text-fragment (`#:~:text=`) support and behaviour in the target browsers.

**Unverified market assumptions:** Chrome's native AI history search, Memex's reviews, whether iLinkVault indexes full page content.

---

## 5. Technical specification

Items marked **(verify)** must be confirmed by the agent with docs or a tiny experiment, then recorded in `docs/findings.md`.

### 5.1 Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | WXT + TypeScript (strict) | Cross-browser builds from one codebase **(verify)** current WXT defaults for Firefox manifest version |
| Manifest version | **Decided in Stage 0 (ADR-001).** Default: MV2 for the Firefox build | All experiments ran on MV2. Firefox keeps MV2 support, persistent background pages are easier for embeddings. Revisit if AMO or host-permission behaviour says otherwise |
| Page text extraction | `@mozilla/readability` on a cloned document | Run only after gating passes |
| Embeddings | `@huggingface/transformers` (transformers.js) with ONNX Runtime Web (WASM) | Model and WASM files bundled in the package. `allowRemoteModels = false` |
| Model | `bge-small-en-v1.5`, quantized (q8), 384 dimensions | Fallback: `all-MiniLM-L6-v2`. Pooling must be **CLS** with normalization for bge **(verify against Python output in T0.2)** |
| Keyword search | MiniSearch (BM25-style) | Persist serialized index, rebuild from chunks if missing or corrupt |
| Vector search | Brute-force cosine over int8 vectors in one typed array | No vector database needed up to about 50k chunks |
| Fusion | Reciprocal Rank Fusion, k = 60 | |
| Storage | IndexedDB via Dexie | `unlimitedStorage` permission |
| PDF parsing | `pdfjs-dist`, worker bundled | Parsing as a library, not the viewer |
| Validation | zod | Every runtime message |
| Tests | Vitest, `web-ext lint` | Plus the retrieval eval harness (§5.14) |
| CI | GitHub Actions | lint, typecheck, test, build, `web-ext lint` |

**Dependency rules:** see §3 item 10 and Appendix A rule 4.

### 5.2 Components

```
 ┌──────────────── web pages ────────────────┐
 │ content-web.ts      content-youtube.ts    │  capture + gating signals only
 └──────────┬───────────────────┬────────────┘
            │ typed messages (zod)
 ┌──────────▼───────────────────▼────────────┐
 │ background (orchestrator)                 │
 │  ingest · dedupe · settings · privacy     │
 │  job queue (IndexedDB, resumable)         │
 └───┬──────────────┬──────────────┬─────────┘
     │              │              │
 ┌───▼────┐   ┌─────▼──────┐  ┌────▼──────────┐
 │ embed  │   │ pdf worker │  │ search service │
 │ worker │   │ (pdf.js)   │  │ BM25+vectors   │
 └────────┘   └────────────┘  └────┬──────────┘
                                   │ service API (§5.11)
                ┌──────────────────▼───────────────┐
                │ UI shells: search page, popup,    │
                │ options, omnibox (unstyled, S4)   │
                └──────────────────────────────────┘
```

### 5.3 Data model

```ts
type DocType = 'web' | 'pdf' | 'youtube';
type DocStatus = 'pending' | 'indexed' | 'no-text' | 'unsupported-local' | 'failed';

interface Doc {
  id: string;                 // hash of canonicalUrl
  type: DocType;
  url: string;
  canonicalUrl: string;       // normalized, tracking params stripped
  title: string;
  domain: string;
  firstSeen: number;          // epoch ms
  lastSeen: number;
  readSeconds: number;        // accumulated dwell or watch time
  contentHash: string;
  chunkCount: number;
  status: DocStatus;
  failReason?: string;
  source?: 'passive' | 'open-tabs';
  meta?: Record<string, unknown>; // youtube: videoId, channel, chapters, extractionStrategy; pdf: pageCount
}

type Locator =
  | { kind: 'text-fragment'; start: string; end?: string }
  | { kind: 'pdf-page'; page: number }
  | { kind: 'yt-time'; seconds: number }
  | { kind: 'none' };

interface Chunk {
  id: string;
  docId: string;
  ordinal: number;
  text: string;               // display text (no title prefix)
  embedText: string;          // title-prefixed text that was embedded
  locator: Locator;
  vec?: Int8Array;            // 384 values, round(x*127), L2-normalized before quantizing
}

interface Job {
  id: string;
  type: 'embed-chunks' | 'fetch-pdf' | 'index-open-tab';
  payload: unknown;
  status: 'queued' | 'running' | 'done' | 'failed';
  attempts: number;
  createdAt: number;
  updatedAt: number;
  lastError?: string;
}
```

Other tables: `settings` (single versioned record), `blocklist`, `kv` (stats, schema info). All schema changes ship with a Dexie migration and a migration test.

### 5.4 Web capture and gating

**Defaults (all in `settings.capture`, all configurable):**

| Parameter | Default |
|---|---|
| Minimum dwell | 25 s of *active* time |
| Active time counts only when | tab visible, window focused, and user input (scroll, mouse, key) within the last 30 s |
| Minimum scroll | 15% of page, or page shorter than 1.5 viewports |
| Minimum words | 250 (after Readability) |
| Maximum words indexed | 20,000 (truncate, mark in meta) |
| Re-index if content changed by | 25% or more |

**Never capture:** private windows (also never when `browser.extension.inIncognitoContext`); schemes other than http and https; pages with a visible password input; URLs on the blocklist; URL paths matching `/login`, `/signin`, `/checkout`, `/payment`; pages that fail the word minimum.

**Default blocklist** lives in `src/data/default-blocklist.ts`: webmail, account and sign-in hosts, payment providers, search-engine result pages. It is a starting list. Reddit, forums and docs sites are **not** blocked, since those are core use cases.

**Single-page apps:** the content script resets its dwell state when the background reports a history-state update (`webNavigation.onHistoryStateUpdated` **(verify)**).

**Extraction:** run Readability on a cloned document inside `requestIdleCallback`. Target median under 150 ms on a typical article. Message payload capped at 200 KB of text.

**Canonical URL:** use `<link rel="canonical">` when same-site, strip `utm_*`, `fbclid`, `gclid` and similar parameters, lowercase the host, drop the fragment.

### 5.5 Chunking and locators (web)

- Split extracted text into paragraphs, then merge into windows of about 180 words (accept 120 to 220) with about 30 words of overlap.
- `embedText` = `"<title>. " + body`. Display text is the body only.
- Locator: `text-fragment` with `start` = first 6 words of the chunk body and `end` = last 6 words. Plain text only, percent-encoded when building the URL.
- If a fragment fails to match in testing, fall back to start-only. Final fallback is `none` plus in-page highlighting by the content script (§5.11 `openResult`). **(verify)** text-fragment support in the target Firefox versions, and CSS Custom Highlight API availability.

### 5.6 Embeddings

- Runs in a dedicated Web Worker. Location decided in ADR-002.
- Pooling `cls`, `normalize: true`, `max_length` 256, batch size 8.
- Query text gets the bge instruction prefix: `"Represent this sentence for searching relevant passages: "`. Documents get no prefix.
- Quantize to int8 as `round(x * 127)`. Score = integer dot product / 127².
- **Scheduling:** process batches only when the user is idle (`browser.idle` state `idle`, or no input for 30 s) or at a low duty cycle while active. Yield between batches. Back off if batch time exceeds twice the calibrated baseline.
- **Fidelity requirement:** cosine similarity between worker output and Python sentence-transformers output on 20 test texts must be at least 0.97.

### 5.7 Search

1. Embed the query.
2. Dense: top 50 by int8 dot product.
3. Lexical: top 50 from MiniSearch (fields `title`, `text`; title boost 2; prefix on; fuzzy 0.1).
4. Fuse with RRF (k = 60).
5. Filters (type, date range, domain) applied with a 3x oversample before the final cut.
6. Group by document and return the best passage per document by default, with the option to expand more passages from one document.
7. A chunk with no vector yet is still found lexically.

### 5.8 Online PDFs (v1)

- **Detection:** `webRequest.onHeadersReceived` reading `Content-Type: application/pdf` **(verify)**, with `.pdf` URL as a fallback.
- **Trigger:** the tab has been the active tab for at least 30 s. Because the built-in viewer is opaque (F2, F5), this is tab time, not page time.
- **Fetch:** background `fetch` with `credentials: 'include'`, 50 MB cap (abort when exceeded), 60 s timeout, no retry on 401, 403 or 404.
- **Parse:** pdf.js per page in a worker. Normalize whitespace and de-hyphenate line breaks. Drop repeated headers and footers (lines repeated on more than 40% of pages).
- **Chunks:** one per page, split when a page exceeds 300 words. Locator `pdf-page`.
- **No text layer** (fewer than 20 characters per page on average): status `no-text`. Record it, do not OCR (§7, F1).
- **Local files** (`file://`): record the doc as `unsupported-local` with no content. This lets the parked track find them later.
- **Result click:** open `url#page=N`. **(verify)** whether the built-in viewer honours `&search=` for highlighting.

### 5.9 YouTube (v1: video level plus chapters)

- **Trigger:** `/watch` pages. Accumulate playback time only while the video is playing and the tab is visible. Threshold 60 s. Reset per `videoId`. SPA navigation via the `yt-navigate-finish` event **(verify)**.
- **Extraction strategy chain** (record which one worked in `meta.extractionStrategy`):
  1. In-page player data, accepted only if its `videoId` matches the current URL.
  2. Re-fetch of the watch page HTML with the validated patterns in Appendix B.
  3. DOM fallback: title from the page, description from the expanded description text.
- **Chapters:** from `chapterRenderer` entries (title as `simpleText` or joined `runs`, start from `timeRangeStartMillis`). Fallback: timestamp lines in the description.
- **Description cleaning:** remove URLs, hashtags, and promo lines (patterns such as `use code`, `% off`, `discount`, `sponsor`, `affiliate`, `patreon`, `follow me`, `subscribe`). Keep up to 1,500 characters of what remains.
- **Chunks:** one document chunk (`title. channel. cleaned description`) and one chunk per chapter (`title. chapter title`) with locator `yt-time`. Chapters named like sponsor, ad, intro or outro are stored in `meta` but not embedded.
- **Result click:** `https://www.youtube.com/watch?v=<id>&t=<seconds>`. Without chapters, link to the video start.
- **Graceful failure:** if all strategies fail, store nothing for that video and log the reason. Never crash the content script.
- **Unsupported in v1:** Shorts, live streams (record title only if the data is present), captions and transcripts (§7, F2).

### 5.10 Privacy and data controls

- Global pause, per-site pause, blocklist editing, delete one document, delete by domain, delete everything, export (JSON).
- **Delete everything** clears IndexedDB, the serialized search index and any caches. A test must confirm nothing remains.
- Nothing syncs. Nothing leaves the device. No telemetry.
- Favicons are not fetched at search time. If PRD 2 wants them, the content script caches a data URI at capture time, from the site the user was already on.

### 5.11 Service API (the contract PRD 2 builds on)

Implemented as typed request and response messages with zod schemas. Stage 4 documents each in `docs/ui-contract.md`.

| Service | Purpose |
|---|---|
| `search(query, filters, limit)` returns `SearchResult[]` | Hybrid search (`SearchResult`: docId, chunkId, type, title, url, deepLink, passage, domain, readAt, score) |
| `openResult(result)` | Open the deep link per type. Web: text fragment, with in-page highlight fallback |
| `getStats()` | Counts by type, indexing progress (embedded chunks of total), storage size, paused state |
| `getSettings()` / `setSettings(patch)` | Capture parameters and toggles |
| `pause()` / `resume()` / `pauseSite(host)` | Capture control |
| `getBlocklist()` / `setBlocklist(list)` | Blocklist editing |
| `deleteDoc(id)` / `deleteDomain(host)` / `deleteAll()` | Removal |
| `exportAll()` | JSON export |
| `indexOpenTabs()` plus progress events | Cold-start helper |

Events pushed to UI: `indexing-progress`, `capture-paused-changed`, `doc-added`, `storage-warning`.

### 5.12 Performance and storage budgets

| Item | Budget |
|---|---|
| Page extraction | Median under 150 ms, runs in idle time |
| Embedding throughput | Target at least 3 chunks/s for a 180-word chunk (calibrate in T0.2). Below 1 chunk/s is a fail |
| Worker memory | Under 400 MB |
| Search latency | p95 under 300 ms at 50k chunks |
| Storage | Soft cap 500 MB (configurable). Warn at 80%. Evict oldest `lastSeen` only with user consent |
| Startup | Lazy-load the vector matrix. No work on the critical path of browser startup |

### 5.13 Security requirements

- Treat page content as hostile. Render passages with `textContent`, never `innerHTML`.
- Validate every message with zod and check the sender. Privileged services answer extension pages only.
- Content scripts expose nothing to the page's own JavaScript.
- Open only `http` and `https` URLs from results.
- Strict extension CSP, no `eval`. Allow only what WASM needs (`'wasm-unsafe-eval'` if required) **(verify)**.
- Cap sizes everywhere: message size, DOM size, PDF size, text length.

### 5.14 Testing strategy

- **Unit tests (Vitest):** gating state machine, canonical URL, chunker, locators, quantization, fusion, job queue (including resume), migrations, YouTube extractor against fixtures, PDF extraction against generated and real PDFs.
- **Fixtures:** saved HTML for six page types (blog, docs, news with ads, SPA shell, forum thread, short page). For YouTube store only the relevant JSON snippets, not full pages.
- **Retrieval eval harness:** `eval/` holds a corpus, `queries.json` and `npm run eval`. It reports hit@5 and MRR for hybrid, dense-only and BM25-only. Acceptance bar: hybrid hits at least 10 of 15 queries and is at least as good as either alone.
- **Manual QA checklist** per stage, written in the stage report.
- **Lint:** `web-ext lint` must be clean before any release.
- **Network audit:** a documented procedure with evidence in `docs/audits/network-audit.md` (Stage 7).

### 5.15 Repository layout

```
lookback/
  AGENTS.md                      # Appendix A
  prd/PRD-1-extension.md         # this file
  docs/
    decisions/                   # ADR-001, ADR-002, ...
    findings.md                  # verified facts, appended over time
    ui-contract.md               # Stage 4
    claims-ledger.md             # Stage 4, finalized Stage 7
    permissions.md               # Stage 1
    audits/
    release/
    stage-N-plan.md, stage-N-report.md
  spikes/                        # Stage 0, throwaway
  src/
    entrypoints/                 # background, content scripts, pages (WXT)
    core/                        # settings, db, jobs, messaging, logger, flags
    capture/                     # gating, extractor, chunker, locators, blocklist
    embed/                       # worker, quantize
    search/                      # bm25, vectors, fusion, service
    sources/                     # pdf, youtube
    privacy/
    data/                        # default blocklist
  eval/
  tests/fixtures/
  public/models/                 # bundled model (not committed; fetched by script)
```

---

## 6. Delivery plan

Stages are sequential. Each has: goal, tasks, deliverables, acceptance criteria, human checkpoint, and an agent prompt. Time estimates assume part-time work and are rough.

| Stage | Name | Tag | Rough time |
|---|---|---|---|
| 0 | Validation gate | [GATE] | 3 to 5 days |
| 1 | Scaffold and foundations | [v1] | 3 to 4 days |
| 2 | Web capture and lexical search | [v1] | 1 week |
| 3 | Embeddings and hybrid search | [v1] | 1 week |
| 4 | Controls, functional UI shells, cold start | [v1] | 4 to 5 days |
| 5 | Online PDFs | [v1] | 4 to 5 days |
| 6 | YouTube (video level plus chapters) | [v1] | 4 to 5 days |
| 7 | Hardening and audits | [v1] | 1 week plus dogfooding |
| 8 | Packaging and Firefox release | [v1] | 3 to 4 days plus review wait |
| 9 | Chromium build | after launch | later |

---

### Stage 0: Validation gate [GATE]

**Goal:** Turn the open unknowns in §4 into numbers before building the product. Throwaway code lives in `spikes/`.

**Tasks**

- **T0.1 Retrieval quality.** Reproduce the Python harness. Chunk 180 words with 40 overlap and a title prefix, `bge-small-en-v1.5` with the query prefix, BM25 over lowercased `\w+` tokens, RRF with k = 60 over the top 50 of each, page-level dedupe, hit@5 for hybrid, dense-only and BM25-only. Add MRR and flags for chunk size and RRF k.
  *Pass:* hybrid at least 10 of 15 queries and at least as good as either alone, over 30 or more real pages.
  *If it fails:* at most two tuning rounds (chunk size 120/180/250, overlap, RRF k, prefix on or off). Still under 10 means stop and apply §9 kill criteria.
- **T0.2 Embeddings inside a Firefox extension.** Minimal WXT extension, model loaded from the package with remote loading disabled, running in a worker.
  *Pass:* (a) cosine at least 0.97 versus Python on 20 texts; (b) throughput measured and recorded (target at least 3 chunks/s, fail below 1); (c) no visible page jank when embedding runs while scrolling a heavy page; (d) CSP and WASM requirements identified; (e) works with the network blocked.
- **T0.3 Online PDF fetch and parse.** Background `fetch` plus pdf.js on 5 PDFs: an arxiv paper, a 100+ page document, a URL that returns 403 or redirects to a login, a scanned PDF, and a very large file.
  *Pass:* per-page text for every text PDF, graceful handling of every failure mode, time per page recorded, scanned PDF flagged `no-text`.
- **T0.4 YouTube extraction breadth.** Run the strategy chain (§5.9) on 8 videos: with creator chapters, with auto chapters, with none, timestamps only in the description, a Hindi or Hinglish title, a long lecture, a live stream or premiere, a Short (expected to fail).
  *Pass:* title and description on at least 7 of the 8 non-Short videos, chapters wherever the page shows them, and the strategy used is logged.
- **T0.5 Platform decisions.** Write ADRs: ADR-001 manifest version for Firefox (host-permission prompts, background persistence, `webRequest` content-type detection, AMO acceptance). ADR-002 where the embedding worker lives. ADR-003 model choice from T0.1 and T0.2 numbers. ADR-004 YouTube strategy order from T0.4. Also verify text-fragment support in Firefox and Zen.
- **T0.6 Market re-check (human).** Yash installs iLinkVault's extension and tests 5 to 10 vague queries (does it search content or only titles and notes?). Read Memex's negative reviews. Check what Chrome ships natively for history search. Write `docs/market-notes.md`.

**Deliverables:** `spikes/*` code, `docs/stage-0-report.md` with a pass/fail table and numbers, ADR-001 to ADR-004, `docs/findings.md` updated, `docs/market-notes.md`.

**Human checkpoint**

- Create `spikes/retrieval/urls.txt` with about 30 article-like URLs you have actually read (blogs, docs, papers, threads; no social feeds). Recent history is a good source.
- Write 15 queries in `queries.json` *from memory, before reopening the pages*, vague and not repeating the title's words. Each has a `url_contains` value that identifies the right page.
- Provide your laptop model, CPU and RAM for the throughput numbers.
- Decide go or no-go from the report. **Do not continue past Stage 0 on a failed gate.**

**Agent prompt: Stage 0**

```text
You are executing Stage 0 (Validation gate) of prd/PRD-1-extension.md. Read §3, §4, §5 and Stage 0 first.

Goal: produce evidence, not product code. Everything goes in spikes/ and is disposable.

Do these in order, one folder each:
1. spikes/retrieval  (T0.1)  Python venv, CPU-only torch, trafilatura to fetch urls.txt into corpus/*.json, eval.py that prints per-query lines for hybrid, dense and bm25 plus a summary dict, MRR, and flags --chunk-size, --overlap, --rrf-k. Use exactly the pipeline in T0.1. If Yash already has fetch.py/eval.py in ~/spike-c, move and extend them instead of rewriting.
2. spikes/embed-ext  (T0.2)  Minimal WXT Firefox extension. Bundle the model from a download script (do not commit model files). Run transformers.js in a worker with remote models disabled. Add a Python script that embeds the same 20 texts with sentence-transformers and a comparison script that prints cosine similarity per text. Measure ms per chunk over 200 sample chunks and produce the numbers in the report. Identify the exact CSP needed for WASM.
3. spikes/pdf-fetch  (T0.3)  Background fetch + pdfjs-dist with a bundled worker on the 5 PDF cases listed in T0.3. Print time per page, character counts, and each failure mode handled.
4. spikes/youtube  (T0.4)  Implement the extraction strategy chain from §5.9 and Appendix B as a pure function with injectable inputs. Collect JSON snippets (never full pages) for the 8 videos Yash lists. Output a table: video type, strategy that worked, title ok, description ok, chapters found.
5. ADRs  (T0.5)  Write ADR-001..004 under docs/decisions/ using the numbers you measured. Verify text-fragment support by experiment, not memory.

Rules: follow Appendix A. Do not build the real extension. If a pass criterion fails, say so plainly with the number; never adjust the criterion. Stop after writing docs/stage-0-report.md (pass/fail table, numbers, decisions, open issues). Do not start Stage 1.
```

---

### Stage 1: Scaffold and foundations [v1]

**Goal:** A clean, tested skeleton that every later stage builds on.

**Tasks**

- **T1.1** WXT project, TypeScript strict, ESLint, Prettier, Vitest. Firefox target using the manifest version from ADR-001.
- **T1.2** Manifest with minimal permissions. Expected set: `storage`, `unlimitedStorage`, `tabs`, `idle`, `webNavigation`, `webRequest` (for Stage 5), and host access to all http and https sites. Justify each permission in `docs/permissions.md`. Set the add-on id and minimum Firefox version.
- **T1.3** Core modules:
  - logger with levels and an in-memory ring buffer that can be exported;
  - typed messaging with zod schemas, request/response, sender checks;
  - settings store with defaults and a version number;
  - Dexie schema for `docs`, `chunks`, `jobs`, `blocklist`, `kv`, with a migration framework and a migration test;
  - job queue: enqueue, claim, retry with backoff, resume on startup, no duplicate runs;
  - `flags.ts` with `pdfViewer: false` and `ytCaptions: false` so parked features have a home.
- **T1.4** GitHub Actions: install, lint, typecheck, test, build, `web-ext lint`.
- **T1.5** Repo hygiene: README with dev setup, MIT LICENSE, `.gitignore` (models, build output), `AGENTS.md` from Appendix A, a script `scripts/fetch-model.sh` for the model.
- **T1.6** End-to-end smoke test: a content script sends the page title to the background, which stores a stub doc, visible on a temporary debug page.

**Acceptance criteria**

- `npm run dev` loads in Firefox and Zen.
- Lint, typecheck and unit tests pass, and CI is green.
- Migration test and job-resume test pass.
- `docs/permissions.md` justifies every permission.

**Human checkpoint:** Load it in Zen. Browse three pages. Confirm three stub docs appear on the debug page.

**Agent prompt: Stage 1**

```text
You are executing Stage 1 (Scaffold and foundations) of prd/PRD-1-extension.md. Read §3, §5.1 to §5.3, §5.11, §5.13, §5.15, ADR-001 to ADR-004, docs/stage-0-report.md and Stage 1.

Implement T1.1 to T1.6 exactly. Specific requirements:
- Use the manifest version from ADR-001. Keep browser-specific code in src/core/browser/ adapters.
- Pin exact dependency versions published at least 14 days ago. Write a 2-line justification per dependency in docs/decisions/dependencies.md.
- Messaging: one zod schema per message, a single typed client and a single router. Reject unknown message types and unknown senders.
- Job queue: jobs persisted in IndexedDB; on startup, any job left 'running' becomes 'queued'; retries use exponential backoff with a cap; add a test that kills the processor mid-job and proves resume with no duplicate.
- Migration test: create a v1 database fixture, bump to v2 in the test, assert data survives.
- Add the temporary debug page at src/entrypoints/debug/ and mark it for removal in Stage 4.

Follow Appendix A. Write docs/stage-1-plan.md first, then implement, then docs/stage-1-report.md with the acceptance checklist and evidence. Stop after the report. Do not start Stage 2.
```

---

### Stage 2: Web capture and lexical search [v1]

**Goal:** Pages Yash actually reads get captured, chunked and searchable by keyword, so he can dogfood early. Embeddings come in Stage 3.

**Tasks**

- **T2.1 Dwell tracker.** State machine from §5.4: visible, focused, recent input. Pure and unit-tested with a fake clock.
- **T2.2 Extraction.** Readability on a cloned document in idle time, word count, truncation, readability check.
- **T2.3 Privacy filters.** Default blocklist, URL pattern checks, password-field check, private-window rule.
- **T2.4 Chunker and locators.** As §5.5, with unit tests.
- **T2.5 Ingest.** Canonical URL, content hash, dedupe, update `lastSeen` and `readSeconds`, re-index when content changes by 25% or more. Create doc and chunk records, with `embed-chunks` jobs queued but not yet processed.
- **T2.6 Lexical search.** MiniSearch persisted to IndexedDB, rebuild if missing, and a temporary ugly dev search page at `src/entrypoints/dev-search/`.
- **T2.7 SPA handling** through the background history-state event.
- **T2.8 Fixtures and tests** for the six page types in §5.14.

**Acceptance criteria**

- Gating test table passes: too short, too little scroll, hidden tab, idle user, blocklisted, password field, private window, SPA route change.
- Manual: browse 20 real pages. At least 90% of pages you actually read appear. Zero blocklisted, password or private pages appear.
- Keyword search finds known pages. Extraction median under 150 ms on fixtures. No console errors during normal browsing.
- **Yash starts using it daily from here.**

**Human checkpoint:** Dogfood for a few days. Keep a note of every page that should have been captured but wasn't, and every page captured that shouldn't have been. This becomes the gating-tuning list.

**Agent prompt: Stage 2**

```text
You are executing Stage 2 (Web capture and lexical search) of prd/PRD-1-extension.md. Read §3, §5.3 to §5.5, §5.10, §5.13, §5.14 and Stage 2. Stages 0 and 1 are done; respect the ADRs.

Implement T2.1 to T2.8. Requirements:
- The dwell tracker is a pure state machine (inputs: events + timestamps, outputs: active seconds and 'threshold reached'). No DOM access inside it. Test with a fake clock covering every case in the acceptance list.
- Content script work after the threshold must run in requestIdleCallback and must clone the document before running Readability. Never mutate the live page.
- All gating parameters come from settings.capture with the defaults in §5.4.
- Canonical URL normalization is a standalone pure function with a table-driven test (include utm_*, fbclid, gclid, fragments, trailing slashes, same-site canonical links, cross-site canonical links which must be ignored).
- Ingest must be idempotent: the same page visited five times yields one doc with updated lastSeen and readSeconds.
- Page text is untrusted: cap payload at 200 KB, validate with zod, never use innerHTML.
- The dev search page is temporary and unstyled. Mark it for replacement in Stage 4.

Follow Appendix A. Plan first (docs/stage-2-plan.md), implement, then docs/stage-2-report.md with the gating test table, the manual QA checklist for Yash, evidence, and known issues. Stop after the report.
```

---

### Stage 3: Embeddings and hybrid search [v1]

**Goal:** Semantic matching over everything captured, meeting the quality and latency bars.

**Tasks**

- **T3.1 Embedding worker** per ADR-002 and ADR-003, bundled model, `cls` pooling, normalization, int8 quantization utility with tests measuring quantization error.
- **T3.2 Job processor** for `embed-chunks`: batching, idle-aware scheduling, backoff, resume, progress counters.
- **T3.3 Vector store:** persist int8 vectors in IndexedDB, load lazily into one contiguous in-memory matrix, support incremental append and delete, run a consistency check at startup and repair from chunks if needed.
- **T3.4 Hybrid search:** dense plus lexical plus RRF, grouping by document, filters, `SearchService.search()` matching §5.11.
- **T3.5 Eval harness** at `eval/` with `npm run eval`, saved baseline results, and a tiny deterministic corpus that CI runs.
- **T3.6 Performance tests:** synthetic 10k and 50k chunk indexes for latency and memory.

**Acceptance criteria**

- Eval on Yash's Stage 0 corpus: hybrid at least matches the Stage 0 baseline, and still at least 10 of 15.
- Search p95 under 300 ms at 50k chunks. Worker memory under 400 MB.
- Kill the worker mid-batch: the job resumes with no duplicate vectors.
- A chunk with no vector is still found lexically.
- No visible jank while embedding runs during normal browsing.

**Human checkpoint:** Re-run your 15 queries against the real extension and compare to the Stage 0 numbers. Browse normally for an hour and watch for lag or fan noise.

**Agent prompt: Stage 3**

```text
You are executing Stage 3 (Embeddings and hybrid search) of prd/PRD-1-extension.md. Read §5.3, §5.6, §5.7, §5.12, §5.14, ADR-002, ADR-003, docs/stage-0-report.md and Stage 3.

Implement T3.1 to T3.6. Requirements:
- Reuse the validated settings from Stage 0: pooling 'cls', normalize true, max_length 256, batch size 8, bge query prefix on queries only. Add a test that compares worker output to stored Python reference vectors (cosine >= 0.97).
- Quantization: round(x*127) after L2 normalization; the integer dot product divided by 127^2 approximates cosine. Test error bounds on 1,000 random normalized vectors.
- Scheduling: process only when idle or at a low duty cycle while active; yield between batches; back off if batch time exceeds 2x the calibrated baseline. Expose progress through getStats().
- Vector matrix: one Int8Array, loaded lazily, with a chunkId-to-row index; deletion must not leave stale rows after restart (test it).
- Search follows §5.7 exactly, including the 3x oversample for filters and best-passage-per-document grouping.
- eval/: reuse the Stage 0 corpus and queries; npm run eval prints hit@5 and MRR for hybrid, dense and bm25 and exits non-zero if hybrid < the threshold in eval/thresholds.json. Add a tiny fixed corpus for CI.
- Do not add any UI.

Follow Appendix A. Plan first, implement, then docs/stage-3-report.md with eval numbers, latency and memory measurements, and the QA checklist. Stop after the report.
```

---

### Stage 4: Controls, functional UI shells, cold start [v1]

**Goal:** Every privacy control works, the first-use experience isn't empty, and PRD 2 has a precise contract to design against.

**Tasks**

- **T4.1 Control services:** global pause and resume, per-site pause, blocklist CRUD, delete doc, delete domain, delete all, export, stats.
- **T4.2 `indexOpenTabs`:** for each open http or https tab, run the extractor, apply the same filters except dwell, mark `source: 'open-tabs'`, skip blocklisted tabs, emit progress events.
- **T4.3 Functional UI shells** with semantic HTML, `data-testid` on every control, and no styling: search page (full tab), popup (pause toggle, counters, "index open tabs"), options page (blocklist editor, settings, delete all, export), omnibox keyword `rs`. Remove the Stage 1 debug page and the Stage 2 dev search page.
- **T4.4 `openResult`:** web (text fragment with in-page highlight fallback), PDF (`#page=N`), YouTube (`&t=`).
- **T4.5 `docs/ui-contract.md`:** every service with request and response shapes, every event, every error code, and a list of states PRD 2 must design: empty index, first-run, indexing in progress, no results, error, paused, storage warning, result types.
- **T4.6 `docs/claims-ledger.md`** first draft (format in §8).

**Acceptance criteria**

- Delete all leaves nothing: automated test plus manual inspection of IndexedDB in devtools.
- Pause stops capture within 1 second.
- Export produces a valid JSON file that contains every doc.
- `indexOpenTabs` works on 20 tabs, skips blocklisted ones, and shows progress.
- `docs/ui-contract.md` is complete enough that a designer needs no code access.

**Human checkpoint:** Use every control by hand. Read `docs/ui-contract.md` as if you were the designer and note anything unclear.

**Agent prompt: Stage 4**

```text
You are executing Stage 4 (Controls, functional UI shells, cold start) of prd/PRD-1-extension.md. Read §2, §5.10, §5.11, §5.13, §8 and Stage 4.

Implement T4.1 to T4.6. Requirements:
- UI shells are deliberately unstyled. Use semantic HTML, label every control, give every interactive element a data-testid, and keep all logic in services. A later design pass (PRD 2) will replace the visuals and must not require service changes, so UI components may only call the service API in §5.11.
- Render every passage and title with textContent. Never innerHTML.
- deleteAll must clear docs, chunks, jobs, kv stats, the serialized search index, the vector matrix, and in-memory caches. Add an automated test that opens IndexedDB afterwards and asserts every store is empty, and a restart test.
- indexOpenTabs: reuse the Stage 2 extraction and filter code; do not duplicate it. Limit concurrency to 2 tabs at a time.
- openResult must never open anything other than http or https URLs.
- docs/ui-contract.md: for each service give name, request schema, response schema, error codes, example payloads; for each event give payload; then list every UI state PRD 2 must design (see T4.5). Generate the schema section from the zod schemas if practical so it cannot drift.
- Remove the temporary debug and dev-search pages.

Follow Appendix A. Plan first, implement, then docs/stage-4-report.md with the QA checklist and evidence. Stop after the report.
```

---

### Stage 5: Online PDFs [v1]

**Goal:** PDFs opened from the web become searchable by page. Local PDFs are recorded but not read (parked track F1).

**Tasks**

- **T5.1 Detection and trigger** per §5.8: content-type detection, active-tab time of at least 30 s, then queue a `fetch-pdf` job.
- **T5.2 Fetch** with credentials, 50 MB cap, 60 s timeout, no retry on 401, 403 or 404, skip if the same URL and size are already indexed.
- **T5.3 Parse** per page in a worker: whitespace normalization, de-hyphenation, repeated header and footer removal, `no-text` detection, title from PDF metadata or filename.
- **T5.4 Chunks and locators** per page, split above 300 words, locator `pdf-page`.
- **T5.5 Open behaviour:** `openResult` opens `url#page=N`. Test whether `&search=` highlighting works in Firefox and Zen and record it in `docs/findings.md`.
- **T5.6 Local file handling:** record `file://` PDFs as `unsupported-local` with a counter in stats. No content stored.
- **T5.7 Backpressure:** one PDF job at a time, resumable, throttled so it never competes with active browsing.
- **T5.8 Tests:** generated PDFs for unit tests plus five real PDFs for manual QA.

**Acceptance criteria**

- Five real PDFs (including a 100+ page one) are searchable and results show correct page numbers.
- A 403, an oversized file, a scanned PDF and a corrupt PDF are each handled without crashing, with correct status and `failReason`.
- No visible jank while a large PDF is processed.
- Local PDFs are counted as `unsupported-local` and store no content.

**Human checkpoint:** Read three real PDFs online, then search for something from page 20 or later and confirm the page number and the jump.

**Agent prompt: Stage 5**

```text
You are executing Stage 5 (Online PDFs) of prd/PRD-1-extension.md. Read §4 (findings F2, F4, F5), §5.8, §5.12, §5.13 and Stage 5. Respect docs/stage-0-report.md numbers for pdf.js parsing time.

Implement T5.1 to T5.8. Requirements:
- The built-in PDF viewer is opaque (findings F2, F5). Do not try to inject into it or read the page from the URL. Use tab active time only.
- Fetch rules are strict: credentials 'include', abort at 50 MB (check Content-Length and enforce while streaming), 60 s timeout, no retries on 401/403/404, never follow a download to a non-PDF content type.
- Parse in a worker with the pdf.js worker bundled in the package. No remote worker URL.
- Header/footer removal: drop lines that repeat on more than 40% of pages. Add unit tests with generated PDFs including one with page numbers and running headers.
- A scanned PDF (average < 20 characters per page) gets status 'no-text'; do not attempt OCR (parked: PRD §7 F1).
- file:// PDFs: detect, record a doc with status 'unsupported-local' and no text, show up in getStats(). Do not try to read them (finding F4).
- Jobs must resume after a browser restart without re-downloading a completed PDF.

Follow Appendix A. Plan first, implement, then docs/stage-5-report.md with the five-PDF results table (pages, time, outcome), failure-mode evidence, and the QA checklist. Stop after the report.
```

---

### Stage 6: YouTube (video level plus chapters) [v1]

**Goal:** Watched videos become searchable by what the title, description and chapters say. Captions and transcripts stay parked (§7, F2).

**Tasks**

- **T6.1 Content script** on `/watch` pages: accumulate playback time (playing and visible), reset per `videoId`, handle SPA navigation, threshold 60 s.
- **T6.2 Extractor** with the three-strategy chain from §5.9, as a pure, testable module. Chapters from `chapterRenderer` (both `simpleText` and `runs` shapes), fallback to description timestamps.
- **T6.3 Cleaning and chunking:** description cleaning rules, document chunk plus one chunk per chapter, sponsor, ad, intro and outro chapters kept in `meta` but not embedded.
- **T6.4 Locator and open behaviour:** `yt-time`, link `watch?v=<id>&t=<seconds>`.
- **T6.5 Diagnostics:** store `extractionStrategy` and failure reason in `meta`. No external reporting.
- **T6.6 Fixtures and tests:** JSON snippets from at least 8 videos, plus a "break test" that mutates fixtures to prove graceful degradation.

**Acceptance criteria**

- Eight real videos: title and description on at least seven, chapters wherever the player shows them.
- Searching a chapter topic returns a result whose link starts at that chapter.
- Corrupting each strategy's input in tests falls back to the next strategy, and when all fail nothing is stored and nothing throws.
- Watching under 60 seconds stores nothing. Navigating between videos without a reload tracks each video separately.

**Human checkpoint:** Watch five videos for over a minute each (include one without chapters). Search for each by a vague description of its topic.

**Agent prompt: Stage 6**

```text
You are executing Stage 6 (YouTube, video level plus chapters) of prd/PRD-1-extension.md. Read §4 (findings F6 to F8), §5.9, §5.13, Appendix B, ADR-004, docs/stage-0-report.md and Stage 6.

Implement T6.1 to T6.6. Requirements:
- Do NOT attempt captions or transcripts. Findings F6 and F7 show the direct routes are blocked. That work is parked in PRD §7 F2 behind the ytCaptions flag, which stays false.
- The extractor is a pure module: input is a string of page HTML, an in-page data object, or a document; output is {videoId, title, channel, description, chapters[], strategy} or a typed failure. No browser APIs inside it.
- Use the strategy order from ADR-004. Strategy 1 must verify that the in-page videoId equals the URL's videoId, since in-page data goes stale on SPA navigation.
- Chapter parsing must handle title.simpleText and title.runs[].text; also parse timestamp lines from the description as a fallback.
- Description cleaning per §5.9; cap at 1,500 characters; add tests with a promo-heavy description.
- Playback accumulation uses the video element (playing, not paused, tab visible). Reset on videoId change; listen for yt-navigate-finish.
- Fixtures: store only the JSON snippets needed (videoDetails, chapterRenderer entries), not full page HTML.
- The 'break test' mutates the fixtures (remove fields, change shapes) and asserts the chain degrades and never throws.

Follow Appendix A. Plan first, implement, then docs/stage-6-report.md with the eight-video table, strategy used per video, and the QA checklist. Stop after the report.
```

---

### Stage 7: Hardening and audits [v1]

**Goal:** Prove the privacy claims, hit the performance budgets, and survive real use.

**Tasks**

- **T7.1 Performance profiling** against §5.12: CPU, memory, idle scheduling, jank. Fix regressions.
- **T7.2 Storage caps:** soft cap, 80% warning event, eviction of oldest `lastSeen` only with user consent.
- **T7.3 Security review** against §5.13. Checklist in `docs/audits/security-review.md`.
- **T7.4 Network audit:** prove the extension contacts no host other than sites the user was already visiting (PDF re-fetch, YouTube page re-fetch). Document the method and keep the evidence in `docs/audits/network-audit.md`.
- **T7.5 Permission minimization:** remove anything not strictly needed, update `docs/permissions.md`.
- **T7.6 Data integrity:** crash recovery, migration from a saved earlier-schema fixture, rebuild of the search index and vector matrix from chunks.
- **T7.7 Scale test:** add 10k and 50k synthetic distractor chunks and re-run the eval to measure accuracy decay.
- **T7.8 Dogfood report:** at least two weeks of daily use. Count false captures and missed captures from Yash's notes, then tune gating defaults.
- **T7.9 Finalize `docs/claims-ledger.md`** with evidence links.

**Acceptance criteria**

- Every budget in §5.12 is met, with numbers in the report.
- Network audit shows zero requests to hosts the user didn't visit.
- Crash, corruption and migration tests pass.
- Eval at 50k chunks stays at or above the threshold, or the decay is documented with a mitigation.
- Claims ledger has evidence for every claim, and any unproven claim is removed.

**Agent prompt: Stage 7**

```text
You are executing Stage 7 (Hardening and audits) of prd/PRD-1-extension.md. Read §3, §5.12, §5.13, §5.14, §8 and Stage 7. Yash will supply his dogfood notes (captured-but-shouldn't-have and missed-but-should-have) in docs/dogfood-notes.md.

Implement T7.1 to T7.9. Requirements:
- Measure before optimizing. Every performance change needs a before/after number in the report.
- Network audit: write a reproducible procedure (for example, running a fresh Firefox profile with the extension while logging all requests through a local proxy or the browser's network tooling), run it across a scripted browsing session that includes web pages, an online PDF and a YouTube video, and list every contacted host with the reason. Any host that was not visited by the user is a bug to fix, not to explain away.
- Security review: walk §5.13 line by line; for each item state how it is enforced and where the test is. Add tests for hostile input (huge DOM, giant text, malformed messages from an unknown sender, javascript: URLs in results).
- Corruption recovery: delete the serialized search index and the vector matrix and prove they rebuild from chunks.
- Scale test: generate synthetic distractor chunks from the eval corpus (shuffled paragraphs); report hit@5 at 1k, 10k, 50k chunks.
- Use dogfood notes to propose gating default changes; apply only those justified by counts, and record the before/after counts.
- Claims ledger: every claim gets a link to its evidence; delete any claim you cannot prove.

Follow Appendix A. Plan first, implement, then docs/stage-7-report.md. Stop after the report.
```

---

### Stage 8: Packaging and Firefox release [v1]

**Goal:** A signed, installable build and the facts PRD 2 and PRD 3 need.

**Tasks**

- **T8.1 Production build** with bundle size report. The model and WASM files are included.
- **T8.2 AMO source submission package:** clean source archive plus `BUILD.md` with exact steps that reproduce the build.
- **T8.3 Manifest finalization:** add-on id, minimum version, data-collection declaration (none) **(verify current AMO requirements)**, icons placeholder slots for PRD 2.
- **T8.4 `docs/release/`:** short and long description facts, permission justifications in plain language, privacy-policy facts, supported browsers and known limits, a changelog.
- **T8.5 Release process:** versioning, `CHANGELOG.md`, GitHub release workflow that attaches the artifact.
- **T8.6 Signing (human):** upload to AMO as unlisted first for beta testers, then listed after feedback.
- **T8.7 Beta (human):** 5 to 10 testers from Yash's Reddit and Twitter. Collect feedback in `docs/beta-feedback.md`.
- **T8.8 Fresh-profile QA** on Firefox and Zen. Verify what happens to data on uninstall and document it.

**Acceptance criteria**

- AMO validation passes with no errors.
- The build reproduces from `BUILD.md` on a clean machine or container.
- Fresh-profile install works end to end.
- `docs/release/` contains every fact PRD 3 needs and nothing that isn't proven in the claims ledger.

**Agent prompt: Stage 8**

```text
You are executing Stage 8 (Packaging and Firefox release) of prd/PRD-1-extension.md. Read §5.1, §8, docs/claims-ledger.md and Stage 8.

Implement T8.1 to T8.5 and prepare everything for the human steps T8.6 to T8.8. Requirements:
- BUILD.md must let a stranger reproduce the production build from the source archive on a clean machine. Test it in a clean container and paste the exact command log into the report.
- Verify current AMO requirements (source-code submission for bundled code, data-collection declaration, size limits) from Mozilla's official documentation and cite the pages in docs/findings.md. Do not rely on memory.
- docs/release/ files: description-facts.md (what it does, what it doesn't), permissions-plain-language.md (one sentence per permission, from docs/permissions.md), privacy-facts.md (derived only from docs/claims-ledger.md), known-limits.md (including: no local PDFs, no scanned PDFs, YouTube captions not supported, English-first search), CHANGELOG.md.
- Never write a claim into release docs that is not in the claims ledger with evidence.
- Write the GitHub release workflow so it builds from a tag and attaches the XPI and the source archive.

Follow Appendix A. Plan first, implement, then docs/stage-8-report.md. Stop after the report.
```

---

### Stage 9: Chromium build (after launch)

**Goal:** Chrome, Edge and Brave users can install the extension, with honest limits.

**Tasks**

- **T9.1** Build target for Chromium with Manifest V3.
- **T9.2** Offscreen-document adapter for embeddings, and service-worker lifetime handling (jobs already resumable).
- **T9.3** PDF and YouTube behaviour re-tested on Chromium. Content scripts do not run in Chrome's built-in PDF viewer, so the online-PDF background-fetch path must be re-verified. Local files need a user toggle and remain unsupported in v1.
- **T9.4** Store plan: Edge Add-ons (free to publish, as far as I know), Brave installs from the Chrome Web Store, and the Chrome Web Store charges a one-time developer fee **(verify current price)**. Because of the zero-capital rule, this decision belongs to Yash after launch feedback.

**Acceptance criteria:** Same acceptance tests as Stages 2 to 6 pass on Chromium, and `web-ext`-equivalent lint is clean.

**Agent prompt: Stage 9**

```text
You are executing Stage 9 (Chromium build) of prd/PRD-1-extension.md, only after Yash confirms the Firefox release is out. Read §5, Stages 2 to 6 acceptance criteria and Stage 9.

Add a Chromium MV3 build target with minimal divergence from the Firefox code. Put all browser differences behind src/core/browser/ adapters. Implement the offscreen-document embedding host, re-verify online-PDF detection and fetch, YouTube capture and gating on Chromium, and run the same acceptance tests. Verify every Chromium-specific API claim in official documentation and record sources in docs/findings.md. Do not submit to any store. Follow Appendix A and write docs/stage-9-report.md. Stop after the report.
```

---

## 7. Parked tracks [PARKED]

These are **postponed, not rejected**. Each keeps its feature flag (`pdfViewer`, `ytCaptions`) set to `false` in v1. Everything we learned is recorded so the work can restart without repeating experiments. Start a track only after v1 ships, using the same stage discipline: spike first, numbers, then build.

### F1. Own PDF viewer: local PDFs, per-page dwell, OCR

**Why it matters:** Local PDFs (lab manuals, notes, downloaded papers) are probably the most common reading for students. v1 cannot see them. A bundled viewer also enables page-level dwell and OCR of scanned pages.

**Constraints we already proved (§4)**

- The built-in viewer blocks content scripts (F2) and does not expose the page in the URL (F5).
- An extension page cannot read `file://` files (F4). A viewer page therefore **cannot load a local PDF by path**. It must receive the file bytes from a user action: a file picker, drag and drop, or a native helper.
- Content scripts did not run on a local `file://` page in our test (F3).

**Idea you proposed (kept):** Modify an open-source PDF viewer (pdf.js, Apache-2.0, keep all licence notices) and integrate it with the extension. For online PDFs this works without a file picker because the extension can fetch the URL itself.

**Sub-stages**

| Step | What | Notes |
|---|---|---|
| F1a | Viewer shell: bundled pdf.js viewer as an extension page. Opens online PDFs by URL parameter, and local PDFs through file picker or drag and drop | Reuse the Stage 5 text extraction and chunking |
| F1b | Per-page dwell tracking and indexing | Use pdf.js page-change events and per-page visibility. Index only pages the user lingered on, and show "N of M pages indexed" so it never looks broken |
| F1c | Entry points | Toolbar button and context menu "Open in our viewer". Optional setting "always open PDFs in our viewer": blocking `webRequest` redirect for online PDFs, and a `tabs.onUpdated` redirect for `file://` tabs (expect a brief flash of the built-in viewer). For a redirected local file, the viewer shows a prompt to pick the same file |
| F1d | OCR for scanned PDFs | Tesseract.js with bundled language data. Opt-in. Dwell-gated (20 to 60 s on a page), one page at a time, caps per document and per day, confidence filtering, a clear "scanned page" marker on results. Yash has OCR experience |
| F1e | Native helper (only if F1a to F1d show too much friction) | A small installed program that reads local files and runs heavy OCR or embedding outside the browser, via native messaging. Adds an installer, so evaluate last |

**Kill criteria:** viewer parity too costly (zoom, search, print, scrolling quality), or users reject replacing their reader.

**Agent prompt: F1a and F1b**

```text
You are starting parked track F1 (own PDF viewer) in prd/PRD-1-extension.md §7, only after v1 is released. Read §4 (F2 to F5), §5.8 and §7 F1. Set the pdfViewer flag in src/core/flags.ts to true only in your dev build.

Step 1 (spike, report before building): bundle pdf.js's viewer as an extension page. Prove (a) it loads an online PDF by URL parameter, (b) it loads a local PDF from <input type=file> and drag and drop, (c) it reports the current page and visible pages through pdf.js events, (d) it respects pdf.js's Apache-2.0 notices. Write docs/spikes/f1-viewer.md with findings and effort estimate for parity features (zoom, search, print).

Step 2 (after Yash approves): implement F1a and F1b. Reuse src/sources/pdf for extraction and chunking. Per-page dwell must be a pure state machine with a fake-clock test. Index only pages above the dwell threshold; store 'pagesIndexed' and 'pageCount' in doc.meta so the UI can show partial coverage.

Rules: Appendix A. Do not change v1 behaviour when the flag is false. Stop after docs/f1-report.md.
```

**Agent prompt: F1c and F1d**

```text
Continue parked track F1 after F1a and F1b are approved. Implement F1c (entry points: toolbar button, context menu, optional auto-redirect via blocking webRequest for online PDFs and tabs.onUpdated for file:// tabs, with a pick-the-file prompt in the viewer) and F1d (opt-in OCR).

OCR requirements: Tesseract.js with bundled traineddata (no remote download), one page at a time, runs only after the page dwell threshold, per-document cap and per-day cap in settings, drop low-confidence words, mark chunks 'ocr: true' with a confidence value, process in a worker, resumable job, pausable. Measure seconds per page and accuracy on 10 pages (5 clean scans, 5 poor scans) supplied by Yash, and report them before enabling anything by default. OCR defaults to off.

Follow Appendix A. Stop after docs/f1-report.md.
```

### F2. YouTube captions and transcripts

**Why parked:** Both direct routes failed (F6, F7). Further routes are fragile and need ToS review. v1 delivers video-level plus chapters, which already points to videos and often to the right section.

**Candidate routes (all untested unless stated)**

| Route | Idea | Risks |
|---|---|---|
| R1 | Open the "Show transcript" panel programmatically and read the segments and timestamps from the page. The page makes the request with all its own tokens | Selectors are fragile and unverified. UI side effects. Needs the panel open |
| R2 | Observe what the player itself loads. In Firefox, `webRequest.filterResponseData` on the player's own caption or transcript responses, or a page-context hook on its fetch calls | Needs captions or the panel active. Response format may change |
| R3 | For slide-heavy or code-heavy videos, sample frames from the video element to a canvas while the user watches and OCR them for timestamped text | Heavy. Canvas restrictions to verify. Poor privacy optics. Useless for talking-head videos |
| R4 | Local speech-to-text on audio | Very heavy, ToS and permission concerns, last resort |

**Rules:** keep behind the `ytCaptions` flag, label experimental, read YouTube's terms and Mozilla's add-on policies before shipping anything, and budget two days per route. If a route yields nothing in that time, stop.

**Agent prompt: F2 exploration**

```text
You are starting parked track F2 (YouTube captions and transcripts) in prd/PRD-1-extension.md §7, only after v1 is released. Read §4 (F6 to F8), §5.9 and §7 F2. Keep the ytCaptions flag false in production.

Work in spikes/yt-captions. For each route R1, R2, R3 in order, build the smallest experiment that could prove or kill it, test on 8 varied videos (with and without captions, long, non-English), and record: works / partially / blocked, evidence, fragility notes, and user-visible side effects. Budget: stop a route after two days of effort without results. Do not attempt R4 unless Yash asks.

Before any route can ship you must write docs/decisions/yt-captions-tos.md summarising YouTube's terms and Mozilla's add-on policies as they apply, quoting only short phrases and linking the sources. Report plainly if a route depends on bypassing a protection; do not build that.

Follow Appendix A. Stop after docs/f2-report.md with a ranked recommendation.
```

### F3. Backlog (unscheduled)

- Multilingual and Hinglish: transliteration normalization plus a multilingual embedding model (larger and slower).
- Session context: link items read within the same time window across sources.
- Capture from AI chat sites (fragile DOM, terms to check).
- Per-site capture rules and a user-trained "never index like this" action.
- WebGPU acceleration as an optional speed-up.
- Sync: out unless it can be end-to-end encrypted and local-first.

---

## 8. Cross-PRD interfaces

### 8.1 UI contract (feeds PRD 2)

`docs/ui-contract.md` is produced in Stage 4 and must contain: every service (§5.11) with schemas and error codes; every event; and a list of states PRD 2 must design. Minimum list of states: first run, empty index, indexing in progress, search with results (web, PDF, YouTube result types), no results, error, capture paused, storage warning, `no-text` and `unsupported-local` documents, delete-all confirmation, export.

### 8.2 Claims ledger (feeds PRD 3)

`docs/claims-ledger.md` lists every public claim, how it is verified and where the evidence is. PRD 3 may publish only claims that appear here with evidence. Starting set:

| Claim | How verified | Stage |
|---|---|---|
| Your data stays on your device | Network audit, model bundled, no telemetry code | 7 |
| The extension makes no requests to any server run by us | Network audit | 7 |
| To index a PDF or YouTube page it may re-download that same file or page from the site you were on | Documented behaviour, matches audit | 7 |
| No account, no tracking, no analytics | Code search and audit | 7 |
| Open source | Public repository and licence | 8 |
| Delete everything in one click | Automated and manual test | 4 |
| Private windows are never recorded | Test | 2 |
| It only saves pages you actually spend time reading | Gating rules and parameters, as configured | 2 |

**Do not claim:** "no network permissions" (the extension does hold broad site access in order to read pages you visit), "works on every PDF or video", or anything about local PDFs or captions until those tracks ship.

---

## 9. Risks and kill criteria

| Risk | Impact | Mitigation | Trigger to stop or pivot |
|---|---|---|---|
| Retrieval over real browsing data is mediocre | Product has no point | Stage 0 gate, tuning budget of two rounds | Stage 0 T0.1 fails after two tuning rounds |
| Embedding too slow or janky in the browser | Uninstalls | Idle scheduling, smaller model fallback, measured budgets | Stage 0 T0.2 below 1 chunk/s with no workable fallback |
| YouTube changes its page data | YouTube results vanish | Strategy chain, fixtures, graceful failure, flag | Not a stop; degrade to title and description |
| Browsers add native AI history search | Reason to exist shrinks | Check in Stage 0 (T0.6), differentiate on local, open, free | A native feature matches ours and is free |
| Empty index on day one | Weak first impression | "Index open tabs" button, demo data in PRD 3 | n/a |
| Trust: an extension that reads pages | Low installs | Open source, claims ledger, audit, blocklist, pause, delete-all | n/a |
| Store review delays or rejection | Launch slips | Submit early, clean source package, minimal permissions | Repeated rejection |
| Low reach from own Reddit and Twitter | Few installs | Treat v1 as learning project, collect feedback | Fewer than about 50 installs and weak retention after 4 weeks |
| Scope creep from parked tracks | v1 never ships | Flags default false, parked work starts only after release | Any parked-track work started before Stage 8 |

---

## 10. Definition of done for v1

- Stages 0 to 8 complete with reports and every acceptance criterion met.
- Retrieval eval at or above threshold, including the 50k-chunk scale test.
- Network audit shows no requests to hosts the user didn't visit.
- Delete-all verified, private windows verified, pause verified.
- Signed build installed from a fresh profile on Firefox and Zen.
- `docs/ui-contract.md`, `docs/claims-ledger.md` and `docs/release/` handed to PRD 2 and PRD 3.
- Yash has used it daily for at least two weeks and the dogfood report is written.

---

## Appendix A: Master agent prompt (save as `AGENTS.md`)

```text
You are a senior TypeScript and browser-extension engineer pair-programming with Yash, a second-year CS student building his first product. The source of truth is prd/PRD-1-extension.md. Product codename: lookback (placeholder).

ENVIRONMENT
- Yash develops on Linux (Omarchy, Wayland) and tests in Firefox and Zen. Check the Node version before using new language features.
- When you give Yash terminal commands that print output, append `| tee >(wl-copy)` so the output lands on his clipboard.

NON-NEGOTIABLE RULES
1. Local only. No calls to servers we operate, no telemetry or analytics, no remote code, no remote models at runtime. The only network requests the extension may make are re-fetches of URLs the user has already visited (online PDF files, YouTube watch pages when a strategy needs it).
2. No external AI APIs. Retrieval only. No text generation features.
3. Firefox first. Keep browser-specific code behind small adapters in src/core/browser/.
4. Dependencies: as few as possible, exact versions, each published at least 14 days ago, lockfile committed, none that fetch code at runtime. Add a two-line justification for each in docs/decisions/dependencies.md.
5. Never invent browser or library APIs. If unsure, read the official documentation or run a tiny experiment, and record the result in docs/findings.md. Prefer the verified facts in PRD §4.
6. Anything that can take over 50 ms or be interrupted is a resumable job stored in IndexedDB.
7. Page content is hostile. Render with textContent only, validate every message with zod, cap all sizes.
8. TypeScript strict. No `any` without a comment. Small modules. Tests for every non-UI module.
9. Parked features (PRD §7) stay behind flags that default to false. Do not start them unless Yash asks.

WORKING METHOD
- At the start of each stage, read the stage section and the spec sections it names. Write docs/stage-N-plan.md (assumptions, file list, risks). Do not wait for approval; if a decision is missing, record your assumption in the plan and proceed.
- Commit in small steps using conventional commits.
- Before declaring done, run lint, typecheck, unit tests and web-ext lint.
- End each stage with docs/stage-N-report.md: what was built, how to run and verify it, the acceptance checklist with evidence, known issues, decisions made, and what Yash must test by hand.
- Do not start the next stage. Stop and report.

COMMUNICATION
- Be direct. If a requirement is infeasible or a test fails, say so plainly with numbers or logs. Never fake results, never loosen an acceptance criterion to make it pass. Propose a change instead.
- If you notice something in the PRD that looks wrong or contradicts a finding, flag it in the stage report.
```

---

## Appendix B: Reference snippets from experiments

**YouTube patterns that worked** (page HTML re-fetched from a content script; shapes can change at any time, so keep them behind the strategy chain and fixtures):

```js
// title
/"videoDetails":\{"videoId":"[^"]+","title":"((?:[^"\\]|\\.)*)"/
// description (decode with JSON.parse('"' + match[1] + '"'))
/"shortDescription":"((?:[^"\\]|\\.)*)"/
// chapters: title.simpleText and start in ms (also handle title.runs)
/"chapterRenderer":\{"title":\{"simpleText":"((?:[^"\\]|\\.)*)"\},"timeRangeStartMillis":(\d+)/g
// description timestamp fallback, one line at a time
/^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–:]?\s*(.+)$/
```

Observed on one video: 888-character description beginning with sponsor promo, no timestamp lines, and 9 chapters including one titled "Sponsor break".

**Retrieval harness parameters (T0.1):** chunk 180 words, overlap 40, title prefixed to chunk text; `BAAI/bge-small-en-v1.5` with the query prefix; BM25Okapi over lowercase `\w+` tokens; RRF k = 60 over the top 50 of each ranking; page-level dedupe; hit means a returned page URL contains the expected substring within the top 5.

**Text-fragment URL shape:** `https://example.com/page#:~:text=<start>,<end>` with both parts percent-encoded. Verify behaviour per browser before relying on it.

---

## Appendix C: Inputs needed from Yash

- [ ] `spikes/retrieval/urls.txt` (about 30 pages you read) and `queries.json` (15 queries written from memory).
- [ ] Laptop model, CPU and RAM (for throughput numbers).
- [ ] List of 8 YouTube videos covering the cases in T0.4.
- [ ] Five test PDFs (see T0.3), including one scanned.
- [ ] Final product name, or confirmation to keep the codename until PRD 3.
- [ ] Licence confirmation (default MIT).
- [ ] GitHub repository created and a Mozilla add-on developer account (free).
- [ ] Two weeks of dogfood notes before Stage 7.

# Findings

## Stage 0 environment

- Date: 2026-11-28
- OS: Linux x86_64
- CPU: AMD Ryzen 7 7445HS, 12 logical CPUs
- Memory: 14 GiB physical, 29 GiB swap
- Node: v26.13.1
- npm: 11.20.0
- Python: 3.14.8

## Existing verified findings

All F1-F8 from the PRD §4 remain source facts and are not re-tested in this stage.

## T0.1 retrieval spike

- On the available provisional corpus (26 of 30 seed URLs) and 13 scorable provisional queries, hybrid RRF achieved hit@5 9/13 and MRR 0.6024; dense-only achieved 10/13 and 0.6901; BM25-only achieved 7/13 and 0.5838.
- The technical gate fails: fewer than 30 pages are captured, hybrid is below 10 relevant pages at hit@5 and underperforms dense-only, and 2 queries have no expected page in the corpus.
- Corpus extraction contains 10,674 words across 26 non-empty pages (10–1,473 words/page). Four seed URLs failed to fetch. URL/source mapping presence is 14/17; only 13/15 queries are scorable. These counts do not verify topical relevance.
- Inputs remain provisional; none of these measurements establishes that the user read the pages or wrote the queries from memory. See `docs/stage-0-report.md` for query-level ranks and mapping details.

## T0.2 embedding spike

- WXT 0.21.5 generated a Firefox MV2 build; WXT documents Firefox's default manifest target as MV2.
- Transformers.js 3.8.1 was run with `allowRemoteModels = false`, quantized model files from immutable Hub revision `ea104dacec62c0de699686887e3f920caeb4f3e3`, and an explicit local ONNX WASM/MJS path.
- The first offline test failed because ONNX Runtime tried jsDelivr for its `.mjs` glue code. After bundling both ONNX files, the model ran with external HTTPS blocked and no blocked external requests.
- Python CPU CLS-normalized references versus the q8 browser output: 20 texts, 384 dimensions, minimum cosine 0.99604, mean 0.99706 (pass threshold 0.97).
- 200 synthetic 180-word chunks: 59.33 s, 3.37 chunks/s in the integrated browser test environment. This is just above the 3 chunks/s target; it is not a Firefox/Zen throughput result.
- Heavy-page scrolling/jank, Firefox/Zen worker behavior, and worker memory remain unmeasured.
- The generated MV2 manifest contains the candidate CSP `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`. At Stage 0, WASM operation under that CSP still needed a target-browser runtime check; the later Zen verification is recorded below.

## T0.3 PDF spike

- The NASA systems engineering handbook candidate returned HTTP 200 / `application/pdf`, downloaded as 3,773,440 bytes, parsed to 297 pages and 794,445 text characters (1,770 ms total, 6 ms/page).
- NASA NTRS paper PDF03 parsed as 7 pages / 34,208 characters.
- OCRmyPDF's publicly hosted `c03-29.pdf` scanned-page fixture parsed as 1 page / 0 text characters and was classified `no-text`.
- `https://httpbin.org/status/403` returned HTTP 403. The redirect fixture ended at `https://example.com/` with `text/html` and was rejected before PDF parsing.
- The NASA 2025 report candidate is only 4,886,255 bytes / 24 pages, so it is not the selected long-document fixture.
- Other supplied candidates were unavailable in this run: PDF07 DNS/fetch failure; PDF08 and PDF10 returned HTTP 404. These failures are recorded in `spikes/pdf-fetch/results.json` (ignored generated output).
- A separate WXT Firefox MV2 background-fetch spike is implemented at `spikes/pdf-fetch/extension/`. It validates HTTPS fixture hosts, follows redirects, checks PDF content type and signature, enforces a 50 MiB cap and 60-second timeout, and uses a bundled pdf.js worker. Four guard tests pass, TypeScript compilation passes, the Firefox MV2 build is 2.55 MB, and `web-ext lint` reports 0 errors / 13 warnings. No live Zen/Firefox runtime test was performed; the lint warnings include bundled pdf.js eval/dynamic-code checks and the declared Firefox minimum version.
- The browser-side spike supplements rather than replaces the Node parser measurements. End-to-end fetch/parse against real URLs in an actual browser remains unverified.

## T0.4 YouTube extraction

- Eleven non-Short watch-page fixtures returned non-empty titles and descriptions via the re-fetched watch-page strategy (11/11).
- Seven fixtures had chapterRenderer entries. Other supported fixtures had no extracted chapters.
- The matrix includes a Hinglish-title video, a live-stream title, and a Short URL. The Short was explicitly rejected and reported as `unsupported-short-expected`.
- The description-timestamp fallback is covered by a passing unit test, but no actual description-only page with no page chapters was verified. Premiere and a specifically identified auto-chapter fixture remain unverified.
- Six YouTube unit tests pass; collection output logs strategy and chapter count per URL.

## Still open

- Authentic retrieval hit@5/MRR using pages the user read and queries written from memory; the available provisional seed-set evaluation is complete and fails the technical gate.
- Text-fragment behavior in Firefox and Zen.
- Firefox/Zen embedding throughput, offline execution, CSP, and heavy-page jank.
- Browser runtime behavior of the PDF extension spike.
- YouTube's missing edge-case videos.
- Market comparison requires the human iLinkVault/Memex/Chrome checks.

## Stage 0 continuation checks (2026-11-28)

- Re-ran retrieval unit tests: 4 passed. Re-ran YouTube tests: 1 suite passed (6 assertions inside the suite). Re-ran the PDF extension tests, TypeScript compilation, and Firefox MV2 build successfully. PDF `web-ext lint`: 0 errors, 13 warnings. Re-ran embedding TypeScript compilation and Firefox MV2 build; embedding `web-ext lint`: 0 errors, 5 warnings. Warnings are documented in the stage report; no warning was suppressed.
- Reviewed current Mozilla Extension Workshop documentation. It documents Firefox MV2/MV3 distribution paths, MV2 host permissions in `permissions`, and event-driven background pages for Firefox; current details do not establish this spike's exact AMO acceptance or persistence/runtime behavior. Sources: [Distribute Manifest V2 and V3 extensions](https://extensionworkshop.com/documentation/publish/distribute-manifest-versions/), [Manifest V3 migration guide](https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/).
- `Document.fragmentDirective` is documented by MDN as the feature-detection interface for text fragments. A Zen headless attempt was blocked by runtime/profile errors in this environment, so Firefox/Zen support was not claimed as experimentally verified. Source: [MDN FragmentDirective](https://developer.mozilla.org/en-US/docs/Web/API/FragmentDirective).
- Current Google documentation says Chrome offers AI-powered natural-language history search over locally stored page content when enabled, with documented region/language constraints; Gemini in Chrome can also search history under account and sync requirements. This is a competitive overlap and is recorded with sources in `docs/market-notes.md`.
- The target-browser checks remain open: no successful Zen/Firefox runtime for embeddings or PDFs, no heavy-page scroll/jank or memory measure, and no text-fragment runtime evidence. Zen 1.24.2b is installed; Firefox is not found on PATH. Attempts to run Zen headless did not complete due profile/runtime errors and sandbox restrictions.
- Owner-owned inputs and market checks are still absent. The provisional retrieval evaluation remains a technical fail and cannot satisfy T0.1 by substituting public seed URLs.

## Stage 5 implementation checks (2026-11-28)

- Mozilla documents that `webRequest.onHeadersReceived` supplies response headers when the listener asks for `responseHeaders`; no `webRequestBlocking` permission is needed for passive observation. This supports the Stage 5 content-type detector. [Mozilla onHeadersReceived documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/webRequest/onHeadersReceived).
- PDF.js documents `getDocument()` returning a loading task with a `promise` and a `destroy()` method. The parser uses this lifecycle with a bundled worker. [PDF.js examples](https://mozilla.github.io/pdf.js/examples/index.html), [PDFDocumentLoadingTask API](https://mozilla.github.io/pdf.js/api/draft/module-pdfjsLib-PDFDocumentLoadingTask.html).
- The pinned npm versions are `pdfjs-dist@6.5.438` (published 2026-11-01), `@huggingface/transformers@4.3.2` (2026-10-27), and `onnxruntime-web@1.31.1` (2026-10-26), all older than 14 days at selection.

## Stage 2 Zen embedding runtime (2026-12-04)

- Inspection of the pinned Transformers.js 4.3.2 source showed that `env.useWasmCache` defaults on when browser cache or filesystem support is available. With both local `wasmPaths` configured, the cache path converts the ONNX `.mjs` factory to a `blob:` URL. That dynamic import fails under the extension's strict CSP.
- The embedding worker now disables only Transformers.js WASM factory caching and keeps the `.mjs` and `.wasm` paths on the extension origin. It does not relax CSP or enable remote models.
- In an isolated Zen 1.24.2b profile, a focused local fixture capture produced one indexed document and four chunks; all four chunk records had vectors. This confirms packaged local-model inference and passage indexing after the fix.
- The hybrid-search UI query, real-site capture rate, and performance remain unverified. Stage 0 retrieval measurements remain failed and waived; this runtime check does not change them.

# Stage 0 report

## Result: NO-GO / INCOMPLETE

Stage 0 is not complete and does not authorize Stage 1. The supplied retrieval URLs and queries are provisional rather than confirmed pages the user has read and memory-written queries. Human market checks and a final go/no-go are also outstanding. The work below records measured technical evidence without treating provisional inputs as a passed gate.

## Pass/fail table

| Task                    | Status                                          | Evidence / blocker                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T0.1 Retrieval          | TECHNICAL GATE FAIL; acceptance not established | Corrected page-level fusion and full-list MRR evaluated the available 26 of 30 provisional pages. Hybrid hit@5 was 9/13 scorable queries (MRR 0.6024); two expected pages were absent. Corpus and query provenance/coverage remain provisional. Details below.                                                                                                           |
| T0.2 Embeddings         | PARTIAL                                         | 20-text cosine check passed (minimum 0.99604); 200 synthetic chunks measured 3.37 chunks/s; offline browser test succeeded after bundling ONNX MJS/WASM. Heavy-page jank and target Firefox/Zen runtime, CSP, and memory checks remain.                                                                                                                                  |
| T0.3 PDF fetch/parse    | PARTIAL                                         | Node-based tests parsed arXiv and 297-page PDFs, flagged a scanned PDF as `no-text`, and rejected HTTP 403 and an HTML redirect. The separate WXT Firefox MV2 extension spike passed four guard tests, TypeScript checking, build, and lint with zero errors; live browser runtime acceptance remains unverified.                                                        |
| T0.4 YouTube breadth    | PARTIAL                                         | Eleven non-Short fixtures returned titles and descriptions; the Short was explicitly rejected. Real description-timestamps-only and specifically identified auto-chapter cases remain unverified.                                                                                                                                                                        |
| T0.5 Platform decisions | PARTIAL                                         | ADR-001 through ADR-004 exist. Current Mozilla docs were reviewed; exact AMO acceptance, target-browser worker/CSP behavior, and Firefox/Zen text-fragment runtime behavior remain unverified.                                                                                                                                                                           |
| T0.6 Market re-check    | PARTIAL; owner checks outstanding               | Public product pages and current Google documentation were reviewed. Chrome now documents AI-powered natural-language history search in supported configurations, a material competitive overlap. iLinkVault hands-on queries, the intended Memex product's negative reviews, Chrome availability in Yash's profile/region, and the owner's go/no-go remain outstanding. |

## Measured environment

- AMD Ryzen 7 7445HS, 12 logical CPUs
- 14 GiB physical memory; 29 GiB swap
- Linux x86_64
- Node v26.13.1
- npm 11.20.0
- Python 3.14.8
- Zen 1.24.2b is installed; Firefox was not found on PATH.

Environment values do not substitute for target-browser runtime measurements.

## T0.1 retrieval provenance

The supplied input set contains 30 candidate URLs and 15 provisional query-to-source mappings. It does not establish that the pages were actually read by the user, that queries were written from memory before reopening pages, or that captured pages cover the query topics. Do not treat this evaluation as user-authored query evidence or confirmed content coverage.

The T0.1 harness now pins Python dependencies and the model revision, defaults to offline model loading, prints JSON results per query and a summary, validates that every expected-source fragment maps to exactly one supplied URL, and reports missing corpus pages. It chunks at 180 words with 40 overlap and title prefix, uses `BAAI/bge-small-en-v1.5` revision `5c38ec7c405ec4b44b94cc5a9bb96e735b38267a` with the PRD query prefix, ranks pages by their best chunk score for dense and BM25, and performs RRF over each system's top 50 pages (k=60). MRR uses the first relevant page across the complete page ranking, not just top five.

| Metric                  |        Hybrid |          Dense |          BM25 |
| ----------------------- | ------------: | -------------: | ------------: |
| hit@5                   | 9/13 scorable | 10/13 scorable | 7/13 scorable |
| MRR (full page ranking) |        0.6024 |         0.6901 |        0.5838 |

Only 26 corpus pages are present for 30 seed URLs. The four absent seed captures are URLs 007, 014, 017 and 019; W03 (EFF) and W06 (scikit-learn) have no expected page in the corpus and are marked unscorable, not counted as retrieval misses. W08 remains scorable via its CISA expected page, while its OWASP alternative is absent. MRR and hit@5 therefore use 13 queries and the gate cannot be counted as a pass. For the 13 scorable queries, the hybrid first-relevant page ranks were:

| Query | Hybrid rank | Dense rank | BM25 rank |
| ----- | ----------: | ---------: | --------: |
| W01   |           1 |          1 |         1 |
| W02   |           1 |          1 |         1 |
| W03   |           — |          — |         — |
| W04   |           1 |          1 |         1 |
| W05   |           1 |          1 |         1 |
| W06   |           — |          — |         — |
| W07   |           1 |          1 |         1 |
| W08   |           1 |          1 |         1 |
| W09   |           4 |          2 |        11 |
| W10   |          11 |          1 |        24 |
| W11   |           6 |          6 |         6 |
| W12   |          12 |         17 |         8 |
| W13   |           1 |          1 |         1 |
| W14   |          25 |         22 |        25 |
| W15   |           5 |          5 |         8 |

The technical gate is **not passed**: fewer than 30 pages are captured, hybrid has fewer than 10 relevant pages in the top five, dense has more hit@5 than hybrid, and two queries have no indexed expected source. Acceptance remains unvalidated regardless of these provisional technical scores.

### Fetch/corpus execution check

The earlier fetch output with 26 `ok` statuses and zero words came from an over-escaped word regex (`r"\\w+"`), which matches literal backslash sequences rather than words. The implementation is corrected to `re.findall(r"\w+", text)` and the corrected helper is covered by a unit test (`Climate-change 2026: causes and effects.` -> 6 words). Recounting the persisted corpus confirms 30 seed URLs, 26 valid page JSONs with non-empty text, 10,674 extracted words total (min 10, max 1,473), and no zero-word pages. In the latest fetch execution, 26 were reused from cache and the same four requests failed (Nature, scikit-learn, EFF, OWASP); missing pages have not been fabricated or counted as extracted.

Expected-source coverage is URL presence only, not confirmation that extracted content answers a query: 14 of 17 supplied source mappings are present in the corpus. Thirteen of 15 queries have at least one expected page available; W03 (EFF) and W06 (scikit-learn) have none. W08 remains scorable via CISA; its additional OWASP mapping is absent. All queries and source mappings remain provisional, and no user-reading provenance is claimed.

## T0.2 embedding evidence

- WXT 0.21.5 generated a Firefox MV2 build; Transformers.js 3.8.1 used the pinned `bge-small-en-v1.5` model revision `ea104dacec62c0de699686887e3f920caeb4f3e3`.
- The Python CLS-normalized references and browser q8 output covered 20 texts of 384 dimensions. Minimum cosine was 0.99604 and mean cosine was 0.99706 (threshold 0.97 passed).
- 200 synthetic 180-word chunks took 59.33 seconds (3.37 chunks/s) in the integrated browser test environment. This is not a Firefox/Zen throughput result.
- After bundling ONNX Runtime's `.mjs` and `.wasm` assets locally, the network-blocked test succeeded with no external HTTPS requests observed.
- Heavy-page scrolling/jank, worker memory, and actual target-browser CSP/WASM behavior remain unverified.

## T0.3 PDF evidence

- NASA Systems Engineering Handbook: 3,773,440 bytes, 297 pages, 794,445 text characters; about 1,770 ms total / 6 ms per page.
- arXiv paper: 15 pages / 38,804 characters.
- NASA NTRS paper PDF03: 7 pages / 34,208 characters.
- OCRmyPDF scanned fixture: 1 page / 0 extracted text characters; classified `no-text`.
- HTTP 403 fixture was rejected; redirect to `https://example.com/` ended as `text/html` and was rejected before parsing.
- Other candidates failed to fetch (one DNS/network failure and two 404s). Some parsed files emitted missing-font warnings.
- These are Node-fetch/parser results, distinct from the browser-extension implementation and its not-yet-run browser runtime test.
- A separate WXT Firefox MV2 extension spike now implements background fetch and pdf.js parsing, with HTTPS fixture-host restrictions, redirect handling, PDF type/signature checks, a 50 MiB cap, and a 60-second timeout. Its four tests, TypeScript check, Firefox MV2 build (2.55 MB), and `web-ext lint` completed successfully; lint reported 0 errors and 13 warnings, mostly from bundled pdf.js and the declared Firefox minimum version. No actual Zen/Firefox browser runtime test has been completed.

## T0.4 YouTube evidence

- Eleven non-Short watch-page fixtures returned non-empty title and description metadata (11/11) using the re-fetched watch-page strategy.
- Seven exposed chapterRenderer entries. Other supported fixtures had no extracted chapters.
- The set includes a Hinglish-title video, a live-stream title, and one Short. The Short was rejected as `unsupported-short-expected`.
- The description-timestamp fallback is covered by a passing unit test, but no real description-only page with no page chapters was verified. Premiere behavior and a specifically identified auto-chapter fixture remain unverified.
- Six unit tests pass; the collector logs extraction strategy and chapter count per URL.

## Human checkpoint and decision

Do not proceed to Stage 1 until the PRD's gate is resolved. Required user-owned evidence remains:

1. About 30 article-like pages actually read by the user and 15 vague queries written from memory before reopening those pages.
2. Human market checks: install iLinkVault and run 5–10 vague queries; review Memex negative reviews; check Chrome's native history search.
3. Firefox/Zen text-fragment behavior and any target-browser checks not covered by the remaining spike work.
4. An explicit human go/no-go based on the completed report.

## Demo-only rerun (2026-11-30)

Using the existing Stage 0 seed input sets as demo data, the local rerun reproduced the same retrieval result: the 26-page corpus scored hybrid hit@5 9/13 and MRR 0.6023776223776224; dense-only scored 10/13 and 0.6900726724256135; BM25-only scored 7/13 and 0.5837878787878789. The technical gate remains failed and acceptance remains unvalidated because the data is provisional rather than Yash's confirmed reading history and memory-written queries.

Additional demo reruns passed: the repository unit suite has 14 test files / 32 tests passing, and the YouTube spike has 6/6 tests passing. The PDF fixture run extracted text from 10 of 13 text/edge fixtures (including 297-page and 15-page documents); it also confirmed one 403, one redirect to HTML, one 404 pair, one DNS/fetch error, and one scanned/no-text PDF. The embedding spike compiled and built an MV2 Firefox demo with bundled WASM/model assets; `web-ext lint` reported 0 errors and 5 existing warnings.

This rerun is evidence about the demo pipeline only. It does not satisfy T0.1 acceptance, target-browser runtime verification, or T0.6 human market checks.

## Retrieval-tuning guide follow-up (2026-11-30)

Added `spikes/retrieval/tune.py`, a local-only E0/E1-E5 runner that accepts user-supplied JSON/JSONL query sets and corpus folders, emits retrieval metrics and paired-bootstrap MRR deltas, and writes a local CSV. It loads only the pinned model revision from the existing cache; model download is disabled. No external AI API or model service is used. No browser-history export, user query authoring, or personal data was performed.

A diagnostic run on the existing provisional inputs evaluated 24 pages (the runner omits pages below 50 words) and 12 scorable queries. Dense-only reached MRR 0.7438 and hit@5 10/12. The strongest tested E1-E5 variant was no-title-prefix chunking at MRR 0.7845 (delta +0.0407; paired-bootstrap 95% CI [-0.0095, +0.1288]); its CI includes zero. No candidate meets the guide's adoption rule. This result is not comparable to the earlier 26-page, 13-query run because this runner applies the guide's 50-word page filter, and remains provisional regardless.

The guide's real-history distractor corpus, owner-written 30-query dev set, cross-check split, and one-time 15-query test set are still outstanding. Do not use this smoke run to change production ranking or claim the tuning gate passed. The guide's later E6-E8 steps remain conditional on authentic tuning evidence; no external model/API experiment was run.

## Continuation verification (2026-11-28)

- Retrieval unit tests: 4 passed.
- YouTube test suite: passed (6 assertions in the test file).
- PDF extension: tests passed; TypeScript compile passed; Firefox MV2 build passed (2.55 MB); `web-ext lint` reported 0 errors and 13 warnings.
- Embedding extension: TypeScript compile passed; Firefox MV2 build passed (57.66 MB including the ignored local model); `web-ext lint` reported 0 errors and 5 warnings.
- The warnings include the configured Firefox minimum-version checks and pdf.js/ONNX bundled-code lint findings. They are recorded, not suppressed.
- Zen headless did not produce a usable runtime result in this environment (profile/runtime errors); Firefox is not installed on PATH. No successful Firefox/Zen text-fragment, embedding, PDF, CSP/WASM, memory, or heavy-page jank check is claimed.
- Current public market review is recorded in `docs/market-notes.md`. Google documents AI-powered natural-language Chrome history search using locally saved page contents when enabled, plus a Gemini-in-Chrome history-search path with account and sync requirements. This changes the competitive assessment but does not satisfy the required hands-on comparison.

### Final Stage 0 disposition: NO-GO / INCOMPLETE

The retrieval gate fails on the available provisional data (9/13 hybrid hit@5; dense scores higher at 10/13), and none of the supplied pages/queries establish the required owner reading and memory-query provenance. Browser-runtime criteria and owner market checks remain outstanding. Stage 1 is not authorized by this report. Remaining owner actions are the authentic corpus and queries, hands-on competitor checks, target-browser/runtime verification, and explicit go/no-go.

The supplied candidate URLs, third-party PDF fixtures, and public YouTube URLs are not represented as the user's own browsing or reading history.

# Stage 5 report

## Result: IMPLEMENTED CORE PATH; REAL-PDF AND BROWSER ACCEPTANCE PENDING

The Stage 5 core path now detects active PDF tabs, queues fetch jobs, fetches bounded HTTPS PDF responses with credentials, parses them in bundled pdf.js workers, stores page chunks, and records local PDFs as unsupported without reading them. The existing Stage 0 PDF spike measured parsing on public PDFs, but the new extension pipeline has not been exercised in Firefox/Zen.

## Acceptance evidence

| Requirement                                              | Result      | Evidence                                                                                                                                                                                    |
| -------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF detection and 30-second active-tab trigger           | Implemented | `src/core/browser/pdf-detection.ts` observes response headers and `.pdf` URL fallback, then queues after 30 seconds active. No live viewer test yet.                                        |
| HTTPS fetch, credentials, cap, timeout, error handling   | Implemented | `src/sources/pdf/fetch.ts` uses `credentials: include`, 50 MiB Content-Length and streaming cap, 60-second abort, PDF MIME and signature checks. 401/403/404 jobs become terminal failures. |
| PDF.js worker bundled locally                            | Implemented | `pdfjs-dist@6.5.438`; prebuild copies worker module into `public/pdfjs/` and build packages it. Extension worker does not use remote URLs.                                                  |
| Page extraction, header/footer cleanup, no-text handling | Implemented | `parser.worker.ts` extracts each page; repeated lines above 40% are removed; average under 20 chars/page becomes `no-text`; OCR is not present.                                             |
| Page chunks and locators                                 | Implemented | Up to 300 words per chunk, each chunk has `pdf-page` locator. Search deep links use `#page=N`.                                                                                              |
| Resumable fetch job                                      | Implemented | Completed download bytes are stored in IndexedDB `kv` before parsing; a recovered job can reuse these bytes without downloading again.                                                      |
| Local PDF handling                                       | Implemented | `file://` URLs become `unsupported-local` records with no file bytes or extracted text; stats exposes the count.                                                                            |
| Five real PDFs and failure-mode QA                       | Pending     | The Stage 0 spike has prior public PDF measurements, but no five-file end-to-end extension run, no current worker timings, and no Firefox/Zen results.                                      |

## Verification

- `pdfjs-dist@6.5.438` was published 2026-11-01 and exact-pinned; Mozilla API references and package age are recorded in `docs/findings.md` and `docs/decisions/dependencies.md`.
- Targeted PDF tests pass: content-type/URL detection, credentialed HTTPS fetch, MIME/signature rejection, repeated-header removal, dehyphenation, and page locators.
- `npm run check` and `npm run format:check` passed after Stage 5 and 6 edits (28 unit tests; Firefox MV2 build succeeded; `web-ext lint` returned 0 errors).

## Manual QA checklist

- [ ] Read five online PDFs, including one over 100 pages, in Firefox/Zen; confirm capture starts after at least 30 seconds active.
- [ ] Search for page 20+ content and verify the result opens with `#page=N`.
- [ ] Confirm a 403, oversized PDF, scanned PDF, corrupt file, and non-PDF redirect each produces a useful status and does not crash.
- [ ] Restart Firefox during PDF parsing and verify it does not fetch the completed download a second time.
- [ ] Open a local PDF and verify it is counted as unsupported with no content stored.
- [ ] Check large-PDF processing does not cause visible browsing jank.

## Known limitations

- No real extension PDF parsing run has been made in this environment; Stage 0's Node/browser spike evidence is not a substitute.
- The active-tab tracker does not yet expose progress to the UI or report exact failure status for every malformed PDF.
- Duplicate same-URL/size skip and storage backpressure are not implemented.
- PDF result highlighting is not tested; the deep link only sets `#page=N`.
- Network redirect hosts and runtime PDF.js worker behavior need target-browser audit.

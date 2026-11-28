# Stage 5 plan

## Goal

Detect online PDFs, trigger after 30 seconds of active-tab time, fetch with strict limits, parse page text locally, chunk with page locators, and record unsupported local PDFs without reading their bytes.

## Assumptions

- Use a dedicated worker for pdf.js; package its worker assets locally.
- Persist fetch and parse state in IndexedDB jobs so a browser restart resumes without redownloading completed PDFs.
- Treat the current user-provided PRD findings about built-in viewer opacity and local-file restrictions as established; do not inject into the viewer or read local paths.
- Keep OCR disabled.

## Risks

- The five real PDF files and live Firefox/Zen viewer behavior are unavailable for manual acceptance.
- pdf.js dependencies increase the already 65.56 MB package and need source-package verification.
- Content-type detection behavior and built-in viewer URL shapes must be verified with Mozilla docs or an experiment and recorded in findings.

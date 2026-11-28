# Extension permissions

The Firefox MV2 permission set below supports the implemented capture and search flows. Host access is requested for all HTTP and HTTPS sites because passive page metadata capture is the product's core input. Private windows and sensitive pages are filtered in source; live browser validation remains open. No permission grants access to local files.

| Permission                  | Reason                                                                                                       | Stage 1 use                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `unlimitedStorage`          | IndexedDB stores captured page text, chunks, vectors, and resumable jobs beyond the normal per-origin quota. | Used by the local database.                      |
| `tabs`                      | Read tab URL/title for open-tabs indexing and navigation context; open search results in tabs.               | Used by browser tab helpers and UI.              |
| `idle`                      | Schedule embedding and PDF parsing only while the user is idle, as specified in PRD §5.6.                    | Used by background schedulers.                   |
| `webRequest`                | Observe response headers to detect online PDF documents for the Stage 5 source, as specified in PRD §5.8.    | Used by PDF detection.                           |
| `http://*/*`, `https://*/*` | Inject content scripts on visited web pages for eligible page and YouTube metadata capture.                  | Used by capture content scripts and PDF fetches. |

These permissions permit access to visited pages, so privacy filters, pause controls, deletion, and local-only behavior are required product controls. No browser `storage` permission is declared because settings and indexed data use IndexedDB. No `webNavigation` permission is declared; SPA URL changes are detected by content-script polling and page events. Target-browser validation is still required.

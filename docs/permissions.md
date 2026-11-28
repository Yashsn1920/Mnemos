# Extension permissions

Stage 1 uses the Firefox MV2 permission model. Host access is requested for all HTTP and HTTPS sites because passive page metadata capture is the product's core input; private windows and sensitive pages are filtered in later stages. No permission grants access to local files or private browsing contexts.

| Permission                  | Reason                                                                                                                                                        | Stage 1 use                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `storage`                   | Firefox extension settings and small preferences; settings are versioned in IndexedDB, while browser storage remains available for browser-level preferences. | Declared; no browser storage API is called by the stub.     |
| `unlimitedStorage`          | IndexedDB must hold page text and chunk vectors without the normal per-origin quota limiting the intended local index.                                        | Declared; only stub documents are stored.                   |
| `tabs`                      | Read tab URL/title for the later open-tabs indexing flow and navigation context.                                                                              | Content sender metadata is checked; no tab enumeration yet. |
| `idle`                      | Schedule embedding work only while the user is idle, as specified in PRD §5.6.                                                                                | Declared; queue scheduling is added in Stage 3.             |
| `webNavigation`             | Detect SPA history-state updates and reset capture state, as specified in PRD §5.4.                                                                           | Declared; listener is added in Stage 2.                     |
| `webRequest`                | Detect online PDF content types for the Stage 5 PDF source, as specified in PRD §5.8.                                                                         | Declared; listener is added in Stage 5.                     |
| `http://*/*`, `https://*/*` | Inject the lightweight content script on pages the user visits so later stages can capture only eligible pages.                                               | Used for the Stage 1 title/URL smoke stub.                  |

These permissions permit access to visited pages, so privacy filters, pause controls, deletion, and local-only behavior are required product controls in later stages. Stage 1 does not fetch page contents or transmit data to any remote service.

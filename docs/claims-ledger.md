# Claims ledger (Stage 4 draft)

| Claim                                                                       | Evidence                                                                                             | Status                                                        |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Mnemos stores captured content in local IndexedDB.                          | `src/core/storage/database.ts`; no sync subsystem exists.                                            | Code evidence; runtime audit pending.                         |
| Mnemos does not generate answers or summaries.                              | Search returns passages from stored chunks in `src/core/search/`.                                    | Supported by current implementation.                          |
| Capture can be paused globally.                                             | `settings.paused` checked by background before ingest; popup toggle uses `settings/set`.             | Automated path implemented; live browser test pending.        |
| Delete all clears every indexed record.                                     | `deleteAll()` clears docs, chunks, jobs, settings, blocklist, and kv; `tests/core/controls.test.ts`. | Automated test pending rerun; manual IndexedDB check pending. |
| Private windows are never recorded.                                         | Content sender's `tab.incognito` is checked by the background.                                       | Browser behavior not verified; do not publish yet.            |
| Passive capture requires dwell, scroll, and a minimum extracted word count. | `src/core/capture/dwell.ts` and `entrypoints/content.ts`.                                            | Automated primitive tests; browser acceptance pending.        |

Remove or rewrite any claim whose evidence changes before release. This ledger is not final.

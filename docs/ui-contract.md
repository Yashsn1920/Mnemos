# Mnemos functional UI contract (Stage 4 draft)

The extension UI talks to the background through Zod-validated messages declared in `src/core/messaging/protocol.ts`. Only extension-origin senders may call the control and search APIs. Messages return `invalid-message`, `forbidden`, or `handler-error` on validation, sender, or handler failures.

## Services

| Message                 | Request                 | Response                                                          | Notes                                                                       |
| ----------------------- | ----------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `search/hybrid`         | `{ query: string }`     | `{ results: [{ title, url, deepLink, domain, passage, score }] }` | Currently unfiltered, one best passage per document.                        |
| `search/lexical`        | `{ query: string }`     | `{ results: [{ title, url, domain, passage, score }] }`           | Development search/debug service.                                           |
| `settings/get`          | `{}`                    | `{ settings }`                                                    | Returns global pause and capture thresholds.                                |
| `settings/set`          | `{ paused?, capture? }` | `{ settings }`                                                    | Only supplied fields are changed.                                           |
| `control/stats`         | `{}`                    | `{ docs, chunks, embeddedChunks, byType, paused }`                | Storage byte estimate and indexing progress events are not implemented.     |
| `control/get-blocklist` | `{}`                    | `{ entries: [{ host, enabled, reason?, createdAt }] }`            | Default protected host list is enforced in capture code.                    |
| `control/set-blocklist` | `{ entries }`           | `{ saved }`                                                       | Replaces editable entries.                                                  |
| `control/pause-site`    | `{ host, paused }`      | `{ paused }`                                                      | Stored as an enabled host entry.                                            |
| `control/delete-doc`    | `{ id }`                | `{ deleted }`                                                     | Removes document, chunks, and associated jobs; rebuilds lexical index.      |
| `control/delete-domain` | `{ host }`              | `{ deleted }`                                                     | Removes the host and subdomains.                                            |
| `control/delete-all`    | `{ confirm: true }`     | `{ deleted: true }`                                               | Clears every IndexedDB store and the in-memory vector matrix.               |
| `control/export`        | `{}`                    | `{ json }`                                                        | JSON export capped at 10 MB. Larger exports return `handler-error`.         |
| `result/open`           | `{ url }`               | `{ opened: true }`                                                | Opens only HTTP or HTTPS URLs.                                              |
| `index/open-tabs`       | `{}`                    | `{ accepted, skipped }`                                           | Processes at most two tabs concurrently; progress events are not broadcast. |

## Events

No UI progress events are implemented yet. The embedding queue persists batch progress in each job record, but the background does not broadcast it.

## States for PRD 2

- First run and empty index.
- Search loading, results, no results, and search error.
- Capture paused and capture active.
- Embedding/indexing progress (currently not surfaced).
- Web, PDF, and YouTube result types (only web capture exists at this point).
- Blocklist empty, populated, and update error.
- Delete-all confirmation and completion.
- Export success and the 10 MB size-limit failure.
- Storage warning and unsupported/no-text documents (not implemented yet).

This is a draft contract. Stage 4 remains incomplete until open-tabs indexing, full settings/blocklist UI, event definitions, browser QA, and acceptance checks are completed.

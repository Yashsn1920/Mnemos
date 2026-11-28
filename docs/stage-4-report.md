# Stage 4 report

## Result: CORE CONTROLS AND UNSTYLED SHELLS IMPLEMENTED; ACCEPTANCE INCOMPLETE

Implemented local pause/settings, blocklist CRUD and per-site pause records, deletion, export, stats, result URL validation, open-tabs indexing, search/popup/options shells, and the initial UI and claims documents. The Stage 1 debug page and stub capture path are removed. The PRD requires more verification and completeness than the available evidence supports, so Stage 4 is not marked passed.

## Acceptance evidence

| Requirement                                 | Result                 | Evidence                                                                                                                                                                                                                          |
| ------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pause/resume, blocklist and delete services | Implemented            | `src/core/privacy/controls.ts`, typed messages, and `tests/core/controls.test.ts`. Background rejects capture while globally paused and checks enabled custom blocklist hosts.                                                    |
| Delete-all and restart proof                | Partial                | Automated test asserts all six IndexedDB stores are empty. No Firefox devtools manual inspection or restart test yet.                                                                                                             |
| JSON export                                 | Implemented with limit | Serializes docs/chunks; response is capped at 10 MB. Larger data returns a handler error, so the acceptance requirement for every index size is not met.                                                                          |
| Stats                                       | Partial                | Document, chunk, vector, type counts and pause state. Storage bytes and progress events are missing.                                                                                                                              |
| Open-tabs indexing                          | Partial                | At most two concurrent extractions; private tabs, unsupported schemes, password pages, blocklisted paths and short articles are filtered. Job persistence and progress events are not implemented, and 20-tab live QA is pending. |
| Functional UI shells                        | Partial                | Search, popup and options are semantic unstyled pages. Search, pause, open-tabs, blocklist add, export and delete-all actions are wired. Full blocklist editing, threshold settings and per-item/domain deletion UI remain.       |
| Safe result opening                         | Implemented            | `openHttpUrl` rejects non-HTTP(S) schemes; unit tests cover `javascript:` and extension URLs.                                                                                                                                     |
| UI contract and claims ledger               | Drafted                | `docs/ui-contract.md` and `docs/claims-ledger.md` identify absent events and unverified claims.                                                                                                                                   |

## Verification

- `npm run check` — lint, TypeScript, 21 unit tests, Firefox MV2 production build, and `web-ext lint` all completed; `web-ext lint` had 0 errors and 7 dependency/bundle warnings in the final check.
- The Android minimum is declared separately as Firefox 142. The current `web-ext` warnings are mapped in `docs/audits/security-review.md`; they originate in bundled dependencies and detached-document parsing.
- Production bundle includes search, popup, options, embedding worker, local model, and separate ONNX WASM files.

## Manual QA checklist

- [ ] Pause capture from the popup and confirm an already-open tab stops being indexed within one second.
- [ ] Add a host to the blocklist and confirm passive and open-tabs indexing both skip it.
- [ ] Open 20 eligible tabs and check the accepted/skipped counts and that no more than two are processed concurrently.
- [ ] Delete one page and a domain; verify chunks, vectors, and search index no longer return them.
- [ ] Export data and validate the downloaded JSON; check the size-limit behavior.
- [ ] Delete all data, inspect all IndexedDB stores, restart Firefox, and confirm they remain empty.
- [ ] Check `result/open` cannot navigate to a `javascript:` URL.

## Known limitations

- Stage 2/3 human gates remain pending, including the failed Stage 0 retrieval quality gate.
- Open-tabs work is not persisted as resumable jobs, and no progress events are broadcast.
- `deleteAll` clears settings and editable blocklist along with indexed data; a later first request restores default settings.
- Export is capped at 10 MB because the current service transports JSON through a validated message.
- No Firefox/Zen manual checks were available in this run.

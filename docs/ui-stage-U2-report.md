# UI Stage U2 report

The Search page now uses the shared theme, populates counters from `control/stats`, restores the query from `#q=`, debounces searches, ignores stale responses, uses text-only DOM rendering, exposes a polite live region, supports `/`, Escape, arrow navigation, and Enter opening, displays paused state, and offers open-tab indexing for an empty library.

The service contract currently omits type, locator, doc id, date, filters, and result pagination from the UI response. The integrated page therefore shows only supported title, passage, and domain data and does not display type/locator badges, filter controls, forget actions, or “show more”. CR-8 records the required API extension. Mock screenshots use fictional full-type fixtures. Search error retry and zero-results states are implemented.

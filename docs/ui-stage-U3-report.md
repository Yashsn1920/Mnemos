# UI Stage U3 report

The 360 px popup has pause state/toggle, counters, quick search forwarding, open-tab indexing completion counts, and links to search/settings. It does not wait on search before its initial markup appears. The PRD's page-specific status and site pause blocks remain hidden because CR-2/current-page status is not available. Progress while the popup is closed is not available because the contract has no progress events. Toolbar badge synchronization and browser first-paint timing were not verified in Firefox/Zen.

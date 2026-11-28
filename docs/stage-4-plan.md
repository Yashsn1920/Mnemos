# Stage 4 plan

## Goal

Implement persistent privacy controls and CRUD services, export/stats/open-result behavior, index-open-tabs, functional unstyled UI shells, and the designer-facing contract.

## Assumptions

- Continue despite pending Stage 2/3 human gates, as explicitly requested by the owner. Preserve those unresolved acceptance items in reports.
- Keep all indexing and user data in IndexedDB. No generated answers or remote requests are introduced.
- UI pages call validated extension messages only; untrusted content is inserted with `textContent`.
- Do not claim the UI shells replace a designed product experience.

## Risks

- Search worker and DB repair still require target-browser verification.
- Firefox tab scripting support and live private-window behavior need browser checks.
- Stage 4 delete-all must also clear in-memory vector cache and lexical persistence.

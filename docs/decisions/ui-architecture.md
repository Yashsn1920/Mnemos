# UI architecture decision

The UI keeps the current WXT entrypoints and uses native DOM APIs with strict TypeScript. Shared layout and styles live under `src/ui`; all page content sourced from the index is assigned with `textContent` or safe DOM attributes. The UI service boundary is the existing `messageClient` in `src/core/messaging/client.ts`. No UI module reads IndexedDB or calls capture internals.

Preact was a proposed default in PRD 2 §8, not a fixed requirement. Plain TypeScript avoids a new runtime dependency and matches the small existing pages. The mock harness is standalone HTML/JS and does not ship in the extension.

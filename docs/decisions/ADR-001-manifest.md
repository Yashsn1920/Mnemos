# ADR-001: Firefox manifest version

Status: Proposed pending Stage 0 evidence.

## Context
The verified experiments used MV2. The PRD requires a Firefox-first build and resumable persistent background work.

## Decision
Default to MV2 for Firefox until the Stage 0 AMO and host-permission checks complete. MV2 remains the least assumption-heavy choice given F1-F8.

## Evidence still required
- Host-permission prompt behavior.
- Persistent background behavior.
- webRequest content-type detection.
- AMO acceptance for MV2 in the target Firefox versions.

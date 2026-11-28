# Stage 8 plan

## Goal

Prepare reproducible Firefox packaging, source submission materials, manifest facts, release documentation, changelog, and a tag-triggered release workflow.

## Assumptions

- Prepare artifacts only; do not upload or publish to AMO or create a public release.
- Use Mozilla's current Extension Workshop documentation for source submission, package size, and data-collection metadata.
- Release copy may state only claims supported by the claims ledger; the ledger is still draft because target-browser audits remain pending.
- Keep downloaded model weights and generated build output out of Git while ensuring build instructions fetch the pinned model and copy pinned ONNX/pdf.js runtime files.

## Risks

- The current 68.45 MB unpacked build and clean-source archive have not been validated by AMO.
- Browser/manual acceptance and two-week dogfood remain open, so release docs must disclose the prototype limits.
- A clean machine build needs network access for npm/model setup; runtime remains local.

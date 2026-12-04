# Stage 8 plan

## Goal

Prepare reproducible Firefox packaging, source submission materials, manifest facts, release documentation, changelog, and a tag-triggered release workflow. Also make the marketing site's download option serve a locally generated unsigned Firefox testing archive without publishing a release.

## Assumptions

- Prepare artifacts only; do not upload or publish to AMO or create a public release.
- Generate the website's testing archive from the same `.output/firefox-mv2` build, before the Next.js dev/build step; keep the generated binary out of Git.
- Label the archive as unsigned and for temporary testing only. It is not a signed, generally installable Firefox release.
- The marketing site remains a static/local presentation surface and must not connect to extension IndexedDB or transmit browsing data.
- Use Mozilla's current Extension Workshop documentation for source submission, package size, and data-collection metadata.
- Release copy may state only claims supported by the claims ledger; the ledger is still draft because target-browser audits remain pending.
- Keep downloaded model weights and generated build output out of Git while ensuring build instructions fetch the pinned model and copy pinned ONNX/pdf.js runtime files.

## Risks

- The current 68.45 MB unpacked build and clean-source archive have not been validated by AMO.
- Browser/manual acceptance and two-week dogfood remain open, so release docs must disclose the prototype limits.
- A clean machine build needs network access for npm/model setup; runtime remains local.
- A static site build must generate the download file before export; otherwise the download button would point to a missing asset.
- The testing archive is not an AMO-signed package; shipping it as a production release would mislead users and remains out of scope.

## Work and evidence

- Use the existing pinned `web-ext` tool to package the production build into `next-app/public/downloads/`.
- Wire the current Next.js download option to the generated archive and explain its temporary-install status.
- Verify ZIP integrity, that the Next.js build includes the file, and that the local download route serves it.

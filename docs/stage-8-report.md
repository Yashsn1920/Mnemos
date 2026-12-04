# Stage 8 report

## Result: TESTING PACKAGE AND SITE DOWNLOAD PREPARED; RELEASE NOT READY OR SUBMITTED

Prepared reproducible build instructions, an unreleased changelog, metadata draft, and a tag-triggered CI release workflow. `npm run package:extension` builds the Firefox MV2 extension and writes an unsigned testing ZIP to `next-app/public/downloads/`; the Next.js download option serves this archive and explains temporary installation. Chromium remains unavailable. The marketing site does not connect to extension storage or transmit browsing data. The workflow creates artifacts only; it does not upload to AMO. No signing credentials or public release action are configured.

The extension archive passed ZIP integrity validation at approximately 32 MB; the current unpacked Firefox build measured 68.65 MB. The archive is unsigned and has not been submitted to or validated by AMO. Mozilla's current source submission guidance requires the exact source for minified/bundled submissions and build instructions, and documents a 200 MB maximum for add-on and source archives. References: [Submitting an add-on](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/), [Source code submission](https://www.extensionworkshop.com/documentation/publish/source-code-submission/), [Temporary installation in Firefox](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/).

The Next.js app's lint, typecheck, unit tests (5/5), and production build passed. Its dev server and ZIP download returned HTTP 200; the generated ZIP passed integrity validation.

The current manifest declares no data collection (`required: ["none"]`). Mozilla's built-in consent guidance and Android compatibility must be reconciled against the chosen minimum version before release: [Firefox built-in consent for data collection](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/). The listing ID remains a placeholder.

## Remaining release gates

- Stage 0 retrieval gate remains failed and waived, not passed.
- Stage 7 dogfood, target-browser, security, privacy, performance, and quality evidence is outstanding.
- Stage 8 final metadata, privacy policy, screenshots, signed package, and AMO submission are incomplete.
- The site download is for temporary developer testing only and is not an installable signed end-user release.
- No AMO upload, signing, or public release was performed.

# Network audit (procedure prepared; audit not run)

## Scope

The only intended extension-origin requests are re-fetches of an HTTPS PDF already open in a user tab and a same-URL YouTube watch-page re-fetch after a minute of playback. Model, ONNX WASM, pdf.js worker, and extension pages must load from the package. No telemetry, remote models, or Mnemos-operated servers are used.

## Reproducible procedure

1. Create a fresh Firefox profile and install the unpacked `.output/firefox-mv2` build.
2. Disable unrelated extensions and clear browser cache, then open Firefox Network Monitor with persistent logging enabled.
3. Browse one ordinary article, one online PDF, and one YouTube watch page. Wait for the capture thresholds and run one search.
4. Export or save the network log. Separate browser-originated navigation/resource requests from requests whose initiator is the extension background or worker.
5. For each extension-origin request, record URL, initiator, reason, redirect chain, and whether the user had already opened that URL.
6. Confirm model/ONNX/pdf.js assets load from `moz-extension://` URLs and that search works with the network disabled after installation.
7. Repeat in Zen. Store sanitized evidence with the audit report; remove cookies, query tokens, and personal URLs before committing.

## Result

Not run: this environment has no captured Firefox/Zen browser session or network log. No claim of zero unvisited hosts is made. Target-browser runtime and redirect-chain evidence remain required.

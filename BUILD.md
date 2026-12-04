# Reproducible Firefox build

## Requirements

- Node.js 22 or newer and npm
- Network access during setup to install exact-pinned dependencies and download the model snapshot
- Firefox for manual runtime acceptance

## Build

```sh
npm ci
npm run fetch:model
npm run check
```

`npm run fetch:model` downloads the pinned quantized model snapshot into ignored `public/models/`. `npm run build` copies ONNX Runtime and pdf.js worker files from the exact-pinned npm packages into ignored `public/` folders and creates the Firefox MV2 extension in `.output/firefox-mv2/`. No model or runtime files are fetched by the extension at runtime.

The extension archive can be created with:

```sh
npm run package:extension
```

This writes an unsigned Firefox testing ZIP to `next-app/public/downloads/` for the marketing site's download option. It is not signed for general Firefox installation. To test it, extract the ZIP, open `about:debugging` in Firefox or Zen, choose **This Firefox** → **Load Temporary Add-on**, and select the extracted `manifest.json`. Firefox removes temporary add-ons when it restarts; see Mozilla's [temporary installation guide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/).

For source review, include this repository's exact source revision, `package-lock.json`, scripts, and these build instructions. Do not include `node_modules`, `.output`, caches, or downloaded model weights in the source archive; the model is fetched from the immutable revision recorded in `scripts/fetch-model.sh`.

This describes the build process; it does not claim AMO reproducibility or target-browser acceptance. See the current limitations in `docs/stage-7-report.md` and `docs/stage-8-report.md`.

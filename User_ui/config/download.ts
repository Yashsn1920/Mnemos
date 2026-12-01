// TODO(owner): add signed builds, store listings, release notes and released version/date.
// Firefox must use an AMO-signed XPI for permanent installation. Chromium ZIP installs
// require developer mode and Load unpacked; store listing is preferred.
export const DOWNLOAD = {
  version: "0.0.0",
  updated: "YYYY-MM-DD",
  chromium: {
    label: "Get for Chromium browsers",
    storeUrl: "", // TODO(owner): Chrome Web Store listing URL
    edgeUrl: "", // TODO(owner): optional Edge Add-ons listing
    zipUrl: "", // TODO(owner): Chromium release ZIP
  },
  firefox: {
    label: "Get for Firefox browsers",
    storeUrl: "", // TODO(owner): AMO listing URL
    xpiUrl: "", // TODO(owner): signed Firefox XPI
  },
  releaseNotesUrl: "",
} as const;

export type DownloadStatus = "live" | "soon"

export type DownloadEntry = {
  url: string
  status: DownloadStatus
  testedBrowsers: string[]
}

export const downloads: {
  firefox: DownloadEntry
  chromium: DownloadEntry
  manual: { url: string; status: DownloadStatus }
} = {
  firefox: { url: "", status: "soon", testedBrowsers: ["Firefox", "Zen"] },
  chromium: { url: "", status: "soon", testedBrowsers: [] },
  manual: { url: "", status: "soon" },
}

export function isAvailable(entry: { url: string; status: DownloadStatus }) {
  return entry.status === "live" && entry.url !== ""
}

export function chromiumBrowserNames() {
  return downloads.chromium.testedBrowsers.length > 0
    ? downloads.chromium.testedBrowsers.join(", ")
    : "Brave, Edge, Chrome, Vivaldi"
}

export function browserSupportAnswer() {
  const firefoxNames = downloads.firefox.testedBrowsers.join(", ")
  return `${firefoxNames}, and Chromium-based browsers (${chromiumBrowserNames()}). Not Safari.`
}

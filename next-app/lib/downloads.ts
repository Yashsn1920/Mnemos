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
  firefox: {
    url: "/downloads/mnemos-firefox-unsigned.zip",
    status: "live",
    testedBrowsers: ["Firefox"],
  },
  chromium: { url: "", status: "soon", testedBrowsers: [] },
  manual: { url: "", status: "soon" },
}

export function isAvailable(entry: { url: string; status: DownloadStatus }) {
  return entry.status === "live" && entry.url !== ""
}

export function browserSupportAnswer() {
  const firefoxNames = downloads.firefox.testedBrowsers.join(", ")
  return `A temporary testing build is available for ${firefoxNames} only. Zen and Chromium-based browsers are not available yet. Not Safari.`
}

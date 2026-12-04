"use client"

import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { DownloadAction } from "@/components/site/download-action"
import { chromiumBrowserNames, downloads } from "@/lib/downloads"

type BrowserFamily = "firefox" | "chromium"

function recommendedBrowser(): BrowserFamily | null {
  const userAgent = navigator.userAgent
  if (/Firefox\//i.test(userAgent)) return "firefox"
  if (/(Chrome|Chromium|CriOS|Edg|OPR|Vivaldi|Brave)/i.test(userAgent)) return "chromium"
  return null
}

function RecommendedBadge({ show }: { show: boolean }) {
  if (!show) return null
  return <Badge color="chart-4">Recommended for your browser</Badge>
}

export function DownloadCards() {
  const [recommended, setRecommended] = useState<BrowserFamily | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setRecommended(recommendedBrowser()), 0)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="overflow-hidden p-0">
        <div className="flex min-h-12 items-center justify-between gap-3 border-b-2 border-border bg-chart-2 px-5 py-3">
          <p className="font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Firefox · Zen</p>
          <RecommendedBadge show={recommended === "firefox"} />
        </div>
        <div className="p-6 md:p-8">
          <h3 className="mb-3 text-2xl leading-[1.15]">Firefox and Firefox-based browsers</h3>
          <p className="mb-6 text-base leading-[1.5]">Installs from Firefox Add-ons.</p>
          <DownloadAction entry={downloads.firefox} label="Add to Firefox" variant="default" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">Works in:</span>
            {downloads.firefox.testedBrowsers.map((browser) => (
              <Badge key={browser} color="chart-4" shadow={false} className="px-2 py-0.5">
                {browser}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex min-h-12 items-center justify-between gap-3 border-b-2 border-border bg-chart-1 px-5 py-3">
          <p className="font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Chromium</p>
          <RecommendedBadge show={recommended === "chromium"} />
        </div>
        <div className="p-6 md:p-8">
          <h3 className="mb-3 text-2xl leading-[1.15]">Chromium-based browsers</h3>
          <p className="mb-6 text-base leading-[1.5]">
            Installs from the Chrome Web Store, which Brave, Edge, Vivaldi and others can use.
          </p>
          <DownloadAction entry={downloads.chromium} label="Add to Chromium browser" variant="default" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">Works in:</span>
            {downloads.chromium.testedBrowsers.length > 0 ? (
              downloads.chromium.testedBrowsers.map((browser) => (
                <Badge key={browser} color="chart-4" shadow={false} className="px-2 py-0.5">
                  {browser}
                </Badge>
              ))
            ) : (
              <span className="break-words text-sm leading-[1.5]">
                {chromiumBrowserNames()} and other Chromium browsers
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

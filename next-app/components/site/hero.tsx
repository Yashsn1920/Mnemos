import { ArrowDown, Search } from "lucide-react"
import Link from "next/link"

import { ResultCard } from "@/components/demo/result-card"
import { Window } from "@/components/demo/window"
import { Badge } from "@/components/ui/badge"
import { DownloadAction } from "@/components/site/download-action"
import { Section } from "@/components/site/section"
import { demoTabs } from "@/lib/demo-data"
import { downloads } from "@/lib/downloads"

export function Hero() {
  const knownBrowsers = [...downloads.firefox.testedBrowsers, ...downloads.chromium.testedBrowsers]

  return (
    <Section id="top" headingId="hero-title" variant="background" className="hero-pattern">
      <div className="grid items-center gap-10 md:gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap gap-2">
            <Badge color="chart-4">Free</Badge>
            <Badge color="chart-1">Local-first</Badge>
            <Badge color="chart-3">No account</Badge>
          </div>
          <h1
            id="hero-title"
            className="mb-6 max-w-[14ch] text-balance text-[clamp(2.75rem,8vw,5.5rem)] leading-none tracking-[-0.03em]"
          >
            Remember everything you{" "}
            <mark className="rounded-base border-2 border-border bg-chart-3 px-1.5 text-foreground [box-decoration-break:clone]">
              read
            </mark>
            .
          </h1>
          <p className="mb-8 max-w-[60ch] text-pretty text-[clamp(1.125rem,2vw,1.375rem)] leading-[1.5]">
            Mnemos is a free browser extension that quietly keeps the pages, PDFs and videos you read, then finds them again by what they mean. Everything stays on your device.
          </p>
          <div className="mb-4 flex flex-col gap-3 min-[640px]:flex-row min-[640px]:flex-wrap">
            <DownloadAction
              entry={downloads.firefox}
              label="Get it for Firefox"
              variant="default"
              className="w-full min-[640px]:w-auto"
            />
            <DownloadAction
              entry={downloads.chromium}
              label="Get it for Chromium browsers"
              variant="neutral"
              className="w-full min-[640px]:w-auto"
            />
          </div>
          <Link
            href="#download"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowDown aria-hidden="true" size={18} strokeWidth={2.5} />
            <span>Works in {knownBrowsers.join(", ")}. All options ↓</span>
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:rotate-[-1.5deg]">
          <Badge
            color="chart-3"
            className="absolute -right-1 -top-4 z-10 rotate-6 px-3 py-2 text-sm"
          >
            100% Local
          </Badge>
          <Window title="mnemos — search">
            <div className="space-y-4 p-4 sm:p-5">
              <label htmlFor="hero-query" className="sr-only">Sample search query</label>
              <div className="flex h-14 min-w-0 items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-4">
                <Search aria-hidden="true" size={20} strokeWidth={2.5} />
                <input
                  id="hero-query"
                  type="text"
                  readOnly
                  value="that article about why bloom filters never miss"
                  className="min-w-0 flex-1 bg-secondary-background text-sm font-medium text-foreground outline-none"
                />
              </div>
              <div className="space-y-3">
                <ResultCard result={demoTabs[0].results[0]} compact />
                <ResultCard result={demoTabs[1].results[0]} compact />
              </div>
            </div>
          </Window>
          <p className="mt-4 text-center text-sm">Illustration with sample data.</p>
        </div>
      </div>
    </Section>
  )
}

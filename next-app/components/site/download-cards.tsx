import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { DownloadAction } from "@/components/site/download-action"
import { downloads } from "@/lib/downloads"

export function DownloadCards() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="overflow-hidden p-0">
        <div className="flex min-h-12 items-center justify-between gap-3 border-b-2 border-border bg-chart-2 px-5 py-3">
          <p className="font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Firefox</p>
          <Badge color="chart-4">Temporary testing build</Badge>
        </div>
        <div className="p-6 md:p-8">
          <h3 className="mb-3 text-2xl leading-[1.15]">Firefox temporary testing build</h3>
          <p className="mb-6 text-base leading-[1.5]">
            This ZIP is unsigned and must be loaded temporarily for testing. It is not a signed end-user install and is not available on Firefox Add-ons (AMO).
          </p>
          <DownloadAction entry={downloads.firefox} label="Download unsigned Firefox testing ZIP" variant="default" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">Testing target:</span>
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
          <Badge color="chart-1">Unavailable</Badge>
        </div>
        <div className="p-6 md:p-8">
          <h3 className="mb-3 text-2xl leading-[1.15]">Chromium-based browsers</h3>
          <p className="mb-6 text-base leading-[1.5]">No Chromium build is available for testing yet.</p>
          <DownloadAction entry={downloads.chromium} label="Add to Chromium browser" variant="default" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-sm leading-[1.5]">No other browser builds are currently offered.</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

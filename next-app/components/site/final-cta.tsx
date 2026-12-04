import Link from "next/link"

import { DownloadAction } from "@/components/site/download-action"
import { Section } from "@/components/site/section"
import { downloads } from "@/lib/downloads"

export function FinalCta() {
  return (
    <Section headingId="final-cta-title" variant="main" className="text-center">
      <h2
        id="final-cta-title"
        className="mx-auto mb-8 max-w-[22ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
      >
        Stop re-googling things you already read.
      </h2>
      <div className="mb-5 flex flex-col justify-center gap-3 min-[640px]:flex-row min-[640px]:flex-wrap">
        <DownloadAction
          entry={downloads.firefox}
          label="Download Firefox testing build"
          variant="neutral"
          className="w-full min-[640px]:w-auto"
        />
        <DownloadAction
          entry={downloads.chromium}
          label="Get Chromium build"
          variant="neutral"
          className="w-full min-[640px]:w-auto"
        />
      </div>
      <Link
        href="#download"
        className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        See all download options
      </Link>
    </Section>
  )
}

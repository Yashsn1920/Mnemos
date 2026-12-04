import { AccordionItem } from "@/components/ui/accordion-item"
import { DownloadAction } from "@/components/site/download-action"
import { DownloadCards } from "@/components/site/download-cards"
import { Section } from "@/components/site/section"
import { downloads } from "@/lib/downloads"

function ManualInstall() {
  if (downloads.manual.url === "") return null

  return (
    <div className="mt-8">
      <AccordionItem id="manual-install" title="Install manually (advanced)">
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-lg font-black">Chromium</h4>
            <ol className="list-decimal space-y-2 pl-6 text-base leading-[1.6]">
              <li>Download the .zip from the releases page and unzip it.</li>
              <li>Open chrome://extensions (or brave://extensions, edge://extensions).</li>
              <li>Turn on Developer mode.</li>
              <li>Click &quot;Load unpacked&quot; and select the unzipped folder.</li>
            </ol>
          </div>
          <div>
            <h4 className="mb-3 text-lg font-black">Firefox</h4>
            <p className="max-w-[65ch] text-base leading-[1.6]">
              Regular Firefox only keeps signed extensions, so use the Firefox Add-ons button above. For testing, you can load the extension temporarily from about:debugging → This Firefox → Load Temporary Add-on.
            </p>
          </div>
          <DownloadAction entry={downloads.manual} label="View releases" variant="neutral" size="default" />
        </div>
      </AccordionItem>
    </div>
  )
}

export function DownloadSection() {
  return (
    <Section id="download" headingId="download-title" variant="yellow">
      <div className="mx-auto max-w-3xl">
        <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Download</p>
        <h2
          id="download-title"
          className="mb-4 text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
        >
          Get Mnemos. It&apos;s free.
        </h2>
        <p className="mb-10 text-base leading-[1.6] md:text-[1.0625rem]">
          Pick the family your browser belongs to. Both versions do the same thing.
        </p>
      </div>
      <DownloadCards />
      <ManualInstall />
      <p className="mt-6 text-sm leading-[1.5]">Safari isn&apos;t supported.</p>
    </Section>
  )
}

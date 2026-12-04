import { AccordionItem } from "@/components/ui/accordion-item"
import { DownloadCards } from "@/components/site/download-cards"
import { Section } from "@/components/site/section"

function TemporaryInstallGuide() {
  return (
    <div className="mt-8">
      <AccordionItem id="temporary-install" title="How to install the temporary Firefox build">
        <div className="space-y-4">
          <ol className="list-decimal space-y-2 pl-6 text-base leading-[1.6]">
            <li>Download the ZIP above and extract it.</li>
            <li>In Firefox, open <code>about:debugging</code> and select <strong>This Firefox</strong>.</li>
            <li>Select <strong>Load Temporary Add-on…</strong>, then choose <code>manifest.json</code> from the extracted folder.</li>
            <li>The temporary add-on is removed when Firefox closes or restarts. Load it again to continue testing.</li>
          </ol>
          <p className="max-w-[65ch] text-base leading-[1.6]">
            This unsigned ZIP is for temporary testing only. It is not a signed end-user install and is not listed on Firefox Add-ons (AMO).
          </p>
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
          A temporary, unsigned testing build is currently available for Firefox only.
        </p>
      </div>
      <DownloadCards />
      <TemporaryInstallGuide />
      <p className="mt-6 text-sm leading-[1.5]">Safari isn&apos;t supported.</p>
    </Section>
  )
}

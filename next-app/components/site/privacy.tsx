import { Check } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Section } from "@/components/site/section"

const staysLocal = [
  "The text of pages you read",
  "The search index built from it",
  "Your search queries",
  "PDFs and OCR results",
  "Nothing goes to an AI service",
]

export function Privacy() {
  return (
    <Section id="privacy" headingId="privacy-title" variant="main">
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Privacy</p>
          <h2
            id="privacy-title"
            className="mb-6 max-w-[19ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
          >
            Your reading history is nobody&apos;s business.
          </h2>
          <div className="max-w-[60ch] space-y-4 text-base leading-[1.6] md:text-[1.0625rem]">
            <p>
              Mnemos is built so there is nothing to trust us with. It runs in your browser, stores its index on your device, and has no server to send anything to.
            </p>
            <p>No account. No analytics on this site either.</p>
          </div>
        </div>
        <div className="space-y-5">
          <Card className="p-6 md:p-8">
            <h3 className="mb-6 text-2xl leading-[1.15]">Stays on your device</h3>
            <ul className="space-y-4">
              {staysLocal.map((item) => (
                <li key={item} className="flex items-center gap-3 text-base leading-[1.5]">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-base border-2 border-border bg-chart-4">
                    <Check aria-hidden="true" size={18} strokeWidth={2.5} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="bg-chart-3 p-5 shadow-shadow-sm">
            <h3 className="mb-2 text-xl leading-[1.15]">Check it yourself</h3>
            <p className="text-base leading-[1.5]">
              Open your browser&apos;s network inspector while you use Mnemos. You should see no requests to us.
            </p>
          </Card>
        </div>
      </div>
    </Section>
  )
}

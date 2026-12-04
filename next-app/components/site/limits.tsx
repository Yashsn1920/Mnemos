import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Section } from "@/components/site/section"

const limits = [
  {
    title: "Local PDF files.",
    body: "PDFs opened from your computer (file://) can't be read by extensions in current browsers. Online PDFs work.",
  },
  {
    title: "YouTube transcripts.",
    body: 'Mnemos captures title, description and chapters, not spoken words. Transcript search is on the "maybe later" list.',
  },
  { title: "Safari.", body: "Not supported." },
]

export function Limits() {
  return (
    <Section id="limits" headingId="limits-title" variant="white">
      <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Be warned</p>
      <h2
        id="limits-title"
        className="mb-4 max-w-[22ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
      >
        What Mnemos doesn&apos;t do (yet)
      </h2>
      <p className="mb-10 text-base leading-[1.6] md:text-[1.0625rem]">
        Better you hear it from us before installing.
      </p>
      <div className="grid gap-6 lg:grid-cols-3">
        {limits.map(({ title, body }) => (
          <Card key={title} className="p-6">
            <Badge color="chart-5" className="mb-5">Not yet</Badge>
            <h3 className="mb-3 text-2xl leading-[1.15]">{title}</h3>
            <p className="text-base leading-[1.6]">{body}</p>
          </Card>
        ))}
      </div>
    </Section>
  )
}

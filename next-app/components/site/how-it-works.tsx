import { Eye, HardDrive, Search } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Section } from "@/components/site/section"

const steps = [
  {
    number: "1",
    title: "Read.",
    body: "Browse like you always do. Mnemos notices the pages, PDFs and videos you actually spend time on.",
    Icon: Eye,
    color: "bg-main",
  },
  {
    number: "2",
    title: "It remembers.",
    body: "Text is indexed on your device so it can be searched by meaning. Nothing is uploaded.",
    Icon: HardDrive,
    color: "bg-chart-2",
  },
  {
    number: "3",
    title: "Describe it.",
    body: "Type what you remember, however fuzzy. Mnemos jumps you to the exact passage, PDF page, or video chapter.",
    Icon: Search,
    color: "bg-chart-4",
  },
]

export function HowItWorks() {
  return (
    <Section id="how" headingId="how-title" variant="background">
      <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">How it works</p>
      <h2
        id="how-title"
        className="mb-10 max-w-[22ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
      >
        Read normally. Search later.
      </h2>
      <div className="relative grid gap-6 lg:grid-cols-3">
        <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-6 hidden h-1 bg-foreground lg:block" />
        {steps.map(({ number, title, body, Icon, color }) => (
          <Card key={number} className="relative z-10 min-w-0 p-6">
            <div className="mb-6 flex items-start justify-between gap-4">
              <span className={`flex size-12 items-center justify-center rounded-base border-2 border-border text-2xl font-black ${color}`}>
                {number}
              </span>
              <Icon aria-hidden="true" size={30} strokeWidth={2.5} />
            </div>
            <h3 className="mb-3 text-2xl leading-[1.15]">{title}</h3>
            <p className="max-w-[65ch] text-base leading-[1.6]">{body}</p>
          </Card>
        ))}
      </div>
    </Section>
  )
}

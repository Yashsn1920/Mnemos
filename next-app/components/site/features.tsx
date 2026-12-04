import { Eye, FileText, ScanText, Search, ShieldCheck, Video } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Section } from "@/components/site/section"

const features = [
  {
    color: "bg-chart-1",
    label: "Capture",
    title: "Passive, not manual",
    body: "No save button, no folders, no tags. Mnemos picks up pages you genuinely read and ignores the quick bounces.",
    Icon: Eye,
  },
  {
    color: "bg-chart-2",
    label: "Search",
    title: "Search by meaning",
    body: "Describe an idea in your own words. It finds the page even if the words you typed never appear in it.",
    Icon: Search,
  },
  {
    color: "bg-chart-3",
    label: "Precision",
    title: "Exact passage, not a summary",
    body: "Mnemos doesn't write answers. It takes you to the exact passage, PDF page or video chapter you already read.",
    Icon: FileText,
  },
  {
    color: "bg-chart-4",
    label: "PDF",
    title: "PDFs, page by page",
    body: "Online PDFs are indexed per page, so results open on the right page. Scanned page? Mnemos runs OCR on the one page you linger on, not the whole file.",
    Icon: ScanText,
  },
  {
    color: "bg-chart-5",
    label: "Video",
    title: "YouTube, by chapter",
    body: "Captures the video title, description and chapters, so a fuzzy memory still points you to the right video and the right chapter.",
    Icon: Video,
  },
  {
    color: "bg-main",
    label: "Private",
    title: "On your device. Free.",
    body: "No account. No server. No AI API. Your reading history never leaves your browser.",
    Icon: ShieldCheck,
  },
]

export function Features() {
  return (
    <Section id="features" headingId="features-title" variant="white">
      <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">Features</p>
      <h2
        id="features-title"
        className="mb-10 max-w-[22ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
      >
        Small tool. Does one thing properly.
      </h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map(({ color, label, title, body, Icon }) => (
          <Card key={label} className="overflow-hidden p-0">
            <div className={`border-b-2 border-border px-5 py-3 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em] ${color}`}>
              {label}
            </div>
            <div className="p-6">
              <Icon aria-hidden="true" size={32} strokeWidth={2.5} />
              <h3 className="mb-3 mt-5 text-2xl leading-[1.15]">{title}</h3>
              <p className="text-base leading-[1.6]">{body}</p>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}

import { SearchDemo } from "@/components/demo/search-demo"
import { Section } from "@/components/site/section"

export function DemoSection() {
  return (
    <Section id="demo" headingId="demo-title" variant="background">
      <div className="mx-auto mb-8 max-w-3xl">
        <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">See it work</p>
        <h2
          id="demo-title"
          className="mb-3 text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
        >
          Describe it. <mark className="rounded-base border-2 border-border bg-chart-3 px-1.5 text-foreground [box-decoration-break:clone]">Jump</mark> to it.
        </h2>
        <p className="text-sm leading-[1.5]">Illustration with sample data. Not real browsing history.</p>
      </div>
      <SearchDemo />
    </Section>
  )
}

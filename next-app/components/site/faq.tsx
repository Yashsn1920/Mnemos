import { AccordionItem } from "@/components/ui/accordion-item"
import { Section } from "@/components/site/section"
import type { FaqItem } from "@/lib/faq-data"

type FaqProps = { items: FaqItem[] }

export function Faq({ items }: FaqProps) {
  return (
    <Section id="faq" headingId="faq-title" variant="background">
      <div className="mx-auto max-w-3xl">
        <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">FAQ</p>
        <h2
          id="faq-title"
          className="mb-10 text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
        >
          Questions, answered
        </h2>
        <div className="space-y-4">
          {items.map(({ question, answer }, index) => (
            <AccordionItem key={question} id={`faq-${index + 1}`} title={question}>
              <p className="max-w-[65ch] text-base leading-[1.6]">{answer}</p>
            </AccordionItem>
          ))}
        </div>
      </div>
    </Section>
  )
}

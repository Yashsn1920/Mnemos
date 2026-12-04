import { Card } from "@/components/ui/card"
import { Section } from "@/components/site/section"

const notes = [
  { text: '"that blog about… rust? lifetimes?"', rotation: "lg:-rotate-2" },
  { text: '"pdf page with the proof"', rotation: "lg:rotate-[1.5deg]" },
  { text: '"the video where he explains caching"', rotation: "lg:-rotate-1" },
]

export function Problem() {
  return (
    <Section id="problem" headingId="problem-title" variant="white">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
        <div className="max-w-3xl">
          <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">The problem</p>
          <h2
            id="problem-title"
            className="mb-6 max-w-[20ch] text-balance text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.02em]"
          >
            You know you read it. You just can&apos;t find it.
          </h2>
          <div className="max-w-[65ch] space-y-4 text-base leading-[1.6] md:text-[1.0625rem]">
            <p>
              It was an article, or a PDF page, or a few minutes of a video. You remember what it said but not where it lived. Browser history searches titles and URLs, and you remember neither.
            </p>
            <p>
              Bookmarking everything is a chore you will not keep up. So you re-google, skim ten tabs, and sometimes never find it again.
            </p>
            <p>
              Mnemos remembers for you, and searches by{" "}
              <mark className="rounded-base border-2 border-border bg-chart-3 px-1.5 text-foreground [box-decoration-break:clone]">
                what you remember
              </mark>
              , not by what you named it.
            </p>
          </div>
        </div>
        <div aria-hidden="true" className="hidden flex-col gap-4 lg:flex">
          {notes.map((note) => (
            <Card key={note.text} className={`p-5 font-mono text-base leading-relaxed ${note.rotation}`}>
              {note.text}
            </Card>
          ))}
        </div>
      </div>
    </Section>
  )
}

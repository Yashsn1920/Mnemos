import { ArrowUpRight, Clock, FileText } from "lucide-react"
import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { DemoResult } from "@/lib/demo-data"

const badgeColors = {
  WEB: "chart-1",
  PDF: "chart-2",
  VIDEO: "chart-3",
} as const

function renderSnippet(snippet: string, highlights: string[]): ReactNode[] {
  const parts: ReactNode[] = []
  let cursor = 0

  while (cursor < snippet.length) {
    const next = highlights
      .map((value) => ({ value, index: snippet.indexOf(value, cursor) }))
      .filter((match) => match.index >= cursor)
      .sort((left, right) => left.index - right.index)[0]

    if (!next) {
      parts.push(snippet.slice(cursor))
      break
    }

    if (next.index > cursor) parts.push(snippet.slice(cursor, next.index))
    parts.push(
      <mark
        key={`${next.index}-${next.value}`}
        className="rounded-base border-2 border-border bg-chart-3 px-1 text-foreground [box-decoration-break:clone]"
      >
        {next.value}
      </mark>,
    )
    cursor = next.index + next.value.length
  }

  return parts
}

type ResultCardProps = { result: DemoResult; compact?: boolean }

export function ResultCard({ result, compact = false }: ResultCardProps) {
  const LocationIcon = result.kind === "WEB" ? Clock : FileText
  const titleClass = compact ? "block text-base font-black leading-snug" : "text-lg font-black leading-snug"

  return (
    <article className="min-w-0 rounded-base border-2 border-border bg-secondary-background p-4">
      <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2">
        <Badge color={badgeColors[result.kind]} shadow={false} className="px-2 py-0.5 text-[0.6875rem]">
          {result.kind}
        </Badge>
        <p className="min-w-0 break-words font-mono text-xs leading-relaxed">{result.source}</p>
      </div>
      {compact ? <p className={titleClass}>{result.title}</p> : <h3 className={titleClass}>{result.title}</h3>}
      <p className="mt-2 break-words text-[0.95rem] leading-[1.5]">{renderSnippet(result.snippet, result.highlights)}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex min-h-9 items-center gap-2 rounded-base border-2 border-border px-2.5 py-1 font-mono text-xs">
          <LocationIcon aria-hidden="true" size={16} strokeWidth={2.5} />
          {result.location}
        </span>
        <span className="inline-flex min-h-9 items-center gap-2 rounded-base border-2 border-border bg-secondary-background px-3 py-1.5 text-sm font-bold shadow-shadow">
          <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.5} />
          {result.buttonLabel}
        </span>
      </div>
    </article>
  )
}

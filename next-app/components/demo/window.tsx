import type { ReactNode } from "react"

type WindowProps = { title: string; children: ReactNode; className?: string }

export function Window({ title, children, className = "" }: WindowProps) {
  return (
    <div
      className={`overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow ${className}`}
    >
      <div className="flex min-h-12 items-center gap-3 border-b-2 border-border bg-secondary-background px-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-3 border-2 border-border bg-chart-5" />
          <span className="size-3 border-2 border-border bg-chart-3" />
          <span className="size-3 border-2 border-border bg-chart-4" />
        </div>
        <span className="font-mono text-xs font-medium">{title}</span>
      </div>
      {children}
    </div>
  )
}

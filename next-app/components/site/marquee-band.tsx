const items = [
  "Passive capture",
  "Search by meaning",
  "Exact passage",
  "PDF page",
  "Video chapter",
  "On your device",
  "Free",
  "No account",
  "No AI APIs",
]

function MarqueeCopy({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      className="marquee-copy flex shrink-0 items-center gap-5 whitespace-nowrap px-3 font-mono text-base font-bold uppercase"
      aria-hidden={hidden || undefined}
    >
      {items.map((item) => (
        <span key={item} className="inline-flex items-center gap-5">
          <span>{item}</span>
          <span aria-hidden="true" className="size-2.5 bg-foreground" />
        </span>
      ))}
    </div>
  )
}

export function MarqueeBand() {
  return (
    <div role="presentation" className="overflow-hidden border-y-2 border-border bg-chart-3 py-4">
      <div className="marquee-track flex animate-marquee hover:[animation-play-state:paused]">
        <MarqueeCopy />
        <MarqueeCopy hidden />
      </div>
    </div>
  )
}

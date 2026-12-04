import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

type BadgeColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "main"

const colors: Record<BadgeColor, string> = {
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
  "chart-5": "bg-chart-5",
  main: "bg-main",
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { color?: BadgeColor; shadow?: boolean }

export function Badge({ color = "chart-3", shadow = true, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-base border-2 border-border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground",
        colors[color],
        shadow && "shadow-shadow-sm",
        className,
      )}
      {...props}
    />
  )
}

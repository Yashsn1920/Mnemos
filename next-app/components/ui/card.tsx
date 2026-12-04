import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-base border-2 border-border bg-secondary-background shadow-shadow",
        className,
      )}
      {...props}
    />
  )
}

import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "@/lib/utils"

type SectionVariant = "background" | "white" | "main" | "yellow" | "black"

const backgrounds: Record<SectionVariant, string> = {
  background: "bg-background",
  white: "bg-secondary-background",
  main: "bg-main",
  yellow: "bg-chart-3",
  black: "bg-foreground text-secondary-background",
}

type SectionProps = Omit<HTMLAttributes<HTMLElement>, "id"> & {
  id?: string
  headingId: string
  variant: SectionVariant
  children: ReactNode
}

export function Section({
  id,
  headingId,
  variant,
  children,
  className,
  ...props
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-24 border-y-2 border-border py-16 md:py-24",
        backgrounds[variant],
        className,
      )}
      {...props}
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">{children}</div>
    </section>
  )
}

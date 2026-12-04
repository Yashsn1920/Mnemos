import Link from "next/link"

type LogoProps = { inverted?: boolean; className?: string }

export function Logo({ inverted = false, className = "" }: LogoProps) {
  return (
    <Link
      href="#top"
      aria-label="Mnemos home"
      className={`inline-flex min-h-11 items-center gap-2 rounded-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:gap-2.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border text-xl font-black shadow-shadow-sm ${inverted ? "bg-secondary-background text-foreground" : "bg-main text-foreground"}`}
      >
        M
      </span>
      <span className={`text-xl font-black md:text-[22px] ${inverted ? "text-secondary-background" : "text-foreground"}`}>
        Mnemos
      </span>
    </Link>
  )
}

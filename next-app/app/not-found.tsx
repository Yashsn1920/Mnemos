import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Logo } from "@/components/site/logo"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-5 py-16 text-center">
      <Logo className="mb-12" />
      <p className="mb-4 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.08em]">404</p>
      <h1 className="mb-4 text-balance text-[clamp(2.5rem,8vw,5rem)] leading-none tracking-[-0.03em]">
        Nothing to find here.
      </h1>
      <p className="mb-8 max-w-[50ch] text-base leading-[1.6]">
        This page doesn&apos;t exist. Head back to the one page we have.
      </p>
      <Link href="/" className={buttonVariants({ variant: "default", size: "lg" })}>
        <ArrowLeft aria-hidden="true" size={20} strokeWidth={2.5} />
        Back to Mnemos
      </Link>
    </main>
  )
}

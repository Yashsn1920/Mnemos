"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Download, Menu, X } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/site/logo"
import { cn } from "@/lib/utils"

const links = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Privacy", href: "#privacy" },
  { label: "FAQ", href: "#faq" },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  const downloadClass = buttonVariants({ variant: "default", size: "sm" })

  return (
    <>
      <a
        href="#main"
        className="sr-only fixed left-5 top-2 z-[60] rounded-base border-2 border-border bg-secondary-background px-4 py-3 font-bold text-foreground shadow-shadow focus:not-sr-only focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b-2 border-border bg-secondary-background">
        <div className="mx-auto flex h-[70px] w-full max-w-[1200px] items-center justify-between gap-2 px-5 md:gap-3 md:px-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="min-h-11 content-center font-bold underline-offset-4 decoration-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:gap-2 lg:ml-0">
            <Link
              href="#download"
              className={cn(downloadClass, "min-h-11 px-2 lg:min-h-9 lg:px-3")}
              onClick={() => setMenuOpen(false)}
            >
              <Download aria-hidden="true" size={20} strokeWidth={2.5} />
              Download
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((value) => !value)}
              className={buttonVariants({
                variant: "neutral",
                size: "icon-lg",
                className: "lg:hidden",
              })}
            >
              {menuOpen ? (
                <X aria-hidden="true" size={20} strokeWidth={2.5} />
              ) : (
                <Menu aria-hidden="true" size={20} strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          hidden={!menuOpen}
          className="absolute left-0 right-0 top-full border-b-2 border-border bg-secondary-background lg:hidden"
        >
          <ul className="mx-auto max-w-[1200px] px-5 md:px-8">
            {links.map((link) => (
              <li key={link.href} className="border-t-2 border-border">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-14 items-center font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  )
}

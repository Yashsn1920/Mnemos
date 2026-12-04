import Link from "next/link"

import { Logo } from "@/components/site/logo"
import { site } from "@/lib/site"

const productLinks = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Demo", href: "#demo" },
  { label: "Download", href: "#download" },
]

const learnLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Limits", href: "#limits" },
  { label: "FAQ", href: "#faq" },
]

const communityLinks = [
  { label: "GitHub", href: site.links.github },
  { label: "Reddit", href: site.links.reddit },
  { label: "X/Twitter", href: site.links.twitter },
].filter(({ href }) => href !== "")

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-4 text-lg font-black">{title}</h2>
      <ul className="space-y-2">{children}</ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="bg-foreground text-secondary-background">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo inverted className="mb-4" />
            <p className="max-w-[28ch] text-base leading-[1.5]">{site.tagline}</p>
          </div>
          <FooterColumn title="Product">
            {productLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="Learn">
            {learnLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="Community">
            {communityLinks.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                >
                  {label}
                </a>
              </li>
            ))}
          </FooterColumn>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t-2 border-secondary-background pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Mnemos</p>
          <p className="font-mono text-sm">Free. Local. No tracking.</p>
        </div>
      </div>
    </footer>
  )
}

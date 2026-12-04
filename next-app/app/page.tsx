import { DemoSection } from "@/components/site/demo-section"
import { DownloadSection } from "@/components/site/download-section"
import { Faq } from "@/components/site/faq"
import { Features } from "@/components/site/features"
import { FinalCta } from "@/components/site/final-cta"
import { Footer } from "@/components/site/footer"
import { Hero } from "@/components/site/hero"
import { HowItWorks } from "@/components/site/how-it-works"
import { Limits } from "@/components/site/limits"
import { MarqueeBand } from "@/components/site/marquee-band"
import { Navbar } from "@/components/site/navbar"
import { Privacy } from "@/components/site/privacy"
import { Problem } from "@/components/site/problem"
import { createFaqItems } from "@/lib/faq-data"
import { browserSupportAnswer } from "@/lib/downloads"
import { site } from "@/lib/site"

const faqItems = createFaqItems(browserSupportAnswer())

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    applicationCategory: "BrowserApplication",
    operatingSystem: "Any",
    offers: { price: "0", priceCurrency: "USD" },
    description: site.description,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  },
]

export default function Page() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <MarqueeBand />
        <Problem />
        <HowItWorks />
        <Features />
        <DemoSection />
        <Privacy />
        <DownloadSection />
        <Limits />
        <Faq items={faqItems} />
        <FinalCta />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  )
}

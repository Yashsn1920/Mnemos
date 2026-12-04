import { Geist, Geist_Mono } from "next/font/google"
import type { Metadata, Viewport } from "next"

import "./globals.css"
import { site } from "@/lib/site"

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

const socialImage = site.url ? new URL("/opengraph-image", site.url).toString() : undefined

export const metadata: Metadata = {
  title: "Mnemos — Remember everything you read",
  description: site.description,
  ...(site.url ? { metadataBase: new URL(site.url) } : {}),
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Mnemos — Remember everything you read",
    description: site.description,
    images: socialImage ? [socialImage] : [],
  },
  twitter: {
    card: "summary_large_image",
    images: socialImage ? [socialImage] : [],
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "hsl(236, 100%, 80%)",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontMono.variable} font-sans antialiased`}>
      <body>{children}</body>
    </html>
  )
}

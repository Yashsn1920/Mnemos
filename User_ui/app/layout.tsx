import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PRODUCT_NAME } from "@/config/product";

const display = localFont({
  src: "../public/fonts/archivo-black-latin.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
});
const body = localFont({
  src: "../public/fonts/space-grotesk-latin.woff2",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});
const mono = localFont({
  src: [
    { path: "../public/fonts/space-mono-400-latin.woff2", weight: "400" },
    { path: "../public/fonts/space-mono-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${PRODUCT_NAME}: find what you read, by what it was about`,
  description:
    "A free, local-first browser extension that remembers what you read and finds the exact passage later by meaning. No account.",
  metadataBase: new URL("https://TODO-owner.example"),
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: `${PRODUCT_NAME}: find what you read`,
    description: "Find that thing you read. By what it was about.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: PRODUCT_NAME,
    applicationCategory: "BrowserApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}

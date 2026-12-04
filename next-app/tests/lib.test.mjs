import assert from "node:assert/strict"
import test from "node:test"

import { demoTabs } from "../lib/demo-data.ts"
import { browserSupportAnswer, downloads, isAvailable } from "../lib/downloads.ts"
import { createFaqItems } from "../lib/faq-data.ts"
import { site } from "../lib/site.ts"
import { cn } from "../lib/utils.ts"

test("site config starts without production or community URLs", () => {
  assert.equal(site.name, "Mnemos")
  assert.equal(site.url, "")
  assert.deepEqual(site.links, { github: "", reddit: "", twitter: "" })
})

test("only the unsigned Firefox testing ZIP is available", () => {
  assert.deepEqual(downloads.firefox, {
    url: "/downloads/mnemos-firefox-unsigned.zip",
    status: "live",
    testedBrowsers: ["Firefox"],
  })
  assert.deepEqual(downloads.chromium.testedBrowsers, [])
  assert.equal(isAvailable(downloads.firefox), true)
  assert.equal(isAvailable(downloads.chromium), false)
  assert.equal(isAvailable({ url: "https://store.example.test/addon", status: "soon" }), false)
  assert.equal(isAvailable({ url: "https://store.example.test/addon", status: "live" }), true)
  assert.equal(
    browserSupportAnswer(),
    "A temporary testing build is available for Firefox only. Zen and Chromium-based browsers are not available yet. Not Safari.",
  )
})

test("demo data has the exact three typed tabs, sample results, and highlight spans", () => {
  assert.deepEqual(demoTabs.map(({ id }) => id), ["web", "pdf", "video"])
  assert.ok(demoTabs.every(({ results }) => results.length === 2))
  assert.equal(demoTabs[0].query, "why does a bloom filter say maybe but never a false no")
  assert.deepEqual(demoTabs[0].results[0].highlights, ["maybe present", "never inserted"])
  assert.equal(demoTabs[1].results[0].location, "Page 14")
  assert.equal(demoTabs[2].results[0].location, "Chapter · 31:05")
  assert.ok(demoTabs.flatMap(({ results }) => results).every(({ source }) => !/https?:\/\//i.test(source)))
})

test("FAQ data is complete and uses its supplied browser support copy", () => {
  const items = createFaqItems("Firefox, Zen and Chromium browsers. Not Safari.")
  assert.equal(items.length, 9)
  assert.equal(items[7].question, "Which browsers work?")
  assert.equal(items[7].answer, "Firefox, Zen and Chromium browsers. Not Safari.")
  assert.deepEqual(createFaqItems("Configured browsers").map(({ question }) => question), items.map(({ question }) => question))
})

test("cn joins enabled class names without external utilities", () => {
  assert.equal(cn("flex", false, null, "gap-2", undefined), "flex gap-2")
})

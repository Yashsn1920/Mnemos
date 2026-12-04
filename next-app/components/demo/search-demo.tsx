"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { Search } from "lucide-react"

import { ResultCard } from "@/components/demo/result-card"
import { Window } from "@/components/demo/window"
import { demoTabs } from "@/lib/demo-data"

export function SearchDemo() {
  const [selectedId, setSelectedId] = useState<(typeof demoTabs)[number]["id"]>("web")
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const selectedTab = demoTabs.find((tab) => tab.id === selectedId) ?? demoTabs[0]

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | undefined
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % demoTabs.length
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + demoTabs.length) % demoTabs.length
    if (event.key === "Home") nextIndex = 0
    if (event.key === "End") nextIndex = demoTabs.length - 1
    if (nextIndex === undefined) return

    event.preventDefault()
    const nextTab = demoTabs[nextIndex]
    setSelectedId(nextTab.id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div role="tablist" aria-label="Example types" className="mb-5 grid grid-cols-3 gap-2">
        {demoTabs.map((tab, index) => {
          const selected = tab.id === selectedId
          return (
            <button
              key={tab.id}
              ref={(node) => { tabRefs.current[index] = node }}
              id={`demo-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="demo-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setSelectedId(tab.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`min-h-12 rounded-base border-2 border-border px-2 py-2 text-sm font-bold transition-all duration-100 sm:px-4 sm:text-base ${selected ? "bg-main shadow-shadow" : "bg-secondary-background"}`}
            >
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          )
        })}
      </div>
      <div
        id="demo-panel"
        role="tabpanel"
        aria-labelledby={`demo-tab-${selectedTab.id}`}
        tabIndex={0}
      >
        <Window title="mnemos — search">
          <div className="space-y-4 p-4 sm:p-6">
            <label htmlFor="demo-query" className="sr-only">Sample search query</label>
            <div className="flex h-14 min-w-0 items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-4">
              <Search aria-hidden="true" size={20} strokeWidth={2.5} />
              <input
                id="demo-query"
                type="text"
                readOnly
                value={selectedTab.query}
                className="min-w-0 flex-1 bg-secondary-background text-base text-foreground outline-none"
              />
            </div>
            <div aria-live="polite" className="space-y-3">
              {selectedTab.results.map((result) => (
                <ResultCard key={`${selectedTab.id}-${result.title}`} result={result} />
              ))}
            </div>
          </div>
        </Window>
      </div>
    </div>
  )
}

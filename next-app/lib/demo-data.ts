export type DemoKind = "WEB" | "PDF" | "VIDEO"

export type DemoResult = {
  kind: DemoKind
  source: string
  title: string
  snippet: string
  highlights: string[]
  location: string
  buttonLabel: string
}

export type DemoTab = {
  id: "web" | "pdf" | "video"
  label: string
  shortLabel: string
  query: string
  results: DemoResult[]
}

export const demoTabs: DemoTab[] = [
  {
    id: "web",
    label: "A web page",
    shortLabel: "Web",
    query: "why does a bloom filter say maybe but never a false no",
    results: [
      {
        kind: "WEB",
        source: "blog.example.dev · read 9 days ago",
        title: "Bloom filters, explained slowly",
        snippet:
          '…each bit can be set by several items, so a lookup can answer "maybe present" for something never added, but a missing bit proves the item was never inserted…',
        highlights: ["maybe present", "never inserted"],
        location: "Passage 4 of 11",
        buttonLabel: "Open passage",
      },
      {
        kind: "WEB",
        source: "notes.example.org · read 3 weeks ago",
        title: "Probabilistic data structures cheat sheet",
        snippet:
          "…false positives are possible, false negatives are not. Size the bit array for the error rate you can live with…",
        highlights: [],
        location: "Passage 2 of 6",
        buttonLabel: "Open passage",
      },
    ],
  },
  {
    id: "pdf",
    label: "A PDF",
    shortLabel: "PDF",
    query: "proof that picking the earliest finish time is optimal",
    results: [
      {
        kind: "PDF",
        source: "lectures.example.edu · read 5 days ago",
        title: "Algorithms Lecture Notes (PDF)",
        snippet:
          "…suppose an optimal schedule differs from the greedy one at the first job; swap in the job that finishes earliest and the schedule stays feasible…",
        highlights: [],
        location: "Page 14",
        buttonLabel: "Open page 14",
      },
      {
        kind: "PDF",
        source: "papers.example.org · read 2 months ago",
        title: "Scheduling Problems: A Survey",
        snippet:
          "…the earliest-finish-time rule is optimal for interval scheduling by an exchange argument…",
        highlights: [],
        location: "Page 3",
        buttonLabel: "Open page 3",
      },
    ],
  },
  {
    id: "video",
    label: "A YouTube video",
    shortLabel: "Video",
    query: "the part where he explains how requests get spread across servers",
    results: [
      {
        kind: "VIDEO",
        source: "video · watched 11 days ago",
        title: "System Design Crash Course, Part 3",
        snippet:
          "Chapter: Consistent hashing — adding or removing a server only moves a small slice of keys…",
        highlights: [],
        location: "Chapter · 31:05",
        buttonLabel: "Open at chapter",
      },
      {
        kind: "VIDEO",
        source: "video · watched 4 weeks ago",
        title: "Scaling a Web App from 1 to 1M users",
        snippet:
          "Chapter: Load balancers — round robin, least connections, and health checks…",
        highlights: [],
        location: "Chapter · 12:40",
        buttonLabel: "Open at chapter",
      },
    ],
  },
]

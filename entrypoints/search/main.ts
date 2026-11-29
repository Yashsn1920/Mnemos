import "../../src/ui/base.css";
import "../../src/ui/components.css";
import { messageClient } from "../../src/core/messaging/client";
import { copy } from "../../src/ui/copy/strings";

const form = document.querySelector<HTMLFormElement>("#search-form");
const queryInput = document.querySelector<HTMLInputElement>("#query");
const status = document.querySelector<HTMLElement>("#status");
const results = document.querySelector<HTMLOListElement>("#results");
const stats = document.querySelector<HTMLElement>("#stats");
const banner = document.querySelector<HTMLElement>("#banner");
const hint = document.querySelector<HTMLElement>("#hint");
let requestId = 0;
let debounceTimer = 0;

function renderStats(value: {
  docs: number;
  chunks: number;
  embeddedChunks: number;
  byType: Record<string, number>;
  paused: boolean;
}): void {
  if (stats) {
    stats.replaceChildren();
    const entries = [
      [value.byType.web ?? value.docs, "WEB"],
      [value.byType.pdf ?? 0, "PDFS"],
      [value.byType.youtube ?? 0, "VIDEOS"],
      [
        value.chunks
          ? Math.round((value.embeddedChunks / value.chunks) * 100)
          : 0,
        "INDEXED",
      ],
    ] as const;
    for (const [number, label] of entries) {
      const item = document.createElement("div");
      item.className = "stat";
      const n = document.createElement("div");
      n.className = "stat__n";
      n.textContent =
        label === "INDEXED" ? `${number}%` : number.toLocaleString();
      const l = document.createElement("div");
      l.className = "stat__l";
      l.textContent = label;
      item.append(n, l);
      stats.append(item);
    }
  }
  const pill = document.querySelector<HTMLElement>("#capture-pill");
  if (pill) {
    pill.textContent = value.paused ? "PAUSED" : "CAPTURING";
    pill.classList.toggle("pill--paused", value.paused);
  }
  if (banner) {
    banner.replaceChildren();
    if (value.paused) {
      const note = document.createElement("div");
      note.className = "notice notice--paused";
      note.textContent = copy.paused;
      const resume = document.createElement("button");
      resume.className = "btn";
      resume.textContent = copy.resume;
      resume.addEventListener("click", () => {
        void messageClient
          .send({ type: "settings/set", paused: false })
          .then(refreshStats);
      });
      note.append(" ", resume);
      banner.append(note);
    }
  }
  if (!queryInput?.value.trim() && status && value.docs === 0 && results) {
    const empty = document.createElement("section");
    empty.className = "empty";
    const title = document.createElement("h2");
    title.textContent = copy.nothingSaved;
    const body = document.createElement("p");
    body.textContent = copy.nothingSavedBody;
    const action = document.createElement("button");
    action.className = "btn btn--primary";
    action.dataset.testid = "index-open-tabs-empty";
    action.textContent = "Index my open tabs";
    action.addEventListener("click", () => {
      action.disabled = true;
      action.textContent = "Working";
      void messageClient
        .send({ type: "index/open-tabs" })
        .then(({ accepted, skipped }) => {
          if (status)
            status.textContent = `Indexed ${accepted}; skipped ${skipped}.`;
        })
        .catch(() => {
          if (status) status.textContent = "Open-tab indexing failed.";
        })
        .finally(() => {
          action.disabled = false;
          action.textContent = "Index my open tabs";
        });
    });
    empty.append(title, body, action);
    results.replaceChildren(empty);
  }
}
async function refreshStats(): Promise<void> {
  const value = await messageClient.send({ type: "control/stats" });
  renderStats(value);
}
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  void runSearch();
});
queryInput?.addEventListener("input", () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => void runSearch(), 250);
});
async function runSearch(): Promise<void> {
  if (!queryInput || !status || !results) return;
  const query = queryInput.value.trim();
  const ownRequest = ++requestId;
  const hash = new URLSearchParams();
  if (query) hash.set("q", query);
  history.replaceState(
    null,
    "",
    query ? `#${hash.toString()}` : location.pathname,
  );
  if (!query) {
    status.textContent = "";
    hint.hidden = false;
    results.replaceChildren();
    return;
  }
  if (hint) hint.hidden = true;
  status.textContent = copy.searching;
  results.replaceChildren();
  try {
    const response = await messageClient.send({ type: "search/hybrid", query });
    if (ownRequest !== requestId) return;
    if (response.results.length === 0) {
      status.textContent = "0 results";
      const empty = document.createElement("section");
      empty.className = "empty";
      const h = document.createElement("h2");
      h.textContent = copy.nothingMatches;
      const p = document.createElement("p");
      p.textContent = copy.noResults;
      empty.append(h, p);
      results.append(empty);
      return;
    }
    status.textContent = `${response.results.length} ${response.results.length === 1 ? "result" : "results"}`;
    response.results.forEach((result, index) => {
      const item = document.createElement("li");
      const card = document.createElement("article");
      card.className = "card result";
      card.tabIndex = 0;
      card.dataset.index = String(index);
      const title = document.createElement("h2");
      const link = document.createElement("a");
      link.href = result.deepLink;
      link.dataset.testid = `open-result-${index + 1}`;
      link.textContent = result.title;
      link.addEventListener("click", (e) => {
        e.preventDefault();
        void messageClient
          .send({ type: "result/open", url: result.deepLink })
          .catch(() => undefined);
      });
      title.append(link);
      const meta = document.createElement("div");
      meta.className = "result-meta";
      const domain = document.createElement("span");
      domain.textContent = result.domain;
      meta.append(domain);
      const passage = document.createElement("p");
      passage.textContent = result.passage;
      card.append(meta, title, passage);
      item.append(card);
      results.append(item);
    });
  } catch (error) {
    if (ownRequest !== requestId) return;
    const code =
      error instanceof Error && error.message.includes(":")
        ? (error.message.split(":", 1)[0] ?? "unknown")
        : "unknown";
    status.textContent = copy.serviceError;
    const box = document.createElement("div");
    box.className = "notice";
    const h = document.createElement("strong");
    h.textContent = copy.serviceError;
    const p = document.createElement("p");
    p.textContent = copy.serviceErrorBody;
    const codeLine = document.createElement("code");
    codeLine.textContent = code;
    const retry = document.createElement("button");
    retry.className = "btn";
    retry.dataset.testid = "retry-search";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => void runSearch());
    box.append(h, p, codeLine, retry);
    results.replaceChildren(box);
  }
}
results?.addEventListener("keydown", (event) => {
  const target =
    event.target instanceof HTMLElement
      ? event.target.closest<HTMLElement>(".result")
      : null;
  if (!target || !results) return;
  const cards = [...results.querySelectorAll<HTMLElement>(".result")];
  const i = cards.indexOf(target);
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    cards[
      (i + (event.key === "ArrowDown" ? 1 : -1) + cards.length) % cards.length
    ]?.focus();
  }
  if (event.key === "Enter") {
    const a = target.querySelector<HTMLAnchorElement>("h2 a");
    if (a)
      void messageClient
        .send({ type: "result/open", url: a.href })
        .catch(() => undefined);
  }
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !(event.target instanceof HTMLInputElement) &&
    !(event.target instanceof HTMLTextAreaElement)
  ) {
    event.preventDefault();
    queryInput?.focus();
  }
  if (event.key === "Escape" && document.activeElement === queryInput) {
    queryInput.value = "";
    void runSearch();
  }
});
const initial = new URLSearchParams(location.hash.slice(1)).get("q") ?? "";
if (queryInput) queryInput.value = initial;
void Promise.all([
  refreshStats().catch(() => undefined),
  initial ? runSearch() : Promise.resolve(),
]);

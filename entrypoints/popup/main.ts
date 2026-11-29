import "../../src/ui/base.css";
import "../../src/ui/components.css";
import { messageClient } from "../../src/core/messaging/client";

const stats = document.querySelector<HTMLElement>("#stats");
const paused = document.querySelector<HTMLInputElement>("#paused");
const pill = document.querySelector<HTMLElement>("#pill");
const state = document.querySelector<HTMLElement>("#capture-state");
const status = document.querySelector<HTMLElement>("#status");
function renderStats(value: {
  docs: number;
  chunks: number;
  embeddedChunks: number;
  byType: Record<string, number>;
  paused: boolean;
}): void {
  if (stats) {
    stats.replaceChildren();
    const items = [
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
    for (const [number, label] of items) {
      const s = document.createElement("div");
      s.className = "stat";
      const n = document.createElement("div");
      n.className = "stat__n";
      n.textContent =
        label === "INDEXED" ? `${number}%` : number.toLocaleString();
      const l = document.createElement("div");
      l.className = "stat__l";
      l.textContent = label;
      s.append(n, l);
      stats.append(s);
    }
  }
  if (paused) paused.checked = value.paused;
  if (pill) {
    pill.textContent = value.paused ? "PAUSED" : "CAPTURING";
    pill.classList.toggle("pill--paused", value.paused);
  }
}
async function refresh(): Promise<void> {
  const [s, settings] = await Promise.all([
    messageClient.send({ type: "control/stats" }),
    messageClient.send({ type: "settings/get" }),
  ]);
  renderStats({ ...s, paused: settings.settings.paused });
}
paused?.addEventListener("change", () => {
  paused.disabled = true;
  void messageClient
    .send({ type: "settings/set", paused: paused.checked })
    .then(refresh)
    .catch(() => {
      if (status) status.textContent = "Could not update capture.";
    })
    .finally(() => {
      if (paused) paused.disabled = false;
    });
});
document
  .querySelector<HTMLFormElement>("#quick-search")
  ?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.querySelector<HTMLInputElement>("#query");
    if (!input) return;
    const url = new URL("search.html", document.baseURI);
    if (input.value.trim())
      url.hash = new URLSearchParams({ q: input.value.trim() }).toString();
    window.open(url.href, "_blank", "noopener");
  });
document
  .querySelector<HTMLButtonElement>("#index-tabs")
  ?.addEventListener("click", (e) => {
    const button = e.currentTarget;
    if (!(button instanceof HTMLButtonElement)) return;
    button.disabled = true;
    button.textContent = "Working";
    if (status) status.textContent = "Indexing open tabs";
    void messageClient
      .send({ type: "index/open-tabs" })
      .then(({ accepted, skipped }) => {
        if (status)
          status.textContent = `Indexed ${accepted}; skipped ${skipped}.`;
        return refresh();
      })
      .catch(() => {
        if (status) status.textContent = "Open-tab indexing failed.";
      })
      .finally(() => {
        button.disabled = false;
        button.textContent = "Index open tabs";
      });
  });
void refresh().catch(() => {
  if (state) state.textContent = "Could not load Mnemos status.";
});

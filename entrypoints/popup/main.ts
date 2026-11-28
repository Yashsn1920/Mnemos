import { messageClient } from "../../src/core/messaging/client";

const stats = document.querySelector<HTMLElement>("#stats");
const paused = document.querySelector<HTMLInputElement>("#paused");
const indexButton = document.querySelector<HTMLButtonElement>("#index-tabs");

async function refresh(): Promise<void> {
  const [status, current] = await Promise.all([
    messageClient.send({ type: "control/stats" }),
    messageClient.send({ type: "settings/get" }),
  ]);
  if (stats)
    stats.textContent = `${status.docs} pages · ${status.chunks} passages · ${status.embeddedChunks} embedded`;
  if (paused) paused.checked = current.settings.paused;
}

paused?.addEventListener("change", () => {
  void messageClient
    .send({ type: "settings/set", paused: paused.checked })
    .then(refresh)
    .catch(() => undefined);
});
indexButton?.addEventListener("click", () => {
  indexButton.disabled = true;
  if (stats) stats.textContent = "Indexing open tabs…";
  void messageClient
    .send({ type: "index/open-tabs" })
    .then((result) => {
      if (stats)
        stats.textContent = `Indexed ${result.accepted}; skipped ${result.skipped}.`;
      return refresh();
    })
    .catch(() => {
      if (stats) stats.textContent = "Open-tab indexing failed.";
    })
    .finally(() => {
      indexButton.disabled = false;
    });
});
void refresh().catch(() => {
  if (stats) stats.textContent = "Could not load Mnemos status.";
});

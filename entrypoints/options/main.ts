import { messageClient } from "../../src/core/messaging/client";

const list = document.querySelector<HTMLUListElement>("#blocklist");
const form = document.querySelector<HTMLFormElement>("#blocklist-form");
const hostInput = document.querySelector<HTMLInputElement>("#host");
const status = document.querySelector<HTMLElement>("#status");

async function refresh(): Promise<void> {
  if (!list) return;
  const { entries } = await messageClient.send({
    type: "control/get-blocklist",
  });
  list.replaceChildren();
  for (const entry of entries) {
    const item = document.createElement("li");
    item.textContent = `${entry.host}${entry.enabled ? " (blocked)" : " (allowed)"}`;
    list.append(item);
  }
}

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!hostInput) return;
  void messageClient
    .send({ type: "control/get-blocklist" })
    .then(({ entries }) =>
      messageClient.send({
        type: "control/set-blocklist",
        entries: [
          ...entries,
          { host: hostInput.value, enabled: true, createdAt: Date.now() },
        ],
      }),
    )
    .then(refresh)
    .catch(() => {
      if (status) status.textContent = "Could not update blocklist.";
    });
});

document.querySelector("#delete-all")?.addEventListener("click", () => {
  if (window.confirm("Delete all indexed Mnemos data?"))
    void messageClient
      .send({ type: "control/delete-all", confirm: true })
      .then(refresh)
      .then(() => {
        if (status) status.textContent = "All data deleted.";
      });
});

document.querySelector("#export")?.addEventListener("click", () => {
  void messageClient
    .send({ type: "control/export" })
    .then(({ json }) => {
      const blobUrl = URL.createObjectURL(
        new Blob([json], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "mnemos-export.json";
      link.click();
      URL.revokeObjectURL(blobUrl);
    })
    .catch(() => {
      if (status)
        status.textContent = "Export failed or exceeds the size limit.";
    });
});

void refresh().catch(() => {
  if (status) status.textContent = "Could not load blocklist.";
});

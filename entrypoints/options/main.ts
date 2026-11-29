import "../../src/ui/base.css";
import "../../src/ui/components.css";
import { messageClient } from "../../src/core/messaging/client";

const status = document.querySelector<HTMLElement>("#status");
const table = document.querySelector<HTMLElement>("#blocklist-table");
const form = document.querySelector<HTMLFormElement>("#blocklist-form");
const hostInput = document.querySelector<HTMLInputElement>("#host");
const theme = document.querySelector<HTMLSelectElement>("#theme");
function say(message: string): void {
  if (status) {
    status.textContent = message;
    window.setTimeout(() => {
      if (status.textContent === message) status.textContent = "";
    }, 2600);
  }
}
function applyTheme(value: string): void {
  if (value === "light" || value === "night")
    document.documentElement.dataset.theme = value;
  else delete document.documentElement.dataset.theme;
}
const savedTheme = localStorage.getItem("mnemos-theme") ?? "auto";
applyTheme(savedTheme);
if (theme) theme.value = savedTheme;
theme?.addEventListener("change", () => {
  localStorage.setItem("mnemos-theme", theme.value);
  applyTheme(theme.value);
  say("Saved");
});
async function refresh(): Promise<void> {
  const [{ entries }, stats, settings] = await Promise.all([
    messageClient.send({ type: "control/get-blocklist" }),
    messageClient.send({ type: "control/stats" }),
    messageClient.send({ type: "settings/get" }),
  ]);
  const pill = document.querySelector<HTMLElement>("#capture-pill");
  if (pill) {
    pill.textContent = settings.settings.paused ? "PAUSED" : "CAPTURING";
    pill.classList.toggle("pill--paused", settings.settings.paused);
  }
  const captureForm = document.querySelector<HTMLFormElement>("#capture-form");
  if (captureForm) {
    for (const key of [
      "minDwellSeconds",
      "minWords",
      "minScrollPercent",
    ] as const) {
      const input = captureForm.elements.namedItem(key);
      if (input instanceof HTMLInputElement)
        input.value = String(settings.settings.capture[key]);
    }
  }
  const dataCount = document.querySelector<HTMLElement>("#data-count");
  if (dataCount)
    dataCount.textContent = `${stats.docs.toLocaleString()} saved pages · ${stats.chunks.toLocaleString()} passages · ${stats.embeddedChunks.toLocaleString()} indexed`;
  if (!table) return;
  table.replaceChildren();
  const t = document.createElement("table");
  t.className = "table";
  const head = document.createElement("thead");
  const row = document.createElement("tr");
  for (const label of ["WEBSITE", "STATUS", "ACTION"]) {
    const th = document.createElement("th");
    th.textContent = label;
    row.append(th);
  }
  head.append(row);
  const body = document.createElement("tbody");
  for (const entry of entries) {
    const tr = document.createElement("tr");
    const h = document.createElement("td");
    h.textContent = entry.host;
    const s = document.createElement("td");
    s.textContent = entry.enabled ? "Blocked" : "Allowed";
    const a = document.createElement("td");
    if (entry.enabled) {
      const b = document.createElement("button");
      b.className = "btn";
      b.dataset.testid = "remove-blocklist-host";
      b.type = "button";
      b.textContent = `Remove ${entry.host}`;
      b.addEventListener(
        "click",
        () =>
          void messageClient
            .send({
              type: "control/set-blocklist",
              entries: entries.filter((x) => x.host !== entry.host),
            })
            .then(refresh)
            .then(() => say("Saved"))
            .catch(() => say("Could not update blocklist.")),
      );
      a.append(b);
    }
    tr.append(h, s, a);
    body.append(tr);
  }
  t.append(head, body);
  table.append(t);
  if (entries.length === 0) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "Your list is empty.";
    table.append(p);
  }
}
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!hostInput) return;
  const input = hostInput.value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  const error = document.querySelector<HTMLElement>("#blocklist-error");
  if (
    !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(
      input,
    )
  ) {
    if (error) error.textContent = "Enter a host name such as example.com.";
    return;
  }
  if (error) error.textContent = "";
  void messageClient
    .send({ type: "control/get-blocklist" })
    .then(({ entries }) => {
      if (entries.some((e) => e.host === input)) {
        if (error) error.textContent = "This site is already on your list.";
        return;
      }
      return messageClient.send({
        type: "control/set-blocklist",
        entries: [
          ...entries,
          { host: input, enabled: true, createdAt: Date.now() },
        ],
      });
    })
    .then(refresh)
    .then(() => {
      hostInput.value = "";
      say("Saved");
    })
    .catch(() => say("Could not update blocklist."));
});
document.querySelector("#reset-blocklist")?.addEventListener("click", () => {
  void messageClient
    .send({ type: "control/set-blocklist", entries: [] })
    .then(refresh)
    .then(() => say("Your list was reset."))
    .catch(() => say("Could not reset blocklist."));
});
document
  .querySelector<HTMLFormElement>("#capture-form")
  ?.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (!target.reportValidity()) return;
    const value = Number(target.value);
    const name = target.name;
    if (
      name !== "minDwellSeconds" &&
      name !== "minWords" &&
      name !== "minScrollPercent"
    )
      return;
    void messageClient
      .send({ type: "settings/set", capture: { [name]: value } })
      .then(() => say("Saved"))
      .catch(() => say("Could not save this setting."));
  });
document.querySelector("#export")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  if (!(button instanceof HTMLButtonElement)) return;
  button.disabled = true;
  button.textContent = "Working";
  void messageClient
    .send({ type: "control/export" })
    .then(({ json }) => {
      const parsed: unknown = JSON.parse(json);
      let count = 0;
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "docs" in parsed &&
        Array.isArray(parsed.docs)
      )
        count = parsed.docs.length;
      const url = URL.createObjectURL(
        new Blob([json], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "mnemos-export.json";
      link.click();
      URL.revokeObjectURL(url);
      say(`Exported ${count} items`);
    })
    .catch(() => say("Export failed or exceeds the 10 MB limit."))
    .finally(() => {
      button.disabled = false;
      button.textContent = "Export everything";
    });
});
document
  .querySelector("#delete-all")
  ?.addEventListener("click", () => openDeleteDialog());
function openDeleteDialog(): void {
  const backdrop = document.createElement("div");
  backdrop.className = "dialog-backdrop";
  const dialog = document.createElement("section");
  dialog.className = "dialog";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "delete-title");
  const title = document.createElement("h2");
  title.id = "delete-title";
  title.textContent = "Delete everything?";
  const body = document.createElement("p");
  body.textContent =
    "This removes every saved page, PDF and video from this device. It cannot be undone. Type DELETE to continue.";
  const input = document.createElement("input");
  input.className = "input";
  input.dataset.testid = "delete-confirmation";
  input.setAttribute("aria-label", "Type DELETE to confirm");
  input.autocomplete = "off";
  const actions = document.createElement("div");
  actions.className = "toolbar";
  const cancel = document.createElement("button");
  cancel.className = "btn";
  cancel.dataset.testid = "cancel-delete-all";
  cancel.textContent = "Cancel";
  const confirm = document.createElement("button");
  confirm.className = "btn btn--danger";
  confirm.dataset.testid = "confirm-delete-all";
  confirm.textContent = "Delete everything";
  confirm.disabled = true;
  input.addEventListener("input", () => {
    confirm.disabled = input.value !== "DELETE";
  });
  const close = (): void => {
    backdrop.remove();
    document.querySelector<HTMLButtonElement>("#delete-all")?.focus();
  };
  cancel.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const focusable = [input, cancel, confirm];
    const first = focusable[0],
      last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  });
  confirm.addEventListener("click", () => {
    confirm.disabled = true;
    confirm.textContent = "Working";
    void messageClient
      .send({ type: "control/delete-all", confirm: true })
      .then(() => refresh())
      .then(() => {
        close();
        say("Deleted everything");
      })
      .catch(() => {
        close();
        say("Could not delete data.");
      });
  });
  actions.append(cancel, confirm);
  dialog.append(title, body, input, actions);
  backdrop.append(dialog);
  document.body.append(backdrop);
  input.focus();
}
void refresh().catch(() => say("Could not load settings."));

import "../../src/ui/base.css";
import "../../src/ui/components.css";
import { messageClient } from "../../src/core/messaging/client";

document
  .querySelector<HTMLButtonElement>("#index-tabs")
  ?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    if (!(button instanceof HTMLButtonElement)) return;
    const status = document.querySelector<HTMLElement>("#status");
    button.disabled = true;
    button.textContent = "Working";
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
        button.disabled = false;
        button.textContent = "Index my open tabs";
      });
  });
document
  .querySelector<HTMLFormElement>("#search")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector<HTMLInputElement>("#search input");
    const url = new URL("search.html", document.baseURI);
    if (input?.value.trim())
      url.hash = new URLSearchParams({ q: input.value.trim() }).toString();
    window.location.assign(url.href);
  });

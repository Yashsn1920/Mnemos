import { messageClient } from "../../src/core/messaging/client";

const form = document.querySelector<HTMLFormElement>("#search-form");
const queryInput = document.querySelector<HTMLInputElement>("#query");
const status = document.querySelector<HTMLElement>("#status");
const results = document.querySelector<HTMLOListElement>("#results");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  void runSearch();
});

async function runSearch(): Promise<void> {
  if (!queryInput || !status || !results) return;
  status.textContent = "Searching…";
  results.replaceChildren();
  try {
    const response = await messageClient.send({
      type: "search/hybrid",
      query: queryInput.value,
    });
    for (const result of response.results) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = result.deepLink;
      link.textContent = result.title;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        void messageClient
          .send({ type: "result/open", url: result.deepLink })
          .catch(() => undefined);
      });
      const passage = document.createElement("p");
      passage.textContent = result.passage;
      item.append(
        link,
        document.createTextNode(` — ${result.domain}`),
        passage,
      );
      results.append(item);
    }
    status.textContent = `${response.results.length} results`;
  } catch {
    status.textContent = "Search failed.";
  }
}

import { messageClient } from "../../src/core/messaging/client";

const list = document.querySelector<HTMLOListElement>("#documents");
const status = document.querySelector<HTMLParagraphElement>("#status");
const refresh = document.querySelector<HTMLButtonElement>("#refresh");

if (!list || !status || !refresh)
  throw new Error("Debug page markup is incomplete.");

async function loadDocuments(): Promise<void> {
  status.textContent = "Loading…";
  try {
    const { docs } = await messageClient.send({ type: "debug/list-docs" });
    list.replaceChildren();
    for (const doc of docs) {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const link = document.createElement("a");
      title.textContent = doc.title || "Untitled page";
      link.textContent = ` — ${doc.url}`;
      link.href = doc.url;
      item.append(title, link, document.createTextNode(` (${doc.status})`));
      list.append(item);
    }
    status.textContent = `${docs.length} stub document(s)`;
  } catch (error) {
    status.textContent =
      error instanceof Error ? error.message : "Unable to load records.";
  }
}

refresh.addEventListener("click", () => void loadDocuments());
void loadDocuments();

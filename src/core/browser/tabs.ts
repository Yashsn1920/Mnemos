import { browser } from "wxt/browser";

export async function openHttpUrl(rawUrl: string): Promise<void> {
  const url = new URL(rawUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:")
    throw new TypeError("Only HTTP and HTTPS result URLs can be opened.");
  await browser.tabs.create({ url: url.href });
}

export async function listHttpTabs(): Promise<
  Array<{ id: number; url: string; title: string; incognito: boolean }>
> {
  const tabs = await browser.tabs.query({});
  return tabs.flatMap((tab) => {
    if (tab.id === undefined || !tab.url) return [];
    try {
      const url = new URL(tab.url);
      return url.protocol === "http:" || url.protocol === "https:"
        ? [
            {
              id: tab.id,
              url: url.href,
              title: tab.title ?? "",
              incognito: tab.incognito,
            },
          ]
        : [];
    } catch {
      return [];
    }
  });
}

export function requestTabExtraction(tabId: number): Promise<unknown> {
  return browser.tabs.sendMessage(tabId, { type: "page/index-tab" });
}

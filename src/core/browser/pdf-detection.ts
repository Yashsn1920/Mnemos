import { browser } from "wxt/browser";
import { isPdfResponse } from "../../sources/pdf/detect";

interface PdfCandidate {
  url: string;
  incognito: boolean;
}

export function observePdfTabs(
  onOnlinePdf: (url: string) => void,
  onLocalPdf: (url: string) => void,
): void {
  let activeTabId: number | undefined;
  let activeSince = Date.now();
  const candidates = new Map<number, PdfCandidate>();

  browser.webRequest.onHeadersReceived.addListener(
    (details) => {
      const contentType = details.responseHeaders?.find(
        (header) => header.name.toLowerCase() === "content-type",
      )?.value;
      if (details.tabId < 0 || !isPdfResponse(details.url, contentType))
        return undefined;
      void browser.tabs
        .get(details.tabId)
        .then((tab) =>
          candidates.set(details.tabId, {
            url: details.url,
            incognito: tab.incognito,
          }),
        )
        .catch(() => undefined);
      return undefined;
    },
    { urls: ["http://*/*", "https://*/*"] },
    ["responseHeaders"],
  );

  browser.tabs.onUpdated.addListener((tabId, change, tab) => {
    const url = change.url ?? tab.url;
    if (!url) return;
    if (url.startsWith("file:") && /\.pdf(?:$|[?#])/i.test(url))
      onLocalPdf(url);
    else if (isPdfResponse(url)) {
      candidates.set(tabId, { url, incognito: tab.incognito });
      if (tabId === activeTabId) activeSince = Date.now();
    }
  });

  browser.tabs.onActivated.addListener((active) => {
    activeTabId = active.tabId;
    activeSince = Date.now();
    void browser.tabs
      .get(active.tabId)
      .then((tab) => {
        if (tab.url && isPdfResponse(tab.url))
          candidates.set(active.tabId, {
            url: tab.url,
            incognito: tab.incognito,
          });
      })
      .catch(() => undefined);
  });

  void browser.tabs
    .query({ active: true, currentWindow: true })
    .then((tabs) => {
      const tab = tabs[0];
      if (tab?.id !== undefined) {
        activeTabId = tab.id;
        if (tab.url && isPdfResponse(tab.url))
          candidates.set(tab.id, { url: tab.url, incognito: tab.incognito });
      }
    });

  setInterval(() => {
    if (activeTabId === undefined || Date.now() - activeSince < 30_000) return;
    const candidate = candidates.get(activeTabId);
    if (
      !candidate ||
      candidate.incognito ||
      !/^https:\/\//i.test(candidate.url)
    )
      return;
    onOnlinePdf(candidate.url);
    candidates.delete(activeTabId);
  }, 1_000);
}

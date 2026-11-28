import fixtures from "../../fixtures.json";
import { fetchAndParsePdf } from "../src/pdf";

const allowedHosts = new Set(
  fixtures.flatMap(({ url }) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" ? [parsed.hostname] : [];
    } catch {
      return [];
    }
  }),
);

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender) => {
    if (sender.id !== browser.runtime.id || !sender.url?.startsWith(browser.runtime.getURL(""))) {
      return Promise.resolve({ status: "unauthorized-sender" });
    }
    if (
      typeof message !== "object"
      || message === null
      || !("type" in message)
      || message.type !== "fetch-and-parse-pdf"
      || !("url" in message)
      || typeof message.url !== "string"
    ) {
      return Promise.resolve({ status: "invalid-request" });
    }

    let parsed: URL;
    try {
      parsed = new URL(message.url);
    } catch {
      return Promise.resolve({ status: "invalid-url", requestedUrl: message.url });
    }
    if (parsed.protocol !== "https:" || !allowedHosts.has(parsed.hostname)) {
      return Promise.resolve({ status: "unsupported-url", requestedUrl: message.url });
    }
    return fetchAndParsePdf(parsed.href);
  });
});

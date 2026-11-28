import { messageClient } from "../src/core/messaging/client";

export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  runAt: "document_idle",
  main() {
    void messageClient
      .send({
        type: "page/seen",
        title: document.title,
        url: location.href,
      })
      .catch(() => {
        // The browser may reject extension messaging on restricted pages.
      });
  },
});

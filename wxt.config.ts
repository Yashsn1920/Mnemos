import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "Mnemos",
    description: "Find pages you have already seen.",
    version: "0.1.0",
    permissions: [
      "storage",
      "unlimitedStorage",
      "tabs",
      "idle",
      "webNavigation",
      "webRequest",
      "http://*/*",
      "https://*/*",
    ],
    browser_specific_settings: {
      gecko: {
        id: "mnemos@local-first.example",
        strict_min_version: "140.0",
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'",
    },
  },
});

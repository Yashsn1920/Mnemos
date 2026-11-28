import { defineConfig } from "wxt";

export default defineConfig({
  vite: () => ({
    build: { assetsInlineLimit: 0 },
  }),
  manifest: {
    name: "Mnemos",
    description: "Find pages you have already seen.",
    version: "0.1.0",
    permissions: [
      "unlimitedStorage",
      "tabs",
      "idle",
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
      gecko_android: {
        strict_min_version: "142.0",
      },
    },
    content_security_policy: {
      extension_pages:
        "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
});

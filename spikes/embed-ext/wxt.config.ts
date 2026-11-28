import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "Mnemos Embedding Spike",
    description: "Local-only Stage 0 embedding experiment",
    version: "0.0.1",
    browser_specific_settings: {
      gecko: {
        id: "mnemos-embed-spike@example.org",
        strict_min_version: "128.0",
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
  webExt: {
    binaries: {
      firefox: "/usr/bin/zen-browser",
    },
  },
});

import { defineConfig } from "wxt";
import fixtures from "../fixtures.json";

const fixtureHosts = [...new Set(
  fixtures.flatMap(({ url }) => {
    try {
      const fixtureUrl = new URL(url);
      const hosts = fixtureUrl.protocol === "https:" ? [`https://${fixtureUrl.host}/*`] : [];
      const redirectTarget = fixtureUrl.searchParams.get("url");
      if (redirectTarget) {
        const target = new URL(redirectTarget);
        if (target.protocol === "https:") hosts.push(`https://${target.host}/*`);
      }
      return hosts;
    } catch {
      return [];
    }
  }),
)];

export default defineConfig({
  manifest: {
    name: "Mnemos PDF Fetch Spike",
    description: "Stage 0 browser-side PDF fetch and parse experiment",
    version: "0.0.1",
    permissions: fixtureHosts,
    browser_action: {
      default_title: "PDF fetch test",
      default_popup: "popup.html",
    },
    browser_specific_settings: {
      gecko: {
        id: "mnemos-pdf-fetch-spike@example.org",
        strict_min_version: "128.0",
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

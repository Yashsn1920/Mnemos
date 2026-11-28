import {
  createMessageRouter,
  type HandlerMap,
} from "../src/core/messaging/protocol";
import { resumeJobsOnStartup } from "../src/core/jobs/startup";
import { ingestWebPage } from "../src/core/capture/ingest";
import { privacyRejection } from "../src/core/capture/privacy";
import { getSettings } from "../src/core/settings";
import { searchLexical } from "../src/core/search/lexical";
import { searchHybrid } from "../src/core/search/hybrid";
import { startEmbeddingScheduler } from "../src/core/jobs/embedding-scheduler";
import {
  deleteAll,
  deleteDoc,
  deleteDomain,
  exportAll,
  getBlocklist,
  getStats,
  pauseSite,
  setBlocklist,
} from "../src/core/privacy/controls";
import { setSettings } from "../src/core/settings";
import { openHttpUrl } from "../src/core/browser/tabs";
import { listHttpTabs, requestTabExtraction } from "../src/core/browser/tabs";
import { z } from "zod";
import { observePdfTabs } from "../src/core/browser/pdf-detection";
import { queuePdfFetch } from "../src/sources/pdf/jobs";
import { recordUnsupportedLocalPdf } from "../src/sources/pdf/ingest";
import { ingestYoutube } from "../src/sources/youtube/ingest";
import { database } from "../src/core/storage/database";
import {
  addRuntimeMessageListener,
  addStartupListener,
  extensionId,
  extensionOrigin,
} from "../src/core/browser/runtime";

const handlers: HandlerMap = {
  "page/config": async () => {
    const settings = await getSettings();
    return { paused: settings.paused, capture: settings.capture };
  },
  "page/capture": async (request, sender) => {
    if (new TextEncoder().encode(request.text).byteLength > 200_000)
      return { accepted: false, reason: "text-too-large" };
    const settings = await getSettings();
    if (settings.paused) return { accepted: false, reason: "paused" };
    const customBlockedHosts = (await database.blocklist.toArray())
      .filter((item) => item.enabled)
      .map((item) => item.host);
    const rejection = privacyRejection(
      request.url,
      false,
      Boolean(sender.tab?.incognito),
      customBlockedHosts,
    );
    if (rejection) return { accepted: false, reason: rejection };
    const doc = await ingestWebPage({
      url: request.url,
      canonicalHref: request.canonicalUrl,
      title: request.title,
      text: request.text,
      readSeconds: request.readSeconds,
      truncated: request.truncated,
    });
    return { accepted: true, docId: doc.id };
  },
  "search/lexical": async (request) => ({
    results: (await searchLexical(request.query, 20)).map(
      ({ doc, chunk, score }) => ({
        title: doc.title,
        url: doc.url,
        domain: doc.domain,
        passage: chunk.text,
        score,
      }),
    ),
  }),
  "search/hybrid": async (request) => ({
    results: (await searchHybrid(request.query, 20)).map(
      ({ title, url, deepLink, domain, passage, score }) => ({
        title,
        url,
        deepLink,
        domain,
        passage,
        score,
      }),
    ),
  }),
  "settings/get": async () => ({ settings: await getSettings() }),
  "settings/set": async (request) => {
    const patch: { paused?: boolean; capture?: typeof request.capture } = {};
    if (request.paused !== undefined) patch.paused = request.paused;
    if (request.capture !== undefined) patch.capture = request.capture;
    return { settings: await setSettings(patch) };
  },
  "control/get-blocklist": async () => ({ entries: await getBlocklist() }),
  "control/set-blocklist": async (request) => {
    await setBlocklist(request.entries);
    return { saved: request.entries.length };
  },
  "control/pause-site": async (request) => {
    await pauseSite(request.host, request.paused);
    return { paused: request.paused };
  },
  "control/delete-doc": async (request) => {
    await deleteDoc(request.id);
    return { deleted: true };
  },
  "control/delete-domain": async (request) => ({
    deleted: await deleteDomain(request.host),
  }),
  "control/delete-all": async () => {
    await deleteAll();
    return { deleted: true };
  },
  "control/export": async () => {
    const json = JSON.stringify(await exportAll());
    if (json.length > 10_000_000)
      throw new RangeError("Export exceeds the 10 MB message limit.");
    return { json };
  },
  "control/stats": async () => getStats(),
  "result/open": async (request) => {
    await openHttpUrl(request.url);
    return { opened: true };
  },
  "index/open-tabs": async () => {
    const tabs = await listHttpTabs();
    const blocklist = (await database.blocklist.toArray())
      .filter((entry) => entry.enabled)
      .map((entry) => entry.host);
    let accepted = 0;
    let skipped = 0;
    let next = 0;
    const worker = async () => {
      while (next < tabs.length) {
        const tab = tabs[next++];
        if (!tab) continue;
        if (privacyRejection(tab.url, false, tab.incognito, blocklist)) {
          skipped++;
          continue;
        }
        try {
          const response = z
            .object({
              title: z.string().max(500),
              url: z.string().url(),
              canonicalUrl: z.string().url().optional(),
              text: z.string().max(200_000),
              truncated: z.boolean(),
            })
            .strict()
            .safeParse(await requestTabExtraction(tab.id));
          if (!response.success) {
            skipped++;
            continue;
          }
          await ingestWebPage({
            ...response.data,
            readSeconds: 0,
            truncated: response.data.truncated,
            source: "open-tabs",
          });
          accepted++;
        } catch {
          skipped++;
        }
      }
    };
    await Promise.all([worker(), worker()]);
    return { accepted, skipped };
  },
  "youtube/capture": async (request, sender) => {
    const url = new URL(request.url);
    if (
      url.hostname !== "www.youtube.com" ||
      url.pathname !== "/watch" ||
      url.searchParams.get("v") !== request.videoId
    )
      return { accepted: false, reason: "video-id-mismatch" };
    const settings = await getSettings();
    if (settings.paused) return { accepted: false, reason: "paused" };
    const blocklist = (await database.blocklist.toArray())
      .filter((item) => item.enabled)
      .map((item) => item.host);
    const rejection = privacyRejection(
      request.url,
      false,
      Boolean(sender.tab?.incognito),
      blocklist,
    );
    if (rejection) return { accepted: false, reason: rejection };
    const doc = await ingestYoutube(
      request.url,
      {
        videoId: request.videoId,
        title: request.title,
        channel: request.channel,
        description: request.description,
        chapters: request.chapters,
        strategy: request.strategy,
      },
      request.watchedSeconds,
    );
    return { accepted: true, docId: doc.id };
  },
};

const router = createMessageRouter(handlers, extensionOrigin(), extensionId());

export default defineBackground(() => {
  addRuntimeMessageListener(router);
  addStartupListener(() => {
    void resumeJobsOnStartup().catch((error: unknown) => {
      logger.error("jobs.resume-failed", { error: errorMessage(error) });
    });
    startEmbeddingScheduler();
  });
  startEmbeddingScheduler();
  observePdfTabs(
    (url) => {
      void queuePdfFetch(url);
    },
    (url) => {
      void recordUnsupportedLocalPdf(url);
    },
  );
  void resumeJobsOnStartup().catch((error: unknown) => {
    logger.error("jobs.initialization-failed", { error: errorMessage(error) });
  });
});

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

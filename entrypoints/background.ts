import {
  createMessageRouter,
  type HandlerMap,
} from "../src/core/messaging/protocol";
import { logger } from "../src/core/logger";
import { resumeJobsOnStartup } from "../src/core/jobs/startup";
import { storeStubDocument } from "../src/core/privacy/stub-documents";
import { database } from "../src/core/storage/database";
import {
  addRuntimeMessageListener,
  addStartupListener,
  extensionId,
  extensionOrigin,
} from "../src/core/browser/runtime";

const handlers: HandlerMap = {
  "page/seen": async (request) => {
    const doc = await storeStubDocument(request.title, request.url, database);
    logger.info("debug.stub-document-added", {
      docId: doc.id,
      domain: doc.domain,
    });
    return { accepted: true, docId: doc.id };
  },
  "debug/list-docs": async () => {
    const docs = await database.docs
      .orderBy("lastSeen")
      .reverse()
      .limit(200)
      .toArray();
    return {
      docs: docs.map(({ id, title, url, status }) => ({
        id,
        title,
        url,
        status,
      })),
    };
  },
};

const router = createMessageRouter(handlers, extensionOrigin(), extensionId());

export default defineBackground(() => {
  addRuntimeMessageListener(router);
  addStartupListener(() => {
    void resumeJobsOnStartup().catch((error: unknown) => {
      logger.error("jobs.resume-failed", { error: errorMessage(error) });
    });
  });
  void resumeJobsOnStartup().catch((error: unknown) => {
    logger.error("jobs.initialization-failed", { error: errorMessage(error) });
  });
});

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

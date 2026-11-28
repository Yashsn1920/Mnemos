import type { MnemosDatabase } from "../storage/database";
import type { DocRecord } from "../storage/models";

export async function storeStubDocument(
  title: string,
  rawUrl: string,
  db: MnemosDatabase,
  now = Date.now(),
  makeId = (): string => `stub-${crypto.randomUUID()}`,
): Promise<DocRecord> {
  const url = new URL(rawUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("Only HTTP and HTTPS pages can be recorded.");
  }
  const doc: DocRecord = {
    id: makeId(),
    type: "web",
    url: url.href,
    canonicalUrl: url.href,
    title: title.slice(0, 500),
    domain: url.hostname.toLowerCase(),
    firstSeen: now,
    lastSeen: now,
    readSeconds: 0,
    contentHash: "",
    chunkCount: 0,
    status: "pending",
    source: "passive",
    meta: { stage: 1, stub: true },
  };
  await db.docs.add(doc);
  return doc;
}

import { database, type MnemosDatabase } from "../../core/storage/database";
import type { ChunkRecord, DocRecord } from "../../core/storage/models";
import { canonicalizeUrl } from "../../core/capture/canonical";
import { JobQueue } from "../../core/jobs/queue";
import {
  chunkPdfPages,
  averagePdfCharacters,
  removeRepeatedLines,
} from "./text";
import { parsePdfInWorker } from "./parser";
import { rebuildLexicalIndex } from "../../core/search/lexical";

async function hash(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function ingestOnlinePdf(
  urlValue: string,
  bytes: Uint8Array,
  readSeconds = 30,
  db: MnemosDatabase = database,
): Promise<DocRecord> {
  const url = new URL(urlValue);
  const canonicalUrl = canonicalizeUrl(url.href);
  const id = await hash(new TextEncoder().encode(canonicalUrl));
  const contentHash = await hash(bytes);
  const parsed = await parsePdfInWorker(bytes);
  const pages = removeRepeatedLines(parsed.pages);
  const title =
    parsed.title ||
    decodeURIComponent(url.pathname.split("/").pop() || "PDF").replace(
      /\.pdf$/i,
      "",
    );
  const noText = averagePdfCharacters(pages) < 20;
  const outputChunks = noText ? [] : chunkPdfPages(title, pages);
  const now = Date.now();
  const prior = await db.docs.get(id);
  const doc: DocRecord = {
    id,
    type: "pdf",
    url: url.href,
    canonicalUrl,
    title: title.slice(0, 500),
    domain: url.hostname.toLowerCase(),
    firstSeen: prior?.firstSeen ?? now,
    lastSeen: now,
    readSeconds: (prior?.readSeconds ?? 0) + Math.max(0, readSeconds),
    contentHash,
    chunkCount: outputChunks.length,
    status: noText ? "no-text" : "pending",
    source: "passive",
    meta: { pageCount: parsed.pageCount },
  };
  const chunks: ChunkRecord[] = outputChunks.map((chunk) => ({
    id: `${id}:${chunk.ordinal}`,
    docId: id,
    ordinal: chunk.ordinal,
    text: chunk.text,
    embedText: chunk.embedText,
    locator: chunk.locator,
  }));
  await db.transaction("rw", [db.docs, db.chunks, db.jobs], async () => {
    await db.docs.put(doc);
    await db.chunks.where("docId").equals(id).delete();
    await db.chunks.bulkPut(chunks);
    if (chunks.length)
      await new JobQueue(db).enqueue("embed-chunks", {
        docId: id,
        chunkIds: chunks.map((chunk) => chunk.id),
      });
  });
  await rebuildLexicalIndex(db);
  return doc;
}

export async function recordUnsupportedLocalPdf(
  urlValue: string,
  db: MnemosDatabase = database,
): Promise<DocRecord> {
  const url = new URL(urlValue);
  if (url.protocol !== "file:")
    throw new TypeError("Expected a local file URL");
  const id = await hash(new TextEncoder().encode(url.href));
  const prior = await db.docs.get(id);
  const now = Date.now();
  const doc: DocRecord = {
    id,
    type: "pdf",
    url: url.href,
    canonicalUrl: url.href,
    title: decodeURIComponent(url.pathname.split("/").pop() || "PDF"),
    domain: "",
    firstSeen: prior?.firstSeen ?? now,
    lastSeen: now,
    readSeconds: prior?.readSeconds ?? 0,
    contentHash: "",
    chunkCount: 0,
    status: "unsupported-local",
    source: "passive",
  };
  await db.docs.put(doc);
  return doc;
}

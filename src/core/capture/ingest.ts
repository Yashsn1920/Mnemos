import { database, type MnemosDatabase } from "../storage/database";
import type { ChunkRecord, DocRecord } from "../storage/models";
import { chunkText } from "./chunker";
import { canonicalizeUrl } from "./canonical";
import { rebuildLexicalIndex } from "../search/lexical";

export interface IngestInput {
  url: string;
  canonicalHref?: string;
  title: string;
  text: string;
  readSeconds: number;
  truncated: boolean;
  source?: "passive" | "open-tabs";
  now?: number;
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function changeRatio(previous: string, next: string): number {
  if (!previous) return 1;
  const a = tokenCounts(previous);
  const b = tokenCounts(next);
  let different = 0;
  let totalA = 0;
  let totalB = 0;
  for (const [token, count] of a) {
    totalA += count;
    different += Math.abs(count - (b.get(token) ?? 0));
  }
  for (const count of b.values()) totalB += count;
  for (const [token, count] of b) if (!a.has(token)) different += count;
  return different / Math.max(1, totalA, totalB);
}

function tokenCounts(value: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of value.toLowerCase().split(/\W+/).filter(Boolean))
    counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}

export async function ingestWebPage(
  input: IngestInput,
  db: MnemosDatabase = database,
): Promise<DocRecord> {
  const canonicalUrl = canonicalizeUrl(input.url, input.canonicalHref);
  const url = new URL(input.url);
  const text = input.text.slice(0, 200_000);
  const contentHash = await sha256(text);
  const now = input.now ?? Date.now();
  const id = await sha256(canonicalUrl);
  const prior = await db.docs.get(id);
  const priorChunks = prior
    ? await db.chunks.where("docId").equals(id).toArray()
    : [];
  const previousText = priorChunks.map((chunk) => chunk.text).join(" ");
  const changed = !prior || changeRatio(previousText, text) >= 0.25;
  const chunks: ChunkRecord[] = changed
    ? chunkText(input.title, text).map((chunk) => ({
        ...chunk,
        id: `${id}:${chunk.ordinal}`,
        docId: id,
      }))
    : priorChunks;
  const doc: DocRecord = {
    id,
    type: "web",
    url: url.href,
    canonicalUrl,
    title: input.title.slice(0, 500),
    domain: url.hostname.toLowerCase(),
    firstSeen: prior?.firstSeen ?? now,
    lastSeen: now,
    readSeconds: (prior?.readSeconds ?? 0) + Math.max(0, input.readSeconds),
    contentHash,
    chunkCount: chunks.length,
    status: "indexed",
    source: input.source ?? "passive",
    meta: { truncated: input.truncated },
  };
  await db.transaction("rw", db.docs, db.chunks, db.jobs, async () => {
    await db.docs.put(doc);
    if (changed) {
      await db.chunks.where("docId").equals(id).delete();
      await db.chunks.bulkPut(chunks);
      const jobId = `embed:${id}:${contentHash}`;
      await db.jobs.put({
        id: jobId,
        type: "embed-chunks",
        payload: { docId: id, chunkIds: chunks.map((chunk) => chunk.id) },
        status: "queued",
        attempts: 0,
        createdAt: now,
        updatedAt: now,
        nextRunAt: now,
      });
    }
  });
  await rebuildLexicalIndex(db);
  return doc;
}

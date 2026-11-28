import { database, type MnemosDatabase } from "../../core/storage/database";
import type { ChunkRecord, DocRecord } from "../../core/storage/models";
import { canonicalizeUrl } from "../../core/capture/canonical";
import { JobQueue } from "../../core/jobs/queue";
import type { YoutubeMetadata } from "./extract";
import { rebuildLexicalIndex } from "../../core/search/lexical";

async function hash(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function ingestYoutube(
  urlValue: string,
  value: YoutubeMetadata,
  watchedSeconds: number,
  db: MnemosDatabase = database,
): Promise<DocRecord> {
  const parsedUrl = new URL(urlValue);
  if (parsedUrl.searchParams.get("v") !== value.videoId)
    throw new TypeError("YouTube video ID does not match the watch URL.");
  parsedUrl.search = "";
  parsedUrl.searchParams.set("v", value.videoId);
  const canonicalUrl = canonicalizeUrl(parsedUrl.href);
  const id = await hash(canonicalUrl);
  const prior = await db.docs.get(id);
  const now = Date.now();
  const chapters = value.chapters.map(({ title, seconds, embed }) => ({
    title,
    seconds,
    embed,
  }));
  const descriptionText = [value.title, value.channel, value.description]
    .filter(Boolean)
    .join(". ")
    .trim();
  const bodies = [
    descriptionText,
    ...chapters
      .filter((chapter) => chapter.embed)
      .map((chapter) => `${value.title}. ${chapter.title}`),
  ].filter(Boolean);
  const chunks: ChunkRecord[] = bodies.map((text, ordinal) => ({
    id: `${id}:${ordinal}`,
    docId: id,
    ordinal,
    text,
    embedText: text,
    locator:
      ordinal === 0
        ? { kind: "none" }
        : {
            kind: "yt-time",
            seconds:
              chapters.filter((chapter) => chapter.embed)[ordinal - 1]
                ?.seconds ?? 0,
          },
  }));
  const doc: DocRecord = {
    id,
    type: "youtube",
    url: urlValue,
    canonicalUrl,
    title: value.title,
    domain: "youtube.com",
    firstSeen: prior?.firstSeen ?? now,
    lastSeen: now,
    readSeconds: (prior?.readSeconds ?? 0) + Math.max(0, watchedSeconds),
    contentHash: await hash(JSON.stringify(value)),
    chunkCount: chunks.length,
    status: "pending",
    source: "passive",
    meta: {
      videoId: value.videoId,
      channel: value.channel,
      chapters,
      extractionStrategy: value.strategy,
    },
  };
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

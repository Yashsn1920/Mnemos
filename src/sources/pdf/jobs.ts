import { z } from "zod";
import { JobQueue } from "../../core/jobs/queue";
import { database, type MnemosDatabase } from "../../core/storage/database";
import { fetchPdfBytes } from "./fetch";
import { ingestOnlinePdf } from "./ingest";

const payloadSchema = z.object({ url: z.string().url().max(4_096) }).strict();

export async function queuePdfFetch(
  url: string,
  db: MnemosDatabase = database,
): Promise<void> {
  const existing = await db.docs.where("url").equals(url).first();
  if (existing?.status === "indexed" || existing?.status === "pending") return;
  const id = `pdf:${await crypto.subtle.digest("SHA-256", new TextEncoder().encode(url)).then((digest) => [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join(""))}`;
  if (await db.jobs.get(id)) return;
  const now = Date.now();
  await db.jobs.put({
    id,
    type: "fetch-pdf",
    payload: { url },
    status: "queued",
    attempts: 0,
    createdAt: now,
    updatedAt: now,
    nextRunAt: now,
  });
}

export async function processOnePdfJob(
  db: MnemosDatabase = database,
): Promise<boolean> {
  const queue = new JobQueue(db);
  const job = await queue.claimNext("fetch-pdf");
  if (!job) return false;
  let url = "";
  try {
    const payload = payloadSchema.parse(job.payload);
    url = payload.url;
    const key = `pdf-bytes:${job.id}`;
    const saved = await db.kv.get(key);
    let bytes: Uint8Array;
    if (saved?.value instanceof ArrayBuffer)
      bytes = new Uint8Array(saved.value);
    else {
      bytes = await fetchPdfBytes(url);
      await db.kv.put({ key, value: bytes.slice().buffer });
    }
    await ingestOnlinePdf(url, bytes, 30, db);
    await db.kv.delete(key);
    await queue.complete(job.id);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message.slice(0, 500)
        : String(error).slice(0, 500);
    if (/pdf-http-(401|403|404)/.test(message))
      await db.jobs.update(job.id, {
        status: "failed",
        updatedAt: Date.now(),
        lastError: message,
      });
    else await queue.fail(job.id, error);
    if (url) {
      const parsed = new URL(url);
      const idBytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(url),
      );
      const id = `pdf:${[...new Uint8Array(idBytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
      const now = Date.now();
      await db.docs.put({
        id,
        type: "pdf",
        url,
        canonicalUrl: url,
        title: decodeURIComponent(parsed.pathname.split("/").pop() || "PDF"),
        domain: parsed.hostname.toLowerCase(),
        firstSeen: now,
        lastSeen: now,
        readSeconds: 30,
        contentHash: "",
        chunkCount: 0,
        status: "failed",
        failReason: message,
        source: "passive",
      });
    }
  }
  return true;
}

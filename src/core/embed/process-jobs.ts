import { z } from "zod";
import { JobQueue } from "../jobs/queue";
import { database, type MnemosDatabase } from "../storage/database";
import type { ChunkRecord } from "../storage/models";
import { quantizeVector } from "./quantize";

const payloadSchema = z
  .object({ docId: z.string(), chunkIds: z.array(z.string()).max(100_000) })
  .strict();
export type EmbedBatch = (texts: string[]) => Promise<Float32Array[]>;

export async function processOneEmbeddingJob(
  embed: EmbedBatch,
  db: MnemosDatabase = database,
): Promise<boolean> {
  const queue = new JobQueue(db);
  const job = await queue.claimNext("embed-chunks");
  if (!job) return false;
  try {
    if (job.type !== "embed-chunks")
      throw new TypeError(`Unsupported job type: ${job.type}`);
    const payload = payloadSchema.parse(job.payload);
    const chunks = await db.chunks.bulkGet(payload.chunkIds);
    const valid = chunks.filter(
      (chunk): chunk is ChunkRecord =>
        chunk !== undefined && chunk.vec === undefined,
    );
    const batch = valid.slice(0, 8);
    if (batch.length > 0) {
      const vectors = await embed(batch.map((chunk) => chunk.embedText));
      if (vectors.length !== batch.length)
        throw new Error("Embedding response count mismatch");
      const completedIds = new Set(batch.map((chunk) => chunk.id));
      const remainingIds = valid
        .filter((chunk) => !completedIds.has(chunk.id))
        .map((chunk) => chunk.id);
      await db.transaction("rw", db.chunks, db.jobs, db.docs, async () => {
        for (let index = 0; index < batch.length; index++) {
          const chunk = batch[index];
          const vector = vectors[index];
          if (!chunk || !vector || vector.length !== 384)
            throw new Error("Embedding dimensions mismatch");
          await db.chunks.update(chunk.id, { vec: quantizeVector(vector) });
        }
        await db.jobs.update(job.id, {
          status: remainingIds.length ? "queued" : "done",
          payload: { docId: payload.docId, chunkIds: remainingIds },
          updatedAt: Date.now(),
          nextRunAt: Date.now(),
          lastError: undefined,
        });
        if (remainingIds.length === 0)
          await db.docs.update(payload.docId, { status: "indexed" });
      });
      const { invalidateVectorMatrix } = await import("../search/vectors");
      invalidateVectorMatrix();
    } else await queue.complete(job.id);
  } catch (error) {
    await queue.fail(job.id, error);
  }
  return true;
}

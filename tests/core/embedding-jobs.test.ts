import { afterEach, describe, expect, it } from "vitest";
import { processOneEmbeddingJob } from "../../src/core/embed/process-jobs";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("resumable embedding jobs", () => {
  const db = new MnemosDatabase(`embedding-${crypto.randomUUID()}`);
  afterEach(async () => {
    await db.delete();
  });

  it("commits one batch and resumes remaining chunk IDs without duplicate vectors", async () => {
    const now = Date.now();
    const ids = Array.from({ length: 10 }, (_, ordinal) => `chunk-${ordinal}`);
    await db.chunks.bulkPut(
      ids.map((id, ordinal) => ({
        id,
        docId: "doc",
        ordinal,
        text: `text ${ordinal}`,
        embedText: `title text ${ordinal}`,
        locator: { kind: "none" as const },
      })),
    );
    await db.jobs.put({
      id: "job",
      type: "embed-chunks",
      payload: { docId: "doc", chunkIds: ids },
      status: "queued",
      attempts: 0,
      createdAt: now,
      updatedAt: now,
      nextRunAt: now,
    });
    let calls = 0;
    const embed = async (texts: string[]) => {
      calls++;
      return texts.map(() =>
        Float32Array.from({ length: 384 }, (_, index) => (index === 0 ? 1 : 0)),
      );
    };
    expect(await processOneEmbeddingJob(embed, db)).toBe(true);
    expect(
      await db.chunks.filter((chunk) => chunk.vec !== undefined).count(),
    ).toBe(8);
    expect((await db.jobs.get("job"))?.status).toBe("queued");
    expect(await processOneEmbeddingJob(embed, db)).toBe(true);
    const embedded = await db.chunks
      .filter((chunk) => chunk.vec !== undefined)
      .count();
    expect(embedded).toBe(10);
    expect(calls).toBe(2);
    expect((await db.jobs.get("job"))?.status).toBe("done");
  });
});

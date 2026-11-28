import { describe, expect, it } from "vitest";
import { JobQueue, retryDelay } from "../../src/core/jobs/queue";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("resumable job queue", () => {
  it("recovers a worker interrupted mid-job and commits the result once", async () => {
    const dbName = `jobs-resume-${crypto.randomUUID()}`;
    const db = new MnemosDatabase(dbName);
    await db.open();
    let now = 1_000;
    const firstQueue = new JobQueue(db, {
      now: () => now,
      makeId: () => "job-1",
    });
    const job = await firstQueue.enqueue("index-open-tab", {
      url: "https://example.com/",
    });
    const claimed = await firstQueue.claimNext();
    expect(claimed?.id).toBe(job.id);
    await expect(
      firstQueue.executeClaimed(claimed!, async () => {
        throw new Error("simulated worker termination");
      }),
    ).rejects.toThrow("simulated worker termination");
    expect((await db.jobs.get(job.id))?.status).toBe("running");

    db.close();
    const restartedDb = new MnemosDatabase(dbName);
    await restartedDb.open();
    now += 5_000;
    const restartedQueue = new JobQueue(restartedDb, { now: () => now });
    expect(await restartedQueue.recoverInterrupted()).toBe(1);

    const completedIds: string[] = [];
    expect(
      await restartedQueue.runOne(async (resumed) => {
        completedIds.push(resumed.id);
      }),
    ).toBe(true);
    expect(
      await restartedQueue.runOne(async (resumed) => {
        completedIds.push(resumed.id);
      }),
    ).toBe(false);
    expect(completedIds).toEqual([job.id]);
    expect((await restartedDb.jobs.get(job.id))?.status).toBe("done");
    restartedDb.close();
    await restartedDb.delete();
  });

  it("atomically gives concurrent workers different jobs", async () => {
    const db = new MnemosDatabase(`jobs-claim-${crypto.randomUUID()}`);
    await db.open();
    let id = 0;
    const queue = new JobQueue(db, { makeId: () => `job-${++id}` });
    await queue.enqueue("index-open-tab", { n: 1 });
    await queue.enqueue("index-open-tab", { n: 2 });
    const claimed = await Promise.all([queue.claimNext(), queue.claimNext()]);
    expect(new Set(claimed.map((job) => job?.id)).size).toBe(2);
    db.close();
    await db.delete();
  });

  it("requeues failed work only after its exponential backoff", async () => {
    const db = new MnemosDatabase(`jobs-retry-${crypto.randomUUID()}`);
    await db.open();
    let now = 10_000;
    const queue = new JobQueue(db, {
      now: () => now,
      makeId: () => "retry-job",
      baseBackoffMs: 2_000,
    });
    const job = await queue.enqueue("fetch-pdf", {
      url: "https://example.com/paper.pdf",
    });
    await queue.claimNext();
    await queue.fail(job.id, new Error("temporary failure"));

    const retry = await db.jobs.get(job.id);
    expect(retry?.status).toBe("queued");
    expect(retry?.nextRunAt).toBe(now + 2_000);
    expect(await queue.claimNext()).toBeUndefined();
    now += 2_000;
    expect((await queue.claimNext())?.id).toBe(job.id);
    db.close();
    await db.delete();
  });

  it("uses capped exponential retry delays", () => {
    expect(retryDelay(1, 1_000, 4_000)).toBe(1_000);
    expect(retryDelay(3, 1_000, 4_000)).toBe(4_000);
    expect(retryDelay(8, 1_000, 4_000)).toBe(4_000);
  });
});

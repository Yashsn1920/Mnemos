import type { MnemosDatabase } from "../storage/database";
import type { JobRecord, JobType } from "../storage/models";

export interface JobQueueOptions {
  now?: () => number;
  makeId?: () => string;
  baseBackoffMs?: number;
  maxBackoffMs?: number;
  maxAttempts?: number;
}

export const MAX_JOB_PAYLOAD_BYTES = 200_000;

export type JobProcessor = (job: JobRecord) => Promise<void>;

export const retryDelay = (
  attempts: number,
  baseMs = 1_000,
  capMs = 300_000,
): number => Math.min(capMs, baseMs * 2 ** Math.max(0, attempts - 1));

export class JobQueue {
  readonly #now: () => number;
  readonly #makeId: () => string;
  readonly #baseBackoffMs: number;
  readonly #maxBackoffMs: number;
  readonly #maxAttempts: number;

  constructor(
    private readonly db: MnemosDatabase,
    options: JobQueueOptions = {},
  ) {
    this.#now = options.now ?? Date.now;
    this.#makeId = options.makeId ?? (() => crypto.randomUUID());
    this.#baseBackoffMs = options.baseBackoffMs ?? 1_000;
    this.#maxBackoffMs = options.maxBackoffMs ?? 300_000;
    this.#maxAttempts = options.maxAttempts ?? 5;
  }

  async enqueue(type: JobType, payload: unknown): Promise<JobRecord> {
    const serializedPayload = JSON.stringify(payload);
    if (
      serializedPayload === undefined ||
      new TextEncoder().encode(serializedPayload).byteLength >
        MAX_JOB_PAYLOAD_BYTES
    ) {
      throw new RangeError(
        `Job payload exceeds ${MAX_JOB_PAYLOAD_BYTES} bytes or is not serializable.`,
      );
    }
    const at = this.#now();
    const job: JobRecord = {
      id: this.#makeId(),
      type,
      payload,
      status: "queued",
      attempts: 0,
      createdAt: at,
      updatedAt: at,
      nextRunAt: at,
    };
    await this.db.jobs.add(job);
    return job;
  }

  async recoverInterrupted(): Promise<number> {
    const at = this.#now();
    return this.db.transaction("rw", this.db.jobs, async () =>
      this.db.jobs
        .where("status")
        .equals("running")
        .modify((job) => {
          job.status = "queued";
          job.nextRunAt = at;
          job.updatedAt = at;
        }),
    );
  }

  async claimNext(type?: JobType): Promise<JobRecord | undefined> {
    const at = this.#now();
    return this.db.transaction("rw", this.db.jobs, async () => {
      const job = await this.db.jobs
        .where("status")
        .equals("queued")
        .and(
          (candidate) =>
            candidate.nextRunAt <= at &&
            (type === undefined || candidate.type === type),
        )
        .sortBy("createdAt")
        .then((jobs) => jobs[0]);
      if (!job) return undefined;
      const updated = await this.db.jobs.update(job.id, {
        status: "running",
        attempts: job.attempts + 1,
        updatedAt: at,
      });
      if (!updated) return undefined;
      return {
        ...job,
        status: "running",
        attempts: job.attempts + 1,
        updatedAt: at,
      };
    });
  }

  async complete(id: string): Promise<void> {
    await this.db.jobs.update(id, {
      status: "done",
      updatedAt: this.#now(),
      lastError: undefined,
    });
  }

  async fail(id: string, error: unknown): Promise<void> {
    const job = await this.db.jobs.get(id);
    if (!job || job.status !== "running") return;
    const at = this.#now();
    const lastError = error instanceof Error ? error.message : String(error);
    const terminal = job.attempts >= this.#maxAttempts;
    await this.db.jobs.update(id, {
      status: terminal ? "failed" : "queued",
      updatedAt: at,
      nextRunAt: terminal
        ? at
        : at +
          retryDelay(job.attempts, this.#baseBackoffMs, this.#maxBackoffMs),
      lastError,
    });
  }

  async executeClaimed(job: JobRecord, processor: JobProcessor): Promise<void> {
    await processor(job);
    await this.complete(job.id);
  }

  async runOne(processor: JobProcessor): Promise<boolean> {
    const job = await this.claimNext();
    if (!job) return false;
    try {
      await this.executeClaimed(job, processor);
    } catch (error) {
      await this.fail(job.id, error);
    }
    return true;
  }
}

import { JobQueue } from "./queue";
import { database } from "../storage/database";

export const jobQueue = new JobQueue(database);

let recovery: Promise<number> | undefined;

export function resumeJobsOnStartup(): Promise<number> {
  recovery ??= database.open().then(() => jobQueue.recoverInterrupted());
  return recovery;
}

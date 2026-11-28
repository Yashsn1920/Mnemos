import { browser } from "wxt/browser";
import { embeddingClient } from "../embed/client";
import { processOneEmbeddingJob } from "../embed/process-jobs";
import { processOnePdfJob } from "../../sources/pdf/jobs";

let started = false;
let busy = false;
let nextDelay = 10_000;
const BASELINE_BATCH_MS = 2_400;

export function startEmbeddingScheduler(): void {
  if (started) return;
  started = true;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      const state = await browser.idle.queryState(30);
      const startedAt = performance.now();
      if (state === "idle") {
        const pdfProcessed = await processOnePdfJob();
        if (!pdfProcessed)
          await processOneEmbeddingJob((texts) => embeddingClient.embed(texts));
      } else {
        // Keep active-use work to one batch per ten seconds.
        if (state === "active")
          await processOneEmbeddingJob((texts) => embeddingClient.embed(texts));
      }
      const elapsed = performance.now() - startedAt;
      nextDelay =
        elapsed > BASELINE_BATCH_MS * 2
          ? 30_000
          : state === "idle"
            ? 500
            : 10_000;
    } catch {
      nextDelay = 30_000;
    } finally {
      busy = false;
      setTimeout(() => void tick(), nextDelay);
    }
  };
  setTimeout(() => void tick(), 5_000);
}

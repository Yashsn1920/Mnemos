import inputs from "../../inputs.json";

const output = document.querySelector<HTMLPreElement>("#output");
const runButton = document.querySelector<HTMLButtonElement>("#run");
const benchmarkButton = document.querySelector<HTMLButtonElement>("#benchmark");

if (!output || !runButton || !benchmarkButton) {
  throw new Error("Embedding spike test controls are missing");
}
const outputElement = output;

const worker = new Worker(new URL("../../src/embed.worker.ts", import.meta.url), {
  type: "module",
});
let requestMode: "compare" | "benchmark" = "compare";

worker.addEventListener("message", (event: MessageEvent) => {
  const result = event.data as {
    count?: number;
    vectorSize?: number;
    elapsedMs?: number;
    chunksPerSecond?: number;
    vectors?: number[];
    error?: string;
  };
  if (result.error) {
    outputElement.textContent = `Worker failed: ${result.error}`;
    return;
  }
  if (!result.vectors || !result.count || !result.vectorSize) {
    outputElement.textContent = "Worker returned an incomplete embedding result";
    return;
  }

  const flatVectors = result.vectors;
  const rowSize = result.vectorSize;
  const summary = {
    count: result.count,
    vectorSize: result.vectorSize,
    elapsedMs: result.elapsedMs,
    chunksPerSecond: result.chunksPerSecond,
  };
  if (requestMode === "compare") {
    void fetch("./reference-vectors.json")
      .then(async (response) => {
        if (!response.ok) throw new Error(`Reference vectors unavailable: ${response.status}`);
        return response.json() as Promise<{ vectors: number[][] }>;
      })
      .then(({ vectors }) => {
        if (vectors.length !== result.count || vectors.some((row) => row.length !== rowSize)) {
          throw new Error("Reference vectors do not match the worker output");
        }
        const similarities = vectors.map((reference, row) => {
          const start = row * rowSize;
          const actual = vectorsFromFlat(flatVectors, start, rowSize);
          let dot = 0;
          let actualNormSquared = 0;
          let referenceNormSquared = 0;
          for (let column = 0; column < rowSize; column += 1) {
            const actualValue = actual[column];
            const referenceValue = reference[column];
            if (actualValue === undefined || referenceValue === undefined) {
              throw new Error("Embedding vectors have inconsistent dimensions");
            }
            dot += actualValue * referenceValue;
            actualNormSquared += actualValue * actualValue;
            referenceNormSquared += referenceValue * referenceValue;
          }
          const actualNorm = Math.sqrt(actualNormSquared);
          const referenceNorm = Math.sqrt(referenceNormSquared);
          return dot / (actualNorm * referenceNorm);
        });
        outputElement.textContent = JSON.stringify({
          ...summary,
          minCosine: Math.min(...similarities),
          meanCosine: similarities.reduce((sum, value) => sum + value, 0) / similarities.length,
          passed: similarities.length === 20 && similarities.every((value) => value >= 0.97),
        }, null, 2);
      })
      .catch((error: unknown) => {
        outputElement.textContent = `Comparison failed: ${error instanceof Error ? error.message : String(error)}`;
      });
    return;
  }
  outputElement.textContent = JSON.stringify(summary, null, 2);
});
worker.addEventListener("error", (event: ErrorEvent) => {
  outputElement.textContent = `Worker failed: ${event.message}`;
});

runButton.addEventListener("click", () => {
  requestMode = "compare";
  worker.postMessage({ type: "embed", texts: inputs });
});
benchmarkButton.addEventListener("click", () => {
  requestMode = "benchmark";
  const chunks = Array.from({ length: 200 }, (_, index) => {
    const input = inputs[index % inputs.length];
    if (!input) throw new Error("Benchmark input is missing");
    const words = input.split(/\s+/);
    return Array.from({ length: 180 }, (_, wordIndex) => {
      const word = words[wordIndex % words.length];
      if (!word) throw new Error("Benchmark word is missing");
      return word;
    }).join(" ");
  });
  worker.postMessage({
    type: "embed",
    texts: chunks,
  });
});

function vectorsFromFlat(values: number[], start: number, size: number): number[] {
  const vector = values.slice(start, start + size);
  if (vector.length !== size) {
    throw new Error("Worker output ended before a complete embedding vector");
  }
  return vector;
}

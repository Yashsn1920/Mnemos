import {
  env,
  pipeline,
  type FeatureExtractionPipelineType,
  type PretrainedModelOptions,
} from "@huggingface/transformers";
import onnxWasmUrl from "../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url";
import onnxMjsUrl from "../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs?url";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false;
env.localModelPath = new URL(/* @vite-ignore */ "../models/", import.meta.url).href;
const onnxWasm = env.backends.onnx.wasm;
if (!onnxWasm) throw new Error("ONNX WASM backend is unavailable");
onnxWasm.wasmPaths = {
  wasm: onnxWasmUrl,
  mjs: onnxMjsUrl,
};

type Request = { type: "embed"; texts: string[] };

let extractorPromise: Promise<FeatureExtractionPipelineType> | undefined;

type FeatureExtractorFactory = (
  task: "feature-extraction",
  model: string,
  options: PretrainedModelOptions,
) => Promise<FeatureExtractionPipelineType>;

const createFeatureExtractor = pipeline as FeatureExtractorFactory;

function getExtractor(): Promise<FeatureExtractionPipelineType> {
  extractorPromise ??= createFeatureExtractor("feature-extraction", "bge-small-en-v1.5", {
    dtype: "q8",
  });
  return extractorPromise;
}

self.addEventListener("message", async (event: MessageEvent<Request>) => {
  if (event.data?.type !== "embed" || !Array.isArray(event.data.texts)) {
    self.postMessage({ error: "Unsupported request" });
    return;
  }

  try {
    const extractor = await getExtractor();
    const startedAt = performance.now();
    const output = await extractor(event.data.texts, {
      pooling: "cls",
      normalize: true,
    });
    const elapsedMs = performance.now() - startedAt;
    const vectorData = Array.from(output.data, Number);
    const vectorSize = output.dims.at(-1);
    if (
      vectorSize === undefined
      || vectorSize * event.data.texts.length !== vectorData.length
    ) {
      throw new Error("Embedding tensor shape does not match the input batch");
    }
    self.postMessage({
      count: event.data.texts.length,
      vectorSize,
      elapsedMs,
      chunksPerSecond: elapsedMs ? event.data.texts.length * 1000 / elapsedMs : null,
      vectors: vectorData,
    });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

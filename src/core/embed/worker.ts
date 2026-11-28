import { env, pipeline } from "@huggingface/transformers";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false;
env.localModelPath = new URL("/models/", self.location.href).href;
if (!env.backends.onnx.wasm)
  throw new Error("ONNX WASM backend is unavailable");
env.backends.onnx.wasm.wasmPaths = {
  wasm: new URL(
    "/onnxruntime/ort-wasm-simd-threaded.jsep.wasm",
    self.location.href,
  ).href,
  mjs: new URL(
    "/onnxruntime/ort-wasm-simd-threaded.jsep.mjs",
    self.location.href,
  ).href,
};

interface FeatureExtractor {
  (
    texts: string[],
    options: { pooling: "cls"; normalize: true; max_length: 256 },
  ): Promise<{ data: ArrayLike<number>; dims: number[] }>;
}
let extractor: Promise<FeatureExtractor> | undefined;
function getExtractor(): Promise<FeatureExtractor> {
  extractor ??= pipeline("feature-extraction", "bge-small-en-v1.5", {
    dtype: "q8",
  }) as unknown as Promise<FeatureExtractor>;
  return extractor;
}

self.addEventListener("message", (event: MessageEvent<unknown>) => {
  void handle(event.data);
});

async function handle(raw: unknown): Promise<void> {
  if (
    !raw ||
    typeof raw !== "object" ||
    !("id" in raw) ||
    typeof raw.id !== "number" ||
    !("texts" in raw) ||
    !Array.isArray(raw.texts) ||
    raw.texts.length > 8 ||
    !raw.texts.every(
      (text) => typeof text === "string" && text.length <= 20_000,
    )
  ) {
    self.postMessage({ id: -1, ok: false, error: "invalid-request" });
    return;
  }
  try {
    const model = await getExtractor();
    const vectors = await model(raw.texts, {
      pooling: "cls",
      normalize: true,
      max_length: 256,
    });
    const data = Array.from(vectors.data, Number);
    const dimensions = vectors.dims.at(-1);
    if (dimensions !== 384 || data.length !== dimensions * raw.texts.length)
      throw new Error("Unexpected embedding output dimensions");
    self.postMessage({ id: raw.id, ok: true, dimensions, vectors: data });
  } catch (error) {
    self.postMessage({
      id: raw.id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

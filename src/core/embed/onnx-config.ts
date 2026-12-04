interface TransformersEnvironment {
  useWasmCache: boolean;
}

interface OnnxWasmConfig {
  wasmPaths?:
    | string
    | {
        wasm?: string | URL;
        mjs?: string | URL;
      };
}

export function configureOnnxWasm(
  env: TransformersEnvironment,
  wasm: OnnxWasmConfig,
  extensionBase: URL,
): void {
  env.useWasmCache = false;
  wasm.wasmPaths = {
    wasm: new URL(
      "/onnxruntime/ort-wasm-simd-threaded.jsep.wasm",
      extensionBase,
    ).href,
    mjs: new URL("/onnxruntime/ort-wasm-simd-threaded.jsep.mjs", extensionBase)
      .href,
  };
}

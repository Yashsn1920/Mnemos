import { describe, expect, it } from "vitest";
import { configureOnnxWasm } from "../../src/core/embed/onnx-config";

describe("ONNX WASM configuration", () => {
  it("disables WASM factory blob caching and uses extension-local assets", () => {
    const env = { useWasmCache: true };
    const config: {
      wasmPaths?: { wasm?: string | URL; mjs?: string | URL };
    } = {};
    const extensionBase = new URL(
      "moz-extension://test-extension/assets/worker.js",
    );

    configureOnnxWasm(env, config, extensionBase);

    expect(env.useWasmCache).toBe(false);
    expect(config.wasmPaths).toEqual({
      wasm: "moz-extension://test-extension/onnxruntime/ort-wasm-simd-threaded.jsep.wasm",
      mjs: "moz-extension://test-extension/onnxruntime/ort-wasm-simd-threaded.jsep.mjs",
    });
  });
});

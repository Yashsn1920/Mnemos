import { mkdir, copyFile } from "node:fs/promises";

const source = new URL(
  "../node_modules/onnxruntime-web/dist/",
  import.meta.url,
);
const destination = new URL("../public/onnxruntime/", import.meta.url);
const pdfDestination = new URL("../public/pdfjs/", import.meta.url);
await mkdir(destination, { recursive: true });
for (const file of [
  "ort-wasm-simd-threaded.jsep.wasm",
  "ort-wasm-simd-threaded.jsep.mjs",
]) {
  await copyFile(new URL(file, source), new URL(file, destination));
}
await mkdir(pdfDestination, { recursive: true });
await copyFile(
  new URL("../node_modules/pdfjs-dist/build/pdf.worker.mjs", import.meta.url),
  new URL("pdf.worker.mjs", pdfDestination),
);

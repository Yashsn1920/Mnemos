import { mkdir, writeFile } from "node:fs/promises";

const revision = "ea104dacec62c0de699686887e3f920caeb4f3e3";
const root = new URL("../public/models/bge-small-en-v1.5/", import.meta.url);
const files = [
  "config.json",
  "onnx/model_quantized.onnx",
  "quantize_config.json",
  "special_tokens_map.json",
  "tokenizer.json",
  "tokenizer_config.json",
  "vocab.txt",
];

for (const file of files) {
  const destination = new URL(file, root);
  await mkdir(new URL(".", destination), { recursive: true });
  const url = `https://huggingface.co/Xenova/bge-small-en-v1.5/resolve/${revision}/${file}`;
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    throw new Error(`Model file download failed (${response.status}): ${file}`);
  }
  const content = new Uint8Array(await response.arrayBuffer());
  if (content.byteLength === 0)
    throw new Error(`Model file download was empty: ${file}`);
  await writeFile(destination, content);
  console.log(`${file}\t${content.byteLength}`);
}

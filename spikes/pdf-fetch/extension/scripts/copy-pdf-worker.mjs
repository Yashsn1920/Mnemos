import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const workerSource = join(root, "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs");
const publicDirectory = join(root, "public");
await mkdir(publicDirectory, { recursive: true });
await copyFile(workerSource, join(publicDirectory, "pdf.worker.mjs"));

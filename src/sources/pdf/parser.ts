import PdfParserWorker from "./parser.worker?worker";
import { z } from "zod";

const responseSchema = z.discriminatedUnion("ok", [
  z
    .object({
      id: z.number(),
      ok: z.literal(true),
      pageCount: z.number().int().positive(),
      title: z.string().max(500),
      pages: z
        .array(
          z
            .object({
              page: z.number().int().positive(),
              text: z.string().max(2_000_000),
            })
            .strict(),
        )
        .max(100_000),
    })
    .strict(),
  z
    .object({
      id: z.number(),
      ok: z.literal(false),
      error: z.string().max(500),
    })
    .strict(),
]);

export interface ParsedPdf {
  pageCount: number;
  title: string;
  pages: Array<{ page: number; text: string }>;
}
let sequence = 0;

export function parsePdfInWorker(bytes: Uint8Array): Promise<ParsedPdf> {
  const worker = new PdfParserWorker();
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    worker.addEventListener("message", (event: MessageEvent<unknown>) => {
      const result = responseSchema.safeParse(event.data);
      if (!result.success || result.data.id !== id) return;
      worker.terminate();
      if (!result.data.ok) reject(new Error(result.data.error));
      else
        resolve({
          pageCount: result.data.pageCount,
          title: result.data.title,
          pages: result.data.pages,
        });
    });
    worker.addEventListener(
      "error",
      (event) => {
        worker.terminate();
        reject(new Error(event.message || "PDF worker failed"));
      },
      { once: true },
    );
    const copy = bytes.slice();
    worker.postMessage({ id, bytes: copy.buffer }, [copy.buffer]);
  });
}

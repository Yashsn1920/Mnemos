import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import { z } from "zod";

GlobalWorkerOptions.workerSrc = new URL(
  "/pdfjs/pdf.worker.mjs",
  self.location.href,
).href;
const requestSchema = z
  .object({ id: z.number(), bytes: z.instanceof(ArrayBuffer) })
  .strict();

self.addEventListener("message", (event: MessageEvent<unknown>) => {
  void parse(event.data);
});

async function parse(raw: unknown): Promise<void> {
  const request = requestSchema.safeParse(raw);
  if (!request.success) {
    self.postMessage({ id: -1, ok: false, error: "invalid-request" });
    return;
  }
  try {
    const task = getDocument({
      data: new Uint8Array(request.data.bytes),
      useSystemFonts: true,
    });
    const pdf = await task.promise;
    const pages: Array<{ page: number; text: string }> = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent({
        includeMarkedContent: false,
      });
      const text = content.items
        .flatMap((item) =>
          "str" in item ? [item.str + (item.hasEOL ? "\n" : " ")] : [],
        )
        .join("");
      pages.push({ page: pageNumber, text });
      page.cleanup();
    }
    const metadata = await pdf.getMetadata().catch(() => undefined);
    const title =
      metadata?.info &&
      "Title" in metadata.info &&
      typeof metadata.info.Title === "string"
        ? metadata.info.Title.slice(0, 500)
        : "";
    await task.destroy();
    self.postMessage({
      id: request.data.id,
      ok: true,
      pageCount: pages.length,
      title,
      pages,
    });
  } catch (error) {
    self.postMessage({
      id: request.data.id,
      ok: false,
      error:
        error instanceof Error
          ? error.message.slice(0, 500)
          : String(error).slice(0, 500),
    });
  }
}

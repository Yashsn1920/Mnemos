export const MAX_PDF_BYTES = 50 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 60_000;

export async function fetchPdfBytes(
  urlValue: string,
  fetcher: typeof fetch = fetch,
): Promise<Uint8Array> {
  const url = new URL(urlValue);
  if (url.protocol !== "https:")
    throw new TypeError("Only online HTTPS PDFs can be fetched.");
  const controller = new AbortController();
  const timeout = setTimeout(
    () =>
      controller.abort(new DOMException("PDF fetch timed out", "TimeoutError")),
    FETCH_TIMEOUT_MS,
  );
  try {
    const response = await fetcher(url.href, {
      credentials: "include",
      signal: controller.signal,
      redirect: "follow",
    });
    if (
      response.status === 401 ||
      response.status === 403 ||
      response.status === 404
    )
      throw new Error(`pdf-http-${response.status}`);
    if (!response.ok) throw new Error(`pdf-http-${response.status}`);
    if (
      !response.headers
        .get("content-type")
        ?.toLowerCase()
        .includes("application/pdf")
    )
      throw new Error("pdf-non-pdf-content-type");
    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > MAX_PDF_BYTES) throw new Error("pdf-too-large");
    if (!response.body) throw new Error("pdf-empty-response");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      if (!result.value) continue;
      total += result.value.byteLength;
      if (total > MAX_PDF_BYTES) {
        await reader.cancel();
        throw new Error("pdf-too-large");
      }
      chunks.push(result.value);
    }
    const output = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      output.set(chunk, offset);
      offset += chunk.byteLength;
    }
    if (new TextDecoder().decode(output.slice(0, 1_024)).indexOf("%PDF-") < 0)
      throw new Error("pdf-invalid-signature");
    return output;
  } finally {
    clearTimeout(timeout);
  }
}

import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import {
  classifyContentType,
  classifyError,
  hasPdfSignature,
  isOversized,
  MAX_PDF_BYTES,
} from "./guards.js";

export const FETCH_TIMEOUT_MS = 60_000;
export { MAX_PDF_BYTES };

export type PdfStatus =
  | "text-extracted"
  | "no-text"
  | "http-error"
  | "not-pdf-content-type"
  | "oversized"
  | "empty-response-body"
  | "invalid-pdf-signature"
  | "timeout"
  | "network-error"
  | "parse-error";

export interface PdfResult {
  status: PdfStatus;
  requestedUrl: string;
  finalUrl?: string;
  contentType?: string;
  httpStatus?: number;
  bytes?: number;
  pageCount?: number;
  characters?: number;
  elapsedMs: number;
  msPerPage?: number | null;
  pageCharacters?: number[];
  error?: string;
}

pdfjs.GlobalWorkerOptions.workerSrc = browser.runtime.getURL("/pdf.worker.mjs");

async function fetchPdf(url: string): Promise<
  | { ok: true; data: Uint8Array; finalUrl: string; contentType: string }
  | { ok: false; status: PdfStatus; finalUrl?: string; contentType?: string; httpStatus?: number; bytes?: number }
> {
  const controller = new AbortController();
  let didTimeout = false;
  const timeout = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      credentials: "include",
      redirect: "follow",
      signal: controller.signal,
    });
    const finalUrl = response.url;
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok) {
      await response.body?.cancel();
      return { ok: false, status: "http-error", finalUrl, contentType, httpStatus: response.status };
    }
    if (!classifyContentType(contentType)) {
      await response.body?.cancel();
      return { ok: false, status: "not-pdf-content-type", finalUrl, contentType };
    }
    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_PDF_BYTES) {
      await response.body?.cancel();
      return { ok: false, status: "oversized", finalUrl, contentType, bytes: contentLength };
    }
    const reader = response.body?.getReader();
    if (!reader) {
      return { ok: false, status: "empty-response-body", finalUrl, contentType };
    }
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (isOversized(totalBytes)) {
        await reader.cancel();
        return { ok: false, status: "oversized", finalUrl, contentType, bytes: totalBytes };
      }
      chunks.push(value);
    }
    const data = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      data.set(chunk, offset);
      offset += chunk.byteLength;
    }
    if (!hasPdfSignature(data.subarray(0, 5))) {
      return { ok: false, status: "invalid-pdf-signature", finalUrl, contentType, bytes: totalBytes };
    }
    return { ok: true, data, finalUrl, contentType };
  } catch (error) {
    return {
      ok: false,
      status: classifyError(error, didTimeout),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchAndParsePdf(url: string): Promise<PdfResult> {
  const startedAt = performance.now();
  const fetched = await fetchPdf(url);
  const elapsed = () => Math.round(performance.now() - startedAt);
  if (!fetched.ok) {
    return {
      status: fetched.status,
      requestedUrl: url,
      finalUrl: fetched.finalUrl,
      contentType: fetched.contentType,
      httpStatus: fetched.httpStatus,
      bytes: fetched.bytes,
      elapsedMs: elapsed(),
    };
  }

  let document: pdfjs.PDFDocumentProxy | undefined;
  try {
    document = await pdfjs.getDocument({
      data: fetched.data,
      isEvalSupported: false,
      useWasm: false,
    }).promise;
    let characters = 0;
    const pageCharacters: number[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageCharacterCount = content.items.reduce(
        (sum, item) => sum + ("str" in item ? item.str.length : 0),
        0,
      );
      pageCharacters.push(pageCharacterCount);
      characters += pageCharacterCount;
    }
    const pageCount = document.numPages;
    const elapsedMs = elapsed();
    return {
      status: characters === 0 ? "no-text" : "text-extracted",
      requestedUrl: url,
      finalUrl: fetched.finalUrl,
      contentType: fetched.contentType,
      bytes: fetched.data.byteLength,
      pageCount,
      characters,
      pageCharacters,
      elapsedMs,
      msPerPage: pageCount ? Math.round(elapsedMs / pageCount) : null,
    };
  } catch (error) {
    return {
      status: "parse-error",
      requestedUrl: url,
      finalUrl: fetched.finalUrl,
      contentType: fetched.contentType,
      bytes: fetched.data.byteLength,
      elapsedMs: elapsed(),
      error: error instanceof Error ? error.message.slice(0, 300) : "Unknown PDF parse error",
    };
  } finally {
    if (document) await document.destroy().catch(() => undefined);
  }
}

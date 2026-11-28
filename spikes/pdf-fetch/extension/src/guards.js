export const MAX_PDF_BYTES = 50 * 1024 * 1024;

export function classifyContentType(contentType) {
  const mimeType = (contentType.split(";", 1).at(0) ?? "").trim().toLowerCase();
  return mimeType === "application/pdf" || mimeType === "application/octet-stream";
}

export function isOversized(totalBytes) {
  return totalBytes > MAX_PDF_BYTES;
}

export function hasPdfSignature(bytes) {
  return bytes.length >= 5
    && String.fromCharCode(...bytes.subarray(0, 5)) === "%PDF-";
}

export function classifyError(error, didTimeout) {
  if (didTimeout) return "timeout";
  if (error instanceof Error && /worker|pdf|stream|document/i.test(error.message)) return "parse-error";
  return "network-error";
}

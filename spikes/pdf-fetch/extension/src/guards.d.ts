export const MAX_PDF_BYTES: number;
export function classifyContentType(contentType: string): boolean;
export function isOversized(totalBytes: number): boolean;
export function hasPdfSignature(bytes: Uint8Array): boolean;
export function classifyError(
  error: unknown,
  didTimeout: boolean,
): "timeout" | "parse-error" | "network-error";

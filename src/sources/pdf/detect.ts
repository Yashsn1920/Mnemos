export function isPdfResponse(urlValue: string, contentType?: string): boolean {
  try {
    const url = new URL(urlValue);
    if (url.protocol !== "https:") return false;
    return (
      contentType?.split(";")[0]?.trim().toLowerCase() === "application/pdf" ||
      /\.pdf$/i.test(url.pathname)
    );
  } catch {
    return false;
  }
}

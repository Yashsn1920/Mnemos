import type { Locator } from "../../core/storage/models";

export interface PdfPageText {
  page: number;
  text: string;
}
export interface PdfTextChunk {
  ordinal: number;
  page: number;
  text: string;
  embedText: string;
  locator: Locator;
}

export function normalizePdfText(value: string): string {
  return value
    .replace(/-\s*\n\s*/g, "")
    .replace(/[\t\r\n ]+/g, " ")
    .trim();
}

export function removeRepeatedLines(pages: PdfPageText[]): PdfPageText[] {
  if (pages.length < 2)
    return pages.map((page) => ({
      ...page,
      text: normalizePdfText(page.text),
    }));
  const counts = new Map<string, number>();
  const normalizedPages = pages.map((page) =>
    page.text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  );
  for (const lines of normalizedPages)
    for (const line of new Set([...lines.slice(0, 3), ...lines.slice(-3)]))
      counts.set(line, (counts.get(line) ?? 0) + 1);
  const repeated = new Set(
    [...counts]
      .filter(([, count]) => count / pages.length > 0.4)
      .map(([line]) => line),
  );
  return pages.map((page, index) => ({
    page: page.page,
    text: normalizePdfText(
      normalizedPages[index]
        ?.filter((line) => !repeated.has(line))
        .join("\n") ?? "",
    ),
  }));
}

export function chunkPdfPages(
  title: string,
  pages: PdfPageText[],
): PdfTextChunk[] {
  const chunks: PdfTextChunk[] = [];
  for (const page of pages) {
    const words = page.text.split(/\s+/).filter(Boolean);
    for (let offset = 0; offset < words.length; offset += 300) {
      const text = words.slice(offset, offset + 300).join(" ");
      if (!text) continue;
      chunks.push({
        ordinal: chunks.length,
        page: page.page,
        text,
        embedText: `${title}. ${text}`,
        locator: { kind: "pdf-page", page: page.page },
      });
    }
  }
  return chunks;
}

export function averagePdfCharacters(pages: PdfPageText[]): number {
  return pages.length
    ? pages.reduce((total, page) => total + page.text.trim().length, 0) /
        pages.length
    : 0;
}

import type { Locator } from "../storage/models";

export interface TextChunk {
  ordinal: number;
  text: string;
  embedText: string;
  locator: Locator;
}
const WORDS_PER_CHUNK = 180;
const OVERLAP = 30;

export function chunkText(title: string, body: string): TextChunk[] {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const words = paragraphs.flatMap((p) => p.split(/\s+/));
  const chunks: TextChunk[] = [];
  for (
    let start = 0;
    start < words.length;
    start += WORDS_PER_CHUNK - OVERLAP
  ) {
    const slice = words.slice(start, start + WORDS_PER_CHUNK);
    if (!slice.length) break;
    const text = slice.join(" ");
    chunks.push({
      ordinal: chunks.length,
      text,
      embedText: `${title}. ${text}`,
      locator: {
        kind: "text-fragment",
        start: slice.slice(0, 6).join(" "),
        end: slice.slice(-6).join(" "),
      },
    });
  }
  return chunks;
}

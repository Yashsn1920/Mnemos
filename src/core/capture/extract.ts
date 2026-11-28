import { Readability } from "@mozilla/readability";

export interface ExtractedArticle {
  title: string;
  text: string;
  wordCount: number;
  truncated: boolean;
}
const MAX_WORDS = 20_000;

export function extractArticle(
  clonedDocument: Document,
  maxWords = MAX_WORDS,
): ExtractedArticle | undefined {
  const article = new Readability(clonedDocument).parse();
  if (!article?.textContent) return undefined;
  const words = article.textContent.trim().split(/\s+/).filter(Boolean);
  let truncated = words.length > maxWords;
  const selected = words.slice(0, maxWords);
  let text = selected.join(" ");
  while (
    selected.length &&
    new TextEncoder().encode(text).byteLength > 200_000
  ) {
    selected.pop();
    text = selected.join(" ");
    truncated = true;
  }
  return {
    title: (article.title || clonedDocument.title).slice(0, 500),
    text,
    wordCount: selected.length,
    truncated,
  };
}

export function scheduleIdle<T>(work: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    const run = () => {
      try {
        resolve(work());
      } catch (error) {
        reject(error);
      }
    };
    if ("requestIdleCallback" in globalThis)
      globalThis.requestIdleCallback(run, { timeout: 2_000 });
    else setTimeout(run, 0);
  });
}

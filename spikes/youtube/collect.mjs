import { readFile, writeFile } from "node:fs/promises";
import { extractYouTube } from "./extract.js";

const fixtures = JSON.parse(await readFile(new URL("./videos.json", import.meta.url), "utf8"));
const results = [];

for (const fixture of fixtures) {
  const parsedUrl = new URL(fixture.url);
  const videoId = parsedUrl.searchParams.get("v")
    ?? (parsedUrl.pathname.includes("/shorts/")
      ? parsedUrl.pathname.split("/").filter(Boolean).at(-1)
      : null);
  if (!videoId) {
    results.push({ ...fixture, status: "invalid-watch-url" });
    continue;
  }

  try {
    const response = await fetch(fixture.url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
        "Accept-Language": "en-US,en;q=0.8",
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      results.push({ ...fixture, status: `http-${response.status}` });
      continue;
    }

    const html = await response.text();
    const extracted = extractYouTube({ html, videoId, url: fixture.url });
    results.push({
      id: fixture.id,
      type: fixture.type,
      videoId,
      status: extracted.strategy === "unsupported-short"
        ? "unsupported-short-expected"
        : extracted.title && extracted.description
          ? "metadata-ok"
          : "metadata-incomplete",
      strategy: extracted.strategy,
      chapterStrategy: extracted.chapterStrategy,
      title: extracted.title,
      descriptionCharacters: extracted.description.length,
      chapterCount: extracted.chapters.length,
      chapters: extracted.chapters,
    });
  } catch (error) {
    results.push({
      id: fixture.id,
      videoId,
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

await writeFile(
  new URL("./results.json", import.meta.url),
  `${JSON.stringify(results, null, 2)}\n`,
);
for (const { chapters, ...result } of results) {
  console.log(JSON.stringify({
    ...result,
    chapterCount: chapters?.length ?? 0,
    chapterExamples: chapters?.slice(0, 3) ?? [],
  }));
}

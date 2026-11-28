import { readFile, writeFile } from "node:fs/promises";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const fixturesPath = new URL("./fixtures.json", import.meta.url);
const resultsPath = new URL("./results.json", import.meta.url);
const fixtures = JSON.parse(await readFile(fixturesPath, "utf8"));
const selectedId = process.argv[2];
const selectedFixtures = selectedId
  ? fixtures.filter(({ id }) => id === selectedId)
  : fixtures;
if (selectedId && selectedFixtures.length === 0) {
  throw new Error(`Unknown fixture ID: ${selectedId}`);
}
const maxBytes = 50 * 1024 * 1024;
const timeoutMs = 60_000;
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
  import.meta.url,
).href;

async function downloadPdf(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, redirect: "follow" });
    const finalUrl = response.url;
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok) {
      await response.body?.cancel();
      return { status: `http-${response.status}`, finalUrl, contentType };
    }
    const lowerContentType = contentType.toLowerCase();
    if (
      !lowerContentType.includes("application/pdf")
      && !lowerContentType.includes("application/octet-stream")
    ) {
      await response.body?.cancel();
      return { status: "not-pdf-content-type", finalUrl, contentType };
    }
    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      await response.body?.cancel();
      return { status: "oversized", finalUrl, contentType, bytes: contentLength };
    }
    const reader = response.body?.getReader();
    if (!reader) {
      return { status: "empty-response-body", finalUrl, contentType };
    }
    const chunks = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { status: "oversized", finalUrl, contentType, bytes: totalBytes };
      }
      chunks.push(value);
    }
    const data = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      data.set(chunk, offset);
      offset += chunk.byteLength;
    }
    if (new TextDecoder().decode(data.subarray(0, 5)) !== "%PDF-") {
      return { status: "invalid-pdf-signature", finalUrl, contentType, bytes: totalBytes };
    }
    return {
      status: "downloaded",
      finalUrl,
      contentType,
      contentTypeAccepted: lowerContentType.includes("application/pdf"),
      bytes: totalBytes,
      data,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function extract(data) {
  const document = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    standardFontDataUrl: new URL(
      "./node_modules/pdfjs-dist/standard_fonts/",
      import.meta.url,
    ).href,
  }).promise;
  let characters = 0;
  const pageStats = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageCharacters = content.items.reduce(
      (sum, item) => sum + ("str" in item ? item.str.length : 0),
      0,
    );
    characters += pageCharacters;
    pageStats.push({ page: pageNumber, characters: pageCharacters });
  }
  await document.destroy();
  return { pageCount: pageStats.length, characters, pageStats };
}

const results = [];
for (const fixture of selectedFixtures) {
  if (!fixture.url) {
    results.push({ id: fixture.id, name: fixture.name, status: "missing-url" });
    continue;
  }
  const startedAt = performance.now();
  try {
    const fetched = await downloadPdf(fixture.url);
    if (fetched.status !== "downloaded") {
      results.push({ id: fixture.id, name: fixture.name, ...fetched });
      continue;
    }
    const parsed = await extract(fetched.data);
    const elapsedMs = performance.now() - startedAt;
    results.push({
      id: fixture.id,
      name: fixture.name,
      status: parsed.characters > 0 ? "text-extracted" : "no-text",
      finalUrl: fetched.finalUrl,
      contentType: fetched.contentType,
      bytes: fetched.bytes,
      ...parsed,
      elapsedMs: Math.round(elapsedMs),
      msPerPage: parsed.pageCount ? Math.round(elapsedMs / parsed.pageCount) : null,
    });
  } catch (error) {
    results.push({
      id: fixture.id,
      name: fixture.name,
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

await writeFile(resultsPath, `${JSON.stringify(results, null, 2)}\n`);
for (const result of results) {
  const { pageStats, ...summary } = result;
  console.log(JSON.stringify({
    ...summary,
    ...(pageStats ? {
      pageCharacterCounts: pageStats.map(({ page, characters }) => `${page}:${characters}`),
    } : {}),
  }));
}

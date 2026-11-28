import { embeddingClient } from "../embed/client";
import { quantizeVector } from "../embed/quantize";
import { database, type MnemosDatabase } from "../storage/database";
import type { DocRecord } from "../storage/models";
import { searchLexical } from "./lexical";
import { loadVectorMatrix, rankDense } from "./vectors";

export interface SearchResult {
  docId: string;
  chunkId: string;
  type: DocRecord["type"];
  title: string;
  url: string;
  deepLink: string;
  passage: string;
  domain: string;
  readAt: number;
  score: number;
}
const QUERY_PREFIX =
  "Represent this sentence for searching relevant passages: ";
export async function searchHybrid(
  query: string,
  limit = 20,
  db: MnemosDatabase = database,
): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const [lexical, queryVectors, matrix] = await Promise.all([
    searchLexical(trimmed, 50, db),
    embeddingClient.embed([QUERY_PREFIX + trimmed]),
    loadVectorMatrix(db),
  ]);
  const dense = rankDense(matrix, quantizeVector(queryVectors[0] ?? []), 50);
  const lexicalRank = new Map(lexical.map((hit, rank) => [hit.chunk.id, rank]));
  const denseRank = new Map(dense.map((hit, rank) => [hit.chunkId, rank]));
  const ids = new Set([...lexicalRank.keys(), ...denseRank.keys()]);
  const chunkRows = await db.chunks.bulkGet([...ids]);
  const chunks = new Map(
    chunkRows
      .filter((chunk) => chunk !== undefined)
      .map((chunk) => [chunk.id, chunk]),
  );
  const docIds = [...new Set([...chunks.values()].map((chunk) => chunk.docId))];
  const docRows = await db.docs.bulkGet(docIds);
  const docs = new Map(
    docRows.filter((doc) => doc !== undefined).map((doc) => [doc.id, doc]),
  );
  const ranked = [...ids]
    .map((chunkId) => ({
      chunkId,
      score:
        (lexicalRank.has(chunkId)
          ? 1 / (60 + (lexicalRank.get(chunkId) ?? 0))
          : 0) +
        (denseRank.has(chunkId) ? 1 / (60 + (denseRank.get(chunkId) ?? 0)) : 0),
    }))
    .sort((a, b) => b.score - a.score);
  const bestByDoc = new Map<string, SearchResult>();
  for (const item of ranked) {
    const chunk = chunks.get(item.chunkId);
    const doc = chunk ? docs.get(chunk.docId) : undefined;
    if (!chunk || !doc || bestByDoc.has(doc.id)) continue;
    const deepLink =
      chunk.locator.kind === "text-fragment"
        ? `${doc.url}#:~:text=${encodeURIComponent(chunk.locator.start)}${chunk.locator.end ? `,${encodeURIComponent(chunk.locator.end)}` : ""}`
        : chunk.locator.kind === "pdf-page"
          ? `${doc.url}#page=${chunk.locator.page}`
          : chunk.locator.kind === "yt-time"
            ? youtubeTimeUrl(doc.url, chunk.locator.seconds)
            : doc.url;
    bestByDoc.set(doc.id, {
      docId: doc.id,
      chunkId: chunk.id,
      type: doc.type,
      title: doc.title,
      url: doc.url,
      deepLink,
      passage: chunk.text,
      domain: doc.domain,
      readAt: doc.lastSeen,
      score: item.score,
    });
  }
  return [...bestByDoc.values()].slice(0, Math.max(1, limit));
}

function youtubeTimeUrl(rawUrl: string, seconds: number): string {
  const url = new URL(rawUrl);
  if (url.hostname !== "www.youtube.com" && url.hostname !== "youtube.com")
    return rawUrl;
  url.searchParams.set("t", String(seconds));
  return url.href;
}

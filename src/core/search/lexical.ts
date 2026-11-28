import MiniSearch from "minisearch";
import { database, type MnemosDatabase } from "../storage/database";
import type { ChunkRecord, DocRecord } from "../storage/models";

interface SearchDocument {
  id: string;
  title: string;
  text: string;
  docId: string;
}
const INDEX_KEY = "lexical-index-v1";

function createIndex(): MiniSearch<SearchDocument> {
  return new MiniSearch<SearchDocument>({
    fields: ["title", "text"],
    storeFields: ["docId", "title", "text"],
    searchOptions: { boost: { title: 2 }, prefix: true, fuzzy: 0.1 },
  });
}

export async function rebuildLexicalIndex(
  db: MnemosDatabase = database,
): Promise<MiniSearch<SearchDocument>> {
  const [chunks, docs] = await Promise.all([
    db.chunks.toArray(),
    db.docs.toArray(),
  ]);
  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const index = createIndex();
  index.addAll(
    chunks.flatMap((chunk) => {
      const doc = byId.get(chunk.docId);
      return doc
        ? [{ id: chunk.id, title: doc.title, text: chunk.text, docId: doc.id }]
        : [];
    }),
  );
  await db.kv.put({
    key: INDEX_KEY,
    value: {
      version: 1,
      chunkCount: chunks.length,
      serialized: index.toJSON(),
    },
  });
  return index;
}

export async function searchLexical(
  query: string,
  limit = 20,
  db: MnemosDatabase = database,
): Promise<Array<{ doc: DocRecord; chunk: ChunkRecord; score: number }>> {
  const record = await db.kv.get(INDEX_KEY);
  let index: MiniSearch<SearchDocument>;
  try {
    const stored = record?.value;
    const currentChunkCount = await db.chunks.count();
    if (
      !stored ||
      typeof stored !== "object" ||
      !("version" in stored) ||
      stored.version !== 1 ||
      !("chunkCount" in stored) ||
      stored.chunkCount !== currentChunkCount ||
      !("serialized" in stored)
    )
      index = await rebuildLexicalIndex(db);
    else
      index = MiniSearch.loadJSON<SearchDocument>(
        JSON.stringify(stored.serialized),
        {
          fields: ["title", "text"],
          storeFields: ["docId", "title", "text"],
        },
      );
  } catch {
    index = await rebuildLexicalIndex(db);
  }
  const hits = index
    .search(query, { boost: { title: 2 }, prefix: true, fuzzy: 0.1 })
    .slice(0, Math.max(1, limit));
  const ids = hits.map((hit) => hit.id);
  const [chunks, docs] = await Promise.all([
    db.chunks.bulkGet(ids),
    db.docs.bulkGet(hits.map((hit) => String(hit.docId))),
  ]);
  const docMap = new Map(
    docs
      .filter((doc): doc is DocRecord => Boolean(doc))
      .map((doc) => [doc.id, doc]),
  );
  return hits.flatMap((hit, i) => {
    const chunk = chunks[i];
    const doc = docMap.get(String(hit.docId));
    return chunk && doc ? [{ doc, chunk, score: hit.score }] : [];
  });
}

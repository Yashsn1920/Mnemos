import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { searchLexical } from "../../src/core/search/lexical";
import { matrixFromChunks, rankDense } from "../../src/core/search/vectors";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("search index recovery", () => {
  let db: MnemosDatabase;
  beforeEach(async () => {
    db = new MnemosDatabase(`search-${crypto.randomUUID()}`);
    await db.open();
  });
  afterEach(async () => {
    await db.delete();
  });

  it("rebuilds a missing or corrupt lexical index from chunk records", async () => {
    const now = Date.now();
    await db.docs.put({
      id: "doc",
      type: "web",
      url: "https://example.com",
      canonicalUrl: "https://example.com",
      title: "Astrophysics",
      domain: "example.com",
      firstSeen: now,
      lastSeen: now,
      readSeconds: 30,
      contentHash: "hash",
      chunkCount: 1,
      status: "indexed",
    });
    await db.chunks.put({
      id: "chunk",
      docId: "doc",
      ordinal: 0,
      text: "black holes bend spacetime",
      embedText: "Astrophysics black holes bend spacetime",
      locator: { kind: "none" },
    });
    expect(
      (await searchLexical("spacetime", 10, db)).map((hit) => hit.chunk.id),
    ).toEqual(["chunk"]);
    await db.kv.put({ key: "lexical-index-v1", value: { invalid: true } });
    expect(
      (await searchLexical("black holes", 10, db)).map((hit) => hit.doc.title),
    ).toEqual(["Astrophysics"]);
    await db.kv.delete("lexical-index-v1");
    expect((await searchLexical("holes", 10, db)).length).toBe(1);
  });

  it("ranks vectors in a contiguous typed-array matrix", () => {
    const chunks = [
      {
        id: "a",
        docId: "doc",
        ordinal: 0,
        text: "a",
        embedText: "a",
        locator: { kind: "none" as const },
        vec: Int8Array.from([127, 0, 0]),
      },
      {
        id: "b",
        docId: "doc",
        ordinal: 1,
        text: "b",
        embedText: "b",
        locator: { kind: "none" as const },
        vec: Int8Array.from([0, 127, 0]),
      },
    ];
    const matrix = matrixFromChunks(
      chunks.map((chunk) => ({
        ...chunk,
        vec: Int8Array.from([...chunk.vec, ...new Array(381).fill(0)]),
      })),
    );
    expect(
      rankDense(
        matrix,
        Int8Array.from([127, 0, ...new Array(382).fill(0)]),
        2,
      )[0]?.chunkId,
    ).toBe("a");
  });
});

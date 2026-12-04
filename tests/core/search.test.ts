import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { embeddingClient } from "../../src/core/embed/client";
import { quantizeVector } from "../../src/core/embed/quantize";
import { searchLexical } from "../../src/core/search/lexical";
import { searchHybrid } from "../../src/core/search/hybrid";
import {
  invalidateVectorMatrix,
  matrixFromChunks,
  rankDense,
} from "../../src/core/search/vectors";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("search index recovery", () => {
  let db: MnemosDatabase;
  beforeEach(async () => {
    db = new MnemosDatabase(`search-${crypto.randomUUID()}`);
    await db.open();
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    invalidateVectorMatrix();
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

  it("returns a local passage from hybrid lexical and dense retrieval", async () => {
    const now = Date.now();
    const vector = quantizeVector(
      Float32Array.from({ length: 384 }, (_, index) => (index === 0 ? 1 : 0)),
    );
    await db.docs.put({
      id: "fixture-doc",
      type: "web",
      url: "http://127.0.0.1:8765/browser-capture.html",
      canonicalUrl: "http://127.0.0.1:8765/browser-capture.html",
      title: "Local astronomy fixture",
      domain: "127.0.0.1",
      firstSeen: now,
      lastSeen: now,
      readSeconds: 30,
      contentHash: "fixture-hash",
      chunkCount: 1,
      status: "indexed",
    });
    await db.chunks.put({
      id: "fixture-chunk",
      docId: "fixture-doc",
      ordinal: 0,
      text: "The northern ridge marks the quiet-sky survey.",
      embedText:
        "Local astronomy fixture The northern ridge marks the quiet-sky survey.",
      locator: { kind: "none" },
      vec: vector,
    });
    const embed = vi
      .spyOn(embeddingClient, "embed")
      .mockResolvedValue([
        Float32Array.from({ length: 384 }, (_, index) => (index === 0 ? 1 : 0)),
      ]);

    const results = await searchHybrid(
      "northern ridge quiet-sky survey",
      20,
      db,
    );

    expect(embed).toHaveBeenCalledWith([
      "Represent this sentence for searching relevant passages: northern ridge quiet-sky survey",
    ]);
    expect(results[0]).toMatchObject({
      title: "Local astronomy fixture",
      passage: "The northern ridge marks the quiet-sky survey.",
      url: "http://127.0.0.1:8765/browser-capture.html",
    });
  });
});

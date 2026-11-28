import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  deleteAll,
  deleteDoc,
  getStats,
  pauseSite,
  setBlocklist,
} from "../../src/core/privacy/controls";
import { MnemosDatabase } from "../../src/core/storage/database";
import { getSettings } from "../../src/core/settings";

describe("privacy controls", () => {
  let db: MnemosDatabase;
  beforeEach(async () => {
    db = new MnemosDatabase(`controls-${crypto.randomUUID()}`);
    await db.open();
  });
  afterEach(async () => {
    await db.delete();
  });

  it("stores a per-site pause without altering the global pause", async () => {
    await pauseSite("Example.COM", true, db, 10);
    expect(await db.blocklist.get("example.com")).toMatchObject({
      enabled: true,
      reason: "site-paused",
    });
    expect((await getSettings(db)).paused).toBe(false);
  });

  it("deleteAll clears all database stores", async () => {
    const now = Date.now();
    await db.docs.put({
      id: "doc",
      type: "web",
      url: "https://example.com",
      canonicalUrl: "https://example.com",
      title: "x",
      domain: "example.com",
      firstSeen: now,
      lastSeen: now,
      readSeconds: 25,
      contentHash: "h",
      chunkCount: 1,
      status: "indexed",
    });
    await db.chunks.put({
      id: "chunk",
      docId: "doc",
      ordinal: 0,
      text: "x",
      embedText: "x",
      locator: { kind: "none" },
    });
    await db.jobs.put({
      id: "job",
      type: "embed-chunks",
      payload: {},
      status: "queued",
      attempts: 0,
      createdAt: now,
      updatedAt: now,
      nextRunAt: now,
    });
    await db.settings.put({
      id: "main",
      version: 1,
      paused: true,
      capture: {
        minDwellSeconds: 25,
        minScrollPercent: 15,
        minWords: 250,
        maxWords: 20_000,
      },
    });
    await db.blocklist.put({
      host: "example.com",
      enabled: true,
      createdAt: now,
    });
    await db.kv.put({ key: "lexical-index-v1", value: {} });
    await deleteAll(db);
    expect(
      await Promise.all([
        db.docs.count(),
        db.chunks.count(),
        db.jobs.count(),
        db.settings.count(),
        db.blocklist.count(),
        db.kv.count(),
      ]),
    ).toEqual([0, 0, 0, 0, 0, 0]);
    expect(await getStats(db)).toMatchObject({
      docs: 0,
      chunks: 0,
      embeddedChunks: 0,
      paused: false,
    });
  });

  it("deleting one document also clears its chunks and embedding jobs", async () => {
    const now = Date.now();
    await db.docs.put({
      id: "doc",
      type: "web",
      url: "https://example.com",
      canonicalUrl: "https://example.com",
      title: "x",
      domain: "example.com",
      firstSeen: now,
      lastSeen: now,
      readSeconds: 25,
      contentHash: "h",
      chunkCount: 1,
      status: "indexed",
    });
    await db.chunks.put({
      id: "chunk",
      docId: "doc",
      ordinal: 0,
      text: "x",
      embedText: "x",
      locator: { kind: "none" },
    });
    await db.jobs.put({
      id: "job",
      type: "embed-chunks",
      payload: { docId: "doc", chunkIds: ["chunk"] },
      status: "queued",
      attempts: 0,
      createdAt: now,
      updatedAt: now,
      nextRunAt: now,
    });
    await deleteDoc("doc", db);
    expect(
      await Promise.all([db.docs.count(), db.chunks.count(), db.jobs.count()]),
    ).toEqual([0, 0, 0]);
  });

  it("normalizes blocklist hosts", async () => {
    await setBlocklist(
      [{ host: ".Example.COM.", enabled: true, createdAt: 0 }],
      db,
    );
    expect((await db.blocklist.toArray())[0]?.host).toBe("example.com");
  });
});

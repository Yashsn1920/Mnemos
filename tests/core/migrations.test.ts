import Dexie from "dexie";
import { describe, expect, it } from "vitest";
import { MnemosDatabase } from "../../src/core/storage/database";
import type { DocRecord } from "../../src/core/storage/models";

describe("database migrations", () => {
  it("upgrades the v1 fixture to v2 and preserves its records", async () => {
    const name = `migration-${crypto.randomUUID()}`;
    const v1 = new Dexie(name);
    v1.version(1).stores({
      docs: "&id,url,canonicalUrl,type,status,lastSeen",
      chunks: "&id,docId,ordinal",
      jobs: "&id,type,status,createdAt,updatedAt",
      settings: "&id,version",
      blocklist: "&host",
      kv: "&key",
    });
    await v1.open();
    const fixture: DocRecord = {
      id: "v1-doc",
      type: "web",
      url: "https://example.com/article",
      canonicalUrl: "https://example.com/article",
      title: "Fixture article",
      domain: "example.com",
      firstSeen: 100,
      lastSeen: 200,
      readSeconds: 30,
      contentHash: "fixture-hash",
      chunkCount: 0,
      status: "pending",
    };
    await v1.table("docs").put(fixture);
    await v1.table("kv").put({ key: "fixture", value: "preserved" });
    v1.close();

    const upgraded = new MnemosDatabase(name);
    await upgraded.open();
    expect(upgraded.verno).toBe(2);
    expect(await upgraded.docs.get("v1-doc")).toEqual(fixture);
    expect(await upgraded.kv.get("fixture")).toEqual({
      key: "fixture",
      value: "preserved",
    });
    upgraded.close();
    await upgraded.delete();
  });
});

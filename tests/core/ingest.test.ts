import { afterEach, describe, expect, it } from "vitest";
import { ingestWebPage } from "../../src/core/capture/ingest";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("web ingestion", () => {
  const db = new MnemosDatabase(`ingest-${crypto.randomUUID()}`);
  afterEach(async () => {
    await db.delete();
  });

  it("deduplicates repeat visits and accumulates read time", async () => {
    const text = Array.from(
      { length: 240 },
      (_, index) => `article${index}`,
    ).join(" ");
    const first = await ingestWebPage(
      {
        url: "https://example.com/article?utm_source=x",
        title: "Example",
        text,
        readSeconds: 25,
        truncated: false,
        now: 100,
      },
      db,
    );
    let last = first;
    for (let visit = 1; visit < 5; visit++) {
      last = await ingestWebPage(
        {
          url: "https://example.com/article",
          title: "Example",
          text,
          readSeconds: 25,
          truncated: false,
          now: 100 + visit,
        },
        db,
      );
    }
    expect(last.id).toBe(first.id);
    expect(last.readSeconds).toBe(125);
    expect(last.lastSeen).toBe(104);
    expect(await db.docs.count()).toBe(1);
    expect(await db.chunks.count()).toBeGreaterThan(0);
  });
});

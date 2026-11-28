import { describe, expect, it } from "vitest";
import { Logger } from "../../src/core/logger";

describe("logger", () => {
  it("keeps a bounded in-memory ring buffer and exports a copy", () => {
    let now = 0;
    const logger = new Logger(() => now++);
    for (let i = 0; i < 510; i += 1) logger.info(`event-${i}`);
    const entries = logger.export();
    expect(entries).toHaveLength(500);
    expect(entries[0]?.event).toBe("event-10");
    entries.pop();
    expect(logger.export()).toHaveLength(500);
  });
});

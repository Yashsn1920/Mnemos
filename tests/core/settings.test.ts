import { beforeEach, describe, expect, it } from "vitest";
import { getSettings, setSettings } from "../../src/core/settings";
import { MnemosDatabase } from "../../src/core/storage/database";

describe("settings", () => {
  let db: MnemosDatabase;

  beforeEach(async () => {
    db = new MnemosDatabase(`settings-${crypto.randomUUID()}`);
    await db.open();
  });

  it("creates versioned defaults and merges validated patches", async () => {
    const defaults = await getSettings(db);
    expect(defaults.version).toBe(1);
    expect(defaults.capture.minDwellSeconds).toBe(25);

    const updated = await setSettings(
      { paused: true, capture: { minWords: 300 } },
      db,
    );
    expect(updated.paused).toBe(true);
    expect(updated.capture).toEqual({
      minDwellSeconds: 25,
      minScrollPercent: 15,
      minWords: 300,
      maxWords: 20_000,
    });
  });
});

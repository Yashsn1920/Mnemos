import { z } from "zod";
import { database, type MnemosDatabase } from "./storage/database";
import type { SettingsRecord } from "./storage/models";

export const SETTINGS_VERSION = 1;

export const settingsSchema = z.object({
  id: z.literal("main"),
  version: z.literal(SETTINGS_VERSION),
  paused: z.boolean(),
  capture: z.object({
    minDwellSeconds: z.number().int().positive(),
    minScrollPercent: z.number().int().min(0).max(100),
    minWords: z.number().int().positive(),
    maxWords: z.number().int().positive(),
  }),
});

export type Settings = z.infer<typeof settingsSchema>;
export type SettingsPatch = Partial<
  Omit<Settings, "id" | "version" | "capture">
> & {
  capture?: Partial<Settings["capture"]>;
};

export const DEFAULT_SETTINGS: Settings = {
  id: "main",
  version: SETTINGS_VERSION,
  paused: false,
  capture: {
    minDwellSeconds: 25,
    minScrollPercent: 15,
    minWords: 250,
    maxWords: 20_000,
  },
};

export async function getSettings(
  db: MnemosDatabase = database,
): Promise<Settings> {
  const stored = await db.settings.get("main");
  if (!stored) {
    await db.settings.put(DEFAULT_SETTINGS);
    return structuredClone(DEFAULT_SETTINGS);
  }
  const parsed = settingsSchema.safeParse(stored);
  if (parsed.success) return parsed.data;
  await db.settings.put(DEFAULT_SETTINGS);
  return structuredClone(DEFAULT_SETTINGS);
}

export async function setSettings(
  patch: SettingsPatch,
  db: MnemosDatabase = database,
): Promise<Settings> {
  return db.transaction("rw", db.settings, async () => {
    const current = await getSettings(db);
    const next = settingsSchema.parse({
      ...current,
      ...patch,
      capture: { ...current.capture, ...patch.capture },
    });
    await db.settings.put(next satisfies SettingsRecord);
    return next;
  });
}

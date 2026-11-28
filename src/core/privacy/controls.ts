import { database, type MnemosDatabase } from "../storage/database";
import type {
  BlocklistRecord,
  ChunkRecord,
  DocRecord,
} from "../storage/models";
import { setSettings } from "../settings";
import { rebuildLexicalIndex } from "../search/lexical";
import { invalidateVectorMatrix } from "../search/vectors";

export async function pauseCapture(
  paused: boolean,
  db: MnemosDatabase = database,
): Promise<void> {
  await setSettings({ paused }, db);
}

export async function setBlocklist(
  list: BlocklistRecord[],
  db: MnemosDatabase = database,
): Promise<void> {
  await db.transaction("rw", db.blocklist, async () => {
    await db.blocklist.clear();
    await db.blocklist.bulkPut(
      list.map((item) => ({
        ...item,
        host: item.host.toLowerCase().replace(/^\.+|\.+$/g, ""),
      })),
    );
  });
}

export async function getBlocklist(
  db: MnemosDatabase = database,
): Promise<BlocklistRecord[]> {
  return db.blocklist.toArray();
}

export async function pauseSite(
  host: string,
  paused: boolean,
  db: MnemosDatabase = database,
  now = Date.now(),
): Promise<void> {
  const normalized = host.toLowerCase().replace(/^\.+|\.+$/g, "");
  if (!normalized || normalized.includes("/"))
    throw new TypeError("Invalid host");
  if (paused)
    await db.blocklist.put({
      host: normalized,
      enabled: true,
      reason: "site-paused",
      createdAt: now,
    });
  else {
    const record = await db.blocklist.get(normalized);
    if (record?.reason === "site-paused") await db.blocklist.delete(normalized);
  }
}

export async function deleteDoc(
  id: string,
  db: MnemosDatabase = database,
): Promise<void> {
  await db.transaction("rw", db.docs, db.chunks, db.jobs, async () => {
    await db.docs.delete(id);
    await db.chunks.where("docId").equals(id).delete();
    await db.jobs
      .filter((job) => JSON.stringify(job.payload).includes(id))
      .delete();
  });
  await rebuildLexicalIndex(db);
  invalidateVectorMatrix();
}

export async function deleteDomain(
  host: string,
  db: MnemosDatabase = database,
): Promise<number> {
  const normalized = host.toLowerCase();
  const docs = await db.docs
    .filter(
      (doc) =>
        doc.domain === normalized || doc.domain.endsWith(`.${normalized}`),
    )
    .toArray();
  const ids = new Set(docs.map((doc) => doc.id));
  await db.transaction("rw", [db.docs, db.chunks, db.jobs], async () => {
    await db.docs.bulkDelete([...ids]);
    await db.chunks.filter((chunk) => ids.has(chunk.docId)).delete();
    await db.jobs
      .filter((job) =>
        ids.has(String((job.payload as { docId?: unknown }).docId)),
      )
      .delete();
  });
  if (docs.length) {
    await rebuildLexicalIndex(db);
    invalidateVectorMatrix();
  }
  return docs.length;
}

export async function deleteAll(db: MnemosDatabase = database): Promise<void> {
  await db.transaction(
    "rw",
    [db.docs, db.chunks, db.jobs, db.settings, db.blocklist, db.kv],
    async () => {
      await Promise.all([
        db.docs.clear(),
        db.chunks.clear(),
        db.jobs.clear(),
        db.settings.clear(),
        db.blocklist.clear(),
        db.kv.clear(),
      ]);
    },
  );
  invalidateVectorMatrix();
}

export async function exportAll(
  db: MnemosDatabase = database,
): Promise<{ exportedAt: number; docs: DocRecord[]; chunks: ChunkRecord[] }> {
  const [docs, chunks] = await Promise.all([
    db.docs.toArray(),
    db.chunks.toArray(),
  ]);
  return { exportedAt: Date.now(), docs, chunks };
}

export async function getStats(db: MnemosDatabase = database): Promise<{
  docs: number;
  chunks: number;
  embeddedChunks: number;
  unsupportedLocal: number;
  byType: Record<string, number>;
  paused: boolean;
}> {
  const [docs, chunks, settings] = await Promise.all([
    db.docs.toArray(),
    db.chunks.toArray(),
    db.settings.get("main"),
  ]);
  const byType: Record<string, number> = { web: 0, pdf: 0, youtube: 0 };
  for (const doc of docs) byType[doc.type] = (byType[doc.type] ?? 0) + 1;
  return {
    docs: docs.length,
    chunks: chunks.length,
    embeddedChunks: chunks.filter((chunk) => chunk.vec !== undefined).length,
    unsupportedLocal: docs.filter((doc) => doc.status === "unsupported-local")
      .length,
    byType,
    paused: settings?.paused ?? false,
  };
}

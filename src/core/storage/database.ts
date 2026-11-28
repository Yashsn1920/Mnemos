import Dexie, { type Table } from "dexie";
import type {
  BlocklistRecord,
  ChunkRecord,
  DocRecord,
  JobRecord,
  KvRecord,
  SettingsRecord,
} from "./models";

export const DATABASE_NAME = "mnemos";

export class MnemosDatabase extends Dexie {
  docs!: Table<DocRecord, string>;
  chunks!: Table<ChunkRecord, string>;
  jobs!: Table<JobRecord, string>;
  settings!: Table<SettingsRecord, string>;
  blocklist!: Table<BlocklistRecord, string>;
  kv!: Table<KvRecord, string>;

  constructor(name = DATABASE_NAME) {
    super(name);
    this.version(1).stores({
      docs: "&id,url,canonicalUrl,type,status,lastSeen",
      chunks: "&id,docId,ordinal",
      jobs: "&id,type,status,createdAt,updatedAt",
      settings: "&id,version",
      blocklist: "&host",
      kv: "&key",
    });
    this.version(2).stores({
      docs: "&id,url,canonicalUrl,type,status,lastSeen,domain,firstSeen",
      chunks: "&id,docId,ordinal,[docId+ordinal]",
      jobs: "&id,type,status,createdAt,updatedAt,nextRunAt,[status+nextRunAt]",
      settings: "&id,version",
      blocklist: "&host,enabled",
      kv: "&key",
    });
  }
}

export const database = new MnemosDatabase();

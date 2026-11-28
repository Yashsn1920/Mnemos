export type DocType = "web" | "pdf" | "youtube";
export type DocStatus =
  | "pending"
  | "indexed"
  | "no-text"
  | "unsupported-local"
  | "failed";

export type Locator =
  | { kind: "text-fragment"; start: string; end?: string }
  | { kind: "pdf-page"; page: number }
  | { kind: "yt-time"; seconds: number }
  | { kind: "none" };

export interface DocRecord {
  id: string;
  type: DocType;
  url: string;
  canonicalUrl: string;
  title: string;
  domain: string;
  firstSeen: number;
  lastSeen: number;
  readSeconds: number;
  contentHash: string;
  chunkCount: number;
  status: DocStatus;
  failReason?: string;
  source?: "passive" | "open-tabs";
  meta?: Record<string, unknown>;
}

export interface ChunkRecord {
  id: string;
  docId: string;
  ordinal: number;
  text: string;
  embedText: string;
  locator: Locator;
  vec?: Int8Array;
}

export type JobType = "embed-chunks" | "fetch-pdf" | "index-open-tab";
export type JobStatus = "queued" | "running" | "done" | "failed";

export interface JobRecord {
  id: string;
  type: JobType;
  payload: unknown;
  status: JobStatus;
  attempts: number;
  createdAt: number;
  updatedAt: number;
  nextRunAt: number;
  lastError?: string;
}

export interface SettingsRecord {
  id: "main";
  version: number;
  paused: boolean;
  capture: {
    minDwellSeconds: number;
    minScrollPercent: number;
    minWords: number;
    maxWords: number;
  };
}

export interface BlocklistRecord {
  host: string;
  enabled: boolean;
  reason?: string;
  createdAt: number;
}

export interface KvRecord {
  key: string;
  value: unknown;
}

import { z } from "zod";

export interface YoutubeChapter {
  title: string;
  seconds: number;
  embed: boolean;
}
export interface YoutubeMetadata {
  videoId: string;
  title: string;
  channel: string;
  description: string;
  chapters: YoutubeChapter[];
  strategy: "player-data" | "watch-html" | "dom";
}
export type YoutubeExtraction =
  | { ok: true; value: YoutubeMetadata }
  | { ok: false; reason: string };

export function youtubeWatchVideoId(urlValue: string): string | undefined {
  let url: URL;
  try {
    url = new URL(urlValue);
  } catch {
    return undefined;
  }
  if (
    (url.hostname !== "www.youtube.com" && url.hostname !== "youtube.com") ||
    url.pathname !== "/watch"
  )
    return undefined;
  const videoId = url.searchParams.get("v");
  return videoId && videoId.length <= 128 ? videoId : undefined;
}

const videoDetailsSchema = z
  .object({
    videoId: z.string().min(1),
    title: z.string().optional(),
    author: z.string().optional(),
    shortDescription: z.string().optional(),
  })
  .passthrough();
const playerResponseSchema = z
  .object({ videoDetails: videoDetailsSchema })
  .passthrough();
const timestampLine = /^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–:]?\s*(.+)$/;
const promoLine =
  /use code|%\s*off|discount|sponsor|affiliate|patreon|follow me|subscribe/i;
const excludedChapter = /sponsor|\bad\b|intro|outro/i;

export function extractYoutube(
  urlValue: string,
  input: {
    playerData?: unknown;
    html?: string;
    dom?: { title?: string; channel?: string; description?: string };
  },
): YoutubeExtraction {
  let url: URL;
  try {
    url = new URL(urlValue);
  } catch {
    return { ok: false, reason: "invalid-url" };
  }
  if (url.hostname !== "www.youtube.com" && url.hostname !== "youtube.com")
    return { ok: false, reason: "unsupported-host" };
  if (url.pathname.startsWith("/shorts/"))
    return { ok: false, reason: "unsupported-short" };
  const videoId = url.searchParams.get("v");
  if (!videoId || videoId.length > 128)
    return { ok: false, reason: "missing-video-id" };

  const player = playerResponseSchema.safeParse(input.playerData);
  const playerTitle = player.success
    ? player.data.videoDetails.title
    : undefined;
  if (
    player.success &&
    player.data.videoDetails.videoId === videoId &&
    playerTitle
  ) {
    const details = player.data.videoDetails;
    const chapters = extractObjectChapters(player.data);
    return {
      ok: true,
      value: {
        videoId,
        title: playerTitle.slice(0, 500),
        channel: (details.author ?? "").slice(0, 500),
        description: cleanDescription(details.shortDescription ?? ""),
        chapters: (chapters.length
          ? chapters
          : parseDescriptionChapters(details.shortDescription ?? "")
        ).slice(0, 500),
        strategy: "player-data",
      },
    };
  }

  if (input.html) {
    const extractedId = decodeCapture(
      input.html.match(
        /"videoDetails"\s*:\s*\{\s*"videoId"\s*:\s*"([^"]+)"/,
      )?.[1],
    );
    const title = decodeCapture(
      input.html.match(
        /"videoDetails"\s*:\s*\{[^}]{0,1000}?"title"\s*:\s*"((?:[^"\\]|\\.)*)"/,
      )?.[1],
    );
    const channel = decodeCapture(
      input.html.match(/"author"\s*:\s*"((?:[^"\\]|\\.)*)"/)?.[1],
    );
    const description = decodeCapture(
      input.html.match(/"shortDescription"\s*:\s*"((?:[^"\\]|\\.)*)"/)?.[1],
    );
    if (extractedId === videoId && title) {
      const chapters = parseHtmlChapters(input.html);
      return {
        ok: true,
        value: {
          videoId,
          title: title.slice(0, 500),
          channel: (channel ?? "").slice(0, 500),
          description: cleanDescription(description ?? ""),
          chapters: (chapters.length
            ? chapters
            : parseDescriptionChapters(description ?? "")
          ).slice(0, 500),
          strategy: "watch-html",
        },
      };
    }
  }

  const title = input.dom?.title?.trim();
  if (title)
    return {
      ok: true,
      value: {
        videoId,
        title: title.slice(0, 500),
        channel: (input.dom?.channel ?? "").slice(0, 500),
        description: cleanDescription(input.dom?.description ?? ""),
        chapters: parseDescriptionChapters(input.dom?.description ?? "").slice(
          0,
          500,
        ),
        strategy: "dom",
      },
    };
  return { ok: false, reason: "metadata-unavailable" };
}

export function cleanDescription(value: string): string {
  const lines = value
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/#[\p{L}\p{N}_]+/gu, " ")
    .split(/\r?\n/)
    .filter((line) => !promoLine.test(line));
  return lines.join(" ").replace(/\s+/g, " ").trim().slice(0, 1_500);
}

export function parseDescriptionChapters(
  description: string,
): YoutubeChapter[] {
  return description.split(/\r?\n/).flatMap((line) => {
    const match = timestampLine.exec(line);
    if (!match?.[1] || !match[2]) return [];
    const seconds = parseTimestamp(match[1]);
    return seconds === undefined
      ? []
      : [
          {
            title: match[2].trim().slice(0, 300),
            seconds,
            embed: !excludedChapter.test(match[2]),
          },
        ];
  });
}

function parseTimestamp(value: string): number | undefined {
  const parts = value.split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return undefined;
  return parts.length === 2
    ? (parts[0] ?? 0) * 60 + (parts[1] ?? 0)
    : (parts[0] ?? 0) * 3_600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
}

function decodeCapture(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.parse(`"${value}"`) as string;
  } catch {
    return undefined;
  }
}

function parseHtmlChapters(html: string): YoutubeChapter[] {
  const chapters: YoutubeChapter[] = [];
  const pattern =
    /"chapterRenderer"\s*:\s*\{[\s\S]{0,1000}?"title"\s*:\s*\{\s*(?:"simpleText"\s*:\s*"((?:[^"\\]|\\.)*)"|"runs"\s*:\s*\[\s*\{\s*"text"\s*:\s*"((?:[^"\\]|\\.)*)")[\s\S]{0,500}?"timeRangeStartMillis"\s*:\s*(\d+)/g;
  for (const match of html.matchAll(pattern)) {
    const title = decodeCapture(match[1] ?? match[2]);
    const millis = Number(match[3]);
    if (title && Number.isFinite(millis))
      chapters.push({
        title: title.slice(0, 300),
        seconds: Math.floor(millis / 1_000),
        embed: !excludedChapter.test(title),
      });
  }
  return chapters;
}

export function extractAssignedJson(
  scriptText: string,
  variableName = "ytInitialPlayerResponse",
): unknown | undefined {
  const marker = scriptText.indexOf(variableName);
  if (marker < 0) return undefined;
  const start = scriptText.indexOf("{", marker + variableName.length);
  if (start < 0) return undefined;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < scriptText.length; index++) {
    const char = scriptText[index];
    if (!char) continue;
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) {
      try {
        return JSON.parse(scriptText.slice(start, index + 1)) as unknown;
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

function extractObjectChapters(value: unknown): YoutubeChapter[] {
  const output: YoutubeChapter[] = [];
  const visit = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    const record = node as Record<string, unknown>;
    const renderer = record.chapterRenderer;
    if (renderer && typeof renderer === "object") {
      const chapter = renderer as Record<string, unknown>;
      const titleRecord =
        chapter.title && typeof chapter.title === "object"
          ? (chapter.title as Record<string, unknown>)
          : undefined;
      const title =
        typeof titleRecord?.simpleText === "string"
          ? titleRecord.simpleText
          : Array.isArray(titleRecord?.runs)
            ? titleRecord.runs
                .flatMap((run) =>
                  run &&
                  typeof run === "object" &&
                  "text" in run &&
                  typeof run.text === "string"
                    ? [run.text]
                    : [],
                )
                .join("")
            : "";
      const millis = Number(chapter.timeRangeStartMillis);
      if (title && Number.isFinite(millis))
        output.push({
          title: title.slice(0, 300),
          seconds: Math.floor(millis / 1_000),
          embed: !excludedChapter.test(title),
        });
    }
    for (const child of Object.values(record)) visit(child);
  };
  visit(value);
  return output.sort((a, b) => a.seconds - b.seconds);
}

import { messageClient } from "../src/core/messaging/client";
import {
  extractAssignedJson,
  extractYoutube,
  youtubeWatchVideoId,
} from "../src/sources/youtube/extract";

export default defineContentScript({
  matches: ["https://www.youtube.com/*", "https://youtube.com/*"],
  runAt: "document_idle",
  main() {
    let videoId = readVideoId();
    let watchedMilliseconds = 0;
    let lastTick = Date.now();
    let captureStarted = false;
    let lastPlaybackLogAt = 0;
    console.info("[Mnemos] YouTube capture script ready", {
      watchPage: Boolean(videoId),
    });

    const resetForRoute = () => {
      const nextId = readVideoId();
      if (nextId === videoId) return;
      videoId = nextId;
      watchedMilliseconds = 0;
      captureStarted = false;
      lastTick = Date.now();
      lastPlaybackLogAt = 0;
      console.info("[Mnemos] YouTube route changed", {
        watchPage: Boolean(videoId),
      });
    };
    document.addEventListener("yt-navigate-finish", resetForRoute);
    window.setInterval(() => {
      const now = Date.now();
      resetForRoute();
      const elapsed = Math.max(0, now - lastTick);
      lastTick = now;
      const video = document.querySelector("video");
      if (video && !video.paused && document.visibilityState === "visible") {
        watchedMilliseconds += Math.min(elapsed, 1_500);
        if (videoId && now - lastPlaybackLogAt >= 15_000) {
          lastPlaybackLogAt = now;
          console.info("[Mnemos] YouTube playback observed", {
            watchedSeconds: Math.floor(watchedMilliseconds / 1_000),
          });
        }
      }
      if (!captureStarted && videoId && watchedMilliseconds >= 60_000) {
        captureStarted = true;
        console.info("[Mnemos] YouTube capture threshold reached");
        void captureVideo(
          videoId,
          Math.floor(watchedMilliseconds / 1_000),
        ).catch((error: unknown) => {
          console.error("[Mnemos] YouTube capture failed", safeError(error));
        });
      }
    }, 1_000);
  },
});

function readVideoId(): string | undefined {
  return youtubeWatchVideoId(location.href);
}

async function captureVideo(
  expectedVideoId: string,
  watchedSeconds: number,
): Promise<void> {
  const url = location.href;
  let playerData: unknown;
  for (const script of Array.from(document.scripts)) {
    const body = script.textContent;
    if (
      !body ||
      body.length > 4_000_000 ||
      !body.includes("ytInitialPlayerResponse")
    )
      continue;
    playerData = extractAssignedJson(body);
    if (playerData) break;
  }
  let result = extractYoutube(url, { playerData });
  if (!result.ok) {
    const html = await fetchWatchPage(url).catch(() => undefined);
    const dom = {
      title:
        document.querySelector("h1.ytd-watch-metadata")?.textContent?.trim() ??
        document.title.replace(/\s*-\s*YouTube$/, ""),
      channel:
        document.querySelector("ytd-channel-name #text")?.textContent?.trim() ??
        "",
      description:
        document
          .querySelector("#description-inline-expander")
          ?.textContent?.trim() ??
        document
          .querySelector("ytd-text-inline-expander")
          ?.textContent?.trim() ??
        "",
    };
    result = extractYoutube(url, { html, dom });
  }
  if (
    !result.ok ||
    location.href !== url ||
    result.value.videoId !== expectedVideoId
  ) {
    console.warn("[Mnemos] YouTube metadata unavailable", {
      reason: result.ok ? "route-changed" : result.reason,
    });
    return;
  }
  const response = await messageClient.send({
    type: "youtube/capture",
    url,
    videoId: result.value.videoId,
    title: result.value.title,
    channel: result.value.channel,
    description: result.value.description,
    chapters: result.value.chapters,
    strategy: result.value.strategy,
    watchedSeconds: Math.max(60, watchedSeconds),
  });
  if (!response.accepted) {
    console.warn("[Mnemos] YouTube capture rejected", {
      reason: response.reason ?? "unknown",
    });
    return;
  }
  console.info("[Mnemos] YouTube capture accepted", {
    strategy: result.value.strategy,
  });
}

function safeError(error: unknown): string {
  return error instanceof Error ? error.name : "UnknownError";
}

async function fetchWatchPage(url: string): Promise<string> {
  const response = await fetch(url, {
    credentials: "include",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html") ||
    !response.body
  )
    throw new Error("YouTube page fetch failed");
  const declaredLength = Number(response.headers.get("content-length") ?? 0);
  if (declaredLength > 4_000_000)
    throw new Error("YouTube page exceeded size limit");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let output = "";
  while (true) {
    const next = await reader.read();
    if (next.done) break;
    output += decoder.decode(next.value, { stream: true });
    if (output.length > 4_000_000) {
      await reader.cancel();
      throw new Error("YouTube page exceeded size limit");
    }
  }
  return output + decoder.decode();
}

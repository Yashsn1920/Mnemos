function parseDescriptionTimestampLine(line) {
  const match = /^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–:]?\s*(.+)$/.exec(line);
  if (!match) return null;
  const parts = match[1].split(':').map(Number);
  const seconds = parts.length === 3
    ? parts[0] * 3600 + parts[1] * 60 + parts[2]
    : parts[0] * 60 + parts[1];
  return { title: match[2].trim(), seconds };
}

function decodeJsonString(value) {
  if (!value) return "";
  try { return JSON.parse('"' + value + '"'); } catch { return value; }
}

export function extractYouTube(input) {
  if (input.url) {
    const url = new URL(input.url);
    if (url.pathname.startsWith("/shorts/")) {
      return {
        title: "",
        description: "",
        chapters: [],
        strategy: "unsupported-short",
        chapterStrategy: "none",
      };
    }
  }

  const html = input.html || "";
  const playerData = input.playerData;
  const playerMatchesVideo = playerData
    && (!input.videoId || playerData.videoId === input.videoId);

  if (playerMatchesVideo) {
    const chapters = Array.isArray(playerData.chapters) ? playerData.chapters : [];
    return {
      title: playerData.title || "",
      description: playerData.description || "",
      chapters,
      strategy: "in-page-player",
      chapterStrategy: chapters.length ? "in-page-player" : "none",
    };
  }

  const videoDetails = /"videoDetails":\{"videoId":"([^"]+)","title":"((?:[^"\\]|\\.)*)"/.exec(html);
  const detailsMatchVideo = videoDetails
    && (!input.videoId || videoDetails[1] === input.videoId);
  if (detailsMatchVideo) {
    const descriptionMatch = /"shortDescription":"((?:[^"\\]|\\.)*)"/.exec(html);
    const title = decodeJsonString(videoDetails[2]);
    const description = descriptionMatch ? decodeJsonString(descriptionMatch[1]) : "";
    const chapters = [];
    let chapterStrategy = "none";
    const chapterRegex = /"chapterRenderer":\{"title":\{"simpleText":"((?:[^"\\]|\\.)*)"\},"timeRangeStartMillis":(\d+)/g;
    let match;
    while ((match = chapterRegex.exec(html))) {
      chapters.push({ title: decodeJsonString(match[1]), seconds: Number(match[2]) / 1000 });
    }
    if (chapters.length) chapterStrategy = "chapterRenderer";

    if (!chapters.length) {
      for (const line of description.split(/\r?\n/)) {
        const chapter = parseDescriptionTimestampLine(line);
        if (chapter) chapters.push(chapter);
      }
      if (chapters.length) chapterStrategy = "description-timestamps";
    }

    return {
      title,
      description,
      chapters,
      strategy: "refetched-watch-page",
      chapterStrategy,
    };
  }

  return {
    title: input.title || "",
    description: input.description || "",
    chapters: [],
    strategy: "dom-fallback",
    chapterStrategy: "none",
  };
}

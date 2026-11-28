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
  const html = input.html || "";
  const titleMatch = /"videoDetails":\{"videoId":"[^"]+","title":"((?:[^"\\]|\\.)*)"/.exec(html);
  const descriptionMatch = /"shortDescription":"((?:[^"\\]|\\.)*)"/.exec(html);
  const title = titleMatch ? decodeJsonString(titleMatch[1]) : input.title || "";
  const description = descriptionMatch ? decodeJsonString(descriptionMatch[1]) : input.description || "";

  const chapterRegex = /"chapterRenderer":\{"title":\{"simpleText":"((?:[^"\\]|\\.)*)"\},"timeRangeStartMillis":(\d+)/g;
  const chapters = [];
  let match;
  while ((match = chapterRegex.exec(html))) {
    chapters.push({ title: decodeJsonString(match[1]), seconds: Number(match[2]) / 1000 });
  }

  let strategy = "page-chapters";
  if (!chapters.length) {
    for (const line of description.split(/\r?\n/)) {
      const chapter = parseDescriptionTimestampLine(line);
      if (chapter) chapters.push(chapter);
    }
    strategy = chapters.length ? "description-timestamps" : "video-level";
  }

  return { title, description, chapters, strategy };
}

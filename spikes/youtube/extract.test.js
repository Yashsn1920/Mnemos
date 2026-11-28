import test from "node:test";
import assert from "node:assert/strict";
import { extractYouTube } from "./extract.js";

test("uses in-page metadata only when the video ID matches", () => {
  const result = extractYouTube({
    videoId: "expected",
    playerData: {
      videoId: "other",
      title: "Wrong",
      description: "Wrong",
      chapters: [],
    },
    html: '"videoDetails":{"videoId":"expected","title":"Right"},"shortDescription":"A description"',
  });
  assert.equal(result.title, "Right");
  assert.equal(result.strategy, "refetched-watch-page");
});

test("extracts chapterRenderer entries and JSON escapes", () => {
  const escapedTitle = JSON.stringify('A "quoted" title').slice(1, -1);
  const result = extractYouTube({
    videoId: "v1",
    html: `"videoDetails":{"videoId":"v1","title":"${escapedTitle}"},"shortDescription":"About","chapterRenderer":{"title":{"simpleText":"Start"},"timeRangeStartMillis":125000}`,
  });
  assert.equal(result.title, 'A "quoted" title');
  assert.deepEqual(result.chapters, [{ title: "Start", seconds: 125 }]);
});

test("falls back to DOM metadata when watch-page ID is mismatched", () => {
  const result = extractYouTube({
    videoId: "expected",
    html: '"videoDetails":{"videoId":"other","title":"Wrong"}',
    title: "Fallback title",
    description: "Fallback description",
  });
  assert.equal(result.title, "Fallback title");
  assert.equal(result.strategy, "dom-fallback");
});

test("uses description timestamps when the page has no chapterRenderer entries", () => {
  const result = extractYouTube({
    videoId: "v2",
    html: '"videoDetails":{"videoId":"v2","title":"A tutorial"},"shortDescription":"00:00 Introduction\\n1:23 Setup"',
  });
  assert.deepEqual(result.chapters, [
    { title: "Introduction", seconds: 0 },
    { title: "Setup", seconds: 83 },
  ]);
});

test("accepts matching in-page player metadata before fetching HTML", () => {
  const result = extractYouTube({
    videoId: "v3",
    playerData: {
      videoId: "v3",
      title: "Player title",
      description: "Player description",
      chapters: [{ title: "Chapter one", seconds: 15 }],
    },
    html: '"videoDetails":{"videoId":"v3","title":"HTML title"}',
  });
  assert.equal(result.title, "Player title");
  assert.equal(result.strategy, "in-page-player");
});

test("rejects Shorts rather than creating a video document", () => {
  const result = extractYouTube({
    url: "https://www.youtube.com/shorts/7GJq4Ndipdo",
    videoId: "7GJq4Ndipdo",
    html: '"videoDetails":{"videoId":"7GJq4Ndipdo","title":"A short"}',
  });
  assert.equal(result.strategy, "unsupported-short");
  assert.equal(result.title, "");
  assert.equal(result.description, "");
});

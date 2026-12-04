import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  extractAssignedJson,
  extractYoutube,
  youtubeWatchVideoId,
} from "../../src/sources/youtube/extract";

const fixtures = JSON.parse(
  readFileSync(
    new URL("../fixtures/youtube/fixtures.json", import.meta.url),
    "utf8",
  ),
) as Array<{
  url: string;
  playerData: unknown;
  expected: { title: string; chapterCount: number };
}>;

describe("YouTube metadata extraction", () => {
  it("recognizes watch routes reached through YouTube's single-page navigation", () => {
    expect(youtubeWatchVideoId("https://www.youtube.com/")).toBeUndefined();
    expect(
      youtubeWatchVideoId(
        "https://www.youtube.com/watch?v=abc123&feature=share",
      ),
    ).toBe("abc123");
    expect(youtubeWatchVideoId("https://youtube.com/watch?v=abc123")).toBe(
      "abc123",
    );
    expect(
      youtubeWatchVideoId("https://www.youtube.com/shorts/abc123"),
    ).toBeUndefined();
    expect(
      youtubeWatchVideoId("https://www.youtube.com/watch?v="),
    ).toBeUndefined();
    expect(
      youtubeWatchVideoId(`https://www.youtube.com/watch?v=${"a".repeat(129)}`),
    ).toBeUndefined();
  });

  it("accepts matching player data and chapter simpleText/runs forms", () => {
    const result = extractYoutube("https://www.youtube.com/watch?v=abc123", {
      playerData: {
        videoDetails: {
          videoId: "abc123",
          title: "Video title",
          author: "Channel",
          shortDescription: "Useful info",
        },
        chapters: [
          {
            chapterRenderer: {
              title: { simpleText: "Opening" },
              timeRangeStartMillis: 0,
            },
          },
          {
            chapterRenderer: {
              title: { runs: [{ text: "Sponsor break" }] },
              timeRangeStartMillis: 10_000,
            },
          },
        ],
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.strategy).toBe("player-data");
      expect(result.value.chapters).toEqual([
        { title: "Opening", seconds: 0, embed: true },
        { title: "Sponsor break", seconds: 10, embed: false },
      ]);
    }
  });

  it("rejects stale player data and falls back to matching watch HTML", () => {
    const html =
      '{"videoDetails":{"videoId":"abc123","title":"From HTML","author":"Maker","shortDescription":"Great topic"},"chapters":[{"chapterRenderer":{"title":{"simpleText":"Details"},"timeRangeStartMillis":65000}}]}';
    const result = extractYoutube("https://www.youtube.com/watch?v=abc123", {
      playerData: { videoDetails: { videoId: "stale", title: "Wrong" } },
      html,
    });
    expect(result.ok).toBe(true);
    if (result.ok)
      expect(result.value).toMatchObject({
        title: "From HTML",
        strategy: "watch-html",
        chapters: [{ title: "Details", seconds: 65 }],
      });
  });

  it("cleans promo-heavy descriptions and parses timestamps only as a fallback", () => {
    const result = extractYoutube("https://www.youtube.com/watch?v=abc123", {
      dom: {
        title: "Topic",
        channel: "Maker",
        description:
          "Use code SAVE for 20% off\n00:30 - Core concept\n01:20 Sponsor break\nhttps://example.com #topic",
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.strategy).toBe("dom");
      expect(result.value.description).not.toMatch(
        /SAVE|Sponsor|example\.com|#topic/,
      );
      expect(result.value.chapters).toEqual([
        { title: "Core concept", seconds: 30, embed: true },
        { title: "Sponsor break", seconds: 80, embed: false },
      ]);
    }
  });

  it("extracts assigned JSON safely and degrades when inputs are corrupted", () => {
    expect(
      extractAssignedJson(
        'x.ytInitialPlayerResponse = {"a":{"b":"} literal"}};',
      ),
    ).toEqual({ a: { b: "} literal" } });
    expect(
      extractYoutube("https://www.youtube.com/watch?v=abc123", {
        playerData: {},
        html: "<broken",
        dom: {},
      }),
    ).toEqual({ ok: false, reason: "metadata-unavailable" });
    expect(
      extractYoutube("https://www.youtube.com/shorts/abc123", {
        dom: { title: "Short" },
      }),
    ).toEqual({ ok: false, reason: "unsupported-short" });
    expect(
      extractYoutube("https://www.youtube.com/watch?v=abc123", {
        playerData: {},
        html: "",
        dom: { title: "Still available" },
      }),
    ).toMatchObject({
      ok: true,
      value: { title: "Still available", strategy: "dom" },
    });
  });

  it("retains Stage 0 title and chapter snippets from ten varied real videos", () => {
    expect(fixtures).toHaveLength(10);
    for (const fixture of fixtures) {
      const result = extractYoutube(fixture.url, {
        playerData: fixture.playerData,
      });
      expect(result.ok, fixture.url).toBe(true);
      if (result.ok) {
        expect(result.value.title).toBe(fixture.expected.title);
        expect(result.value.chapters).toHaveLength(
          fixture.expected.chapterCount,
        );
      }
    }
  });
});

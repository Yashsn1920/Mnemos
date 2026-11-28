import { describe, expect, it } from "vitest";
import { canonicalizeUrl } from "../../src/core/capture/canonical";
import { chunkText } from "../../src/core/capture/chunker";
import { initialDwellState, updateDwell } from "../../src/core/capture/dwell";
import { privacyRejection } from "../../src/core/capture/privacy";

describe("capture primitives", () => {
  it("counts only recent-input visible focused dwell and resets for SPA routes", () => {
    const cfg = { minDwellSeconds: 25, minScrollPercent: 15, minWords: 250 };
    let state = initialDwellState(0, true, true);
    state = updateDwell(
      state,
      { type: "scroll", percent: 20, shortPage: false, at: 1 },
      cfg,
      300,
    );
    state = updateDwell(state, { type: "tick", at: 25_001 }, cfg, 300);
    expect(state.thresholdReached).toBe(true);
    state = updateDwell(state, { type: "route-change", at: 25_002 }, cfg, 300);
    expect(state.activeMilliseconds).toBe(0);
    expect(state.thresholdReached).toBe(false);
  });

  it("does not qualify idle, hidden, unfocused, under-scrolled, or short-word pages", () => {
    const cfg = { minDwellSeconds: 25, minScrollPercent: 15, minWords: 250 };
    let state = initialDwellState(0, true, true);
    state = updateDwell(
      state,
      { type: "scroll", percent: 5, shortPage: false, at: 1 },
      cfg,
      300,
    );
    state = updateDwell(state, { type: "tick", at: 25_001 }, cfg, 300);
    expect(state.thresholdReached).toBe(false);

    state = initialDwellState(0, false, true);
    state = updateDwell(state, { type: "input", at: 1 }, cfg, 300);
    state = updateDwell(
      state,
      { type: "scroll", percent: 20, shortPage: false, at: 2 },
      cfg,
      300,
    );
    state = updateDwell(state, { type: "tick", at: 30_000 }, cfg, 300);
    expect(state.thresholdReached).toBe(false);

    state = initialDwellState(0, true, true);
    state = updateDwell(
      state,
      { type: "scroll", percent: 20, shortPage: false, at: 1 },
      cfg,
      100,
    );
    state = updateDwell(state, { type: "tick", at: 25_001 }, cfg, 100);
    expect(state.thresholdReached).toBe(false);
  });

  it("canonicalizes tracking data and ignores cross-site canonical URLs", () => {
    expect(
      canonicalizeUrl(
        "HTTPS://Example.COM/a///?utm_source=x&gclid=y&ok=1#frag",
        "https://evil.test/",
      ),
    ).toBe("https://example.com/a?ok=1");
    expect(
      canonicalizeUrl(
        "https://example.com/a?fbclid=x",
        "https://example.com/canonical/",
      ),
    ).toBe("https://example.com/canonical");
  });

  it("blocks sensitive pages and private contexts", () => {
    expect(privacyRejection("https://example.com/login", false, false)).toBe(
      "sensitive-path",
    );
    expect(privacyRejection("https://example.com/article", false, true)).toBe(
      "private-window",
    );
    expect(
      privacyRejection("https://example.com/article", false, false),
    ).toBeUndefined();
  });

  it("makes overlapping title-prefixed chunks with text-fragment locators", () => {
    const chunks = chunkText(
      "Title",
      Array.from({ length: 400 }, (_, i) => `word${i}`).join(" "),
    );
    expect(chunks.length).toBe(3);
    expect(chunks[0]?.embedText.startsWith("Title. ")).toBe(true);
    expect(chunks[0]?.locator.kind).toBe("text-fragment");
    expect(chunks[0]?.text.split(" ").slice(-30)).toEqual(
      chunks[1]?.text.split(" ").slice(0, 30),
    );
  });
});

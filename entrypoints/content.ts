import { messageClient } from "../src/core/messaging/client";
import { extractArticle, scheduleIdle } from "../src/core/capture/extract";
import { initialDwellState, updateDwell } from "../src/core/capture/dwell";
import { privacyRejection } from "../src/core/capture/privacy";
import { browser } from "wxt/browser";
import { z } from "zod";

const indexTabRequestSchema = z
  .object({ type: z.literal("page/index-tab") })
  .strict();

export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  runAt: "document_idle",
  main() {
    browser.runtime.onMessage.addListener((raw, sender) => {
      if (
        sender.id !== browser.runtime.id ||
        !indexTabRequestSchema.safeParse(raw).success
      )
        return;
      return extractForOpenTabs();
    });
    void beginCapture().catch(() => undefined);
  },
});

async function beginCapture(): Promise<void> {
  if (location.hostname === "www.youtube.com" && location.pathname === "/watch")
    return;
  const { paused, capture } = await messageClient.send({ type: "page/config" });
  if (
    paused ||
    privacyRejection(
      location.href,
      Boolean(document.querySelector('input[type="password"]')),
      false,
    )
  )
    return;
  let state = initialDwellState(
    Date.now(),
    document.visibilityState === "visible",
    document.hasFocus(),
  );
  if (document.documentElement.scrollHeight < window.innerHeight * 1.5)
    state = updateDwell(
      state,
      { type: "scroll", percent: 0, shortPage: true, at: Date.now() },
      capture,
      0,
    );
  let captured = false;
  let currentUrl = location.href;
  const tick = () => {
    if (captured) return;
    state = updateDwell(
      state,
      { type: "tick", at: Date.now() },
      capture,
      document.body?.innerText.split(/\s+/).length ?? 0,
    );
    if (state.thresholdReached) {
      captured = true;
      const dwell = Math.floor(state.activeMilliseconds / 1000);
      void scheduleIdle(() => {
        if (
          privacyRejection(
            location.href,
            Boolean(document.querySelector('input[type="password"]')),
            false,
          )
        )
          return undefined;
        const clone = document.cloneNode(true) as Document;
        const article = extractArticle(clone, capture.maxWords);
        if (!article || article.wordCount < capture.minWords) return undefined;
        return messageClient.send({
          type: "page/capture",
          title: article.title,
          url: location.href,
          canonicalUrl: document.querySelector<HTMLLinkElement>(
            'link[rel="canonical"]',
          )?.href,
          text: article.text,
          readSeconds: dwell,
          truncated: article.truncated,
        });
      });
    }
  };
  const input = () => {
    state = updateDwell(state, { type: "input", at: Date.now() }, capture, 0);
  };
  const visibility = () => {
    state = updateDwell(
      state,
      {
        type: "visibility",
        visible: document.visibilityState === "visible",
        at: Date.now(),
      },
      capture,
      0,
    );
  };
  const focus = () => {
    state = updateDwell(
      state,
      { type: "focus", focused: true, at: Date.now() },
      capture,
      0,
    );
  };
  const blur = () => {
    state = updateDwell(
      state,
      { type: "focus", focused: false, at: Date.now() },
      capture,
      0,
    );
  };
  const scroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max <= 0 ? 100 : (window.scrollY / max) * 100;
    state = updateDwell(
      state,
      {
        type: "scroll",
        percent,
        shortPage:
          document.documentElement.scrollHeight < window.innerHeight * 1.5,
        at: Date.now(),
      },
      capture,
      0,
    );
  };
  document.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("focus", focus);
  window.addEventListener("blur", blur);
  for (const event of [
    "keydown",
    "mousedown",
    "mousemove",
    "wheel",
    "touchstart",
  ])
    document.addEventListener(event, input, { passive: true });
  window.setInterval(() => {
    if (location.href !== currentUrl) {
      currentUrl = location.href;
      state = updateDwell(
        state,
        { type: "route-change", at: Date.now() },
        capture,
        0,
      );
      captured = false;
      return;
    }
    tick();
  }, 1_000);
}

async function extractForOpenTabs(): Promise<
  | {
      title: string;
      url: string;
      canonicalUrl?: string;
      text: string;
      truncated: boolean;
    }
  | undefined
> {
  if (
    document.querySelectorAll("*").length > 50_000 ||
    privacyRejection(
      location.href,
      Boolean(document.querySelector('input[type="password"]')),
      false,
    )
  )
    return undefined;
  const { paused, capture } = await messageClient.send({ type: "page/config" });
  if (paused) return undefined;
  const article = await scheduleIdle(() =>
    extractArticle(document.cloneNode(true) as Document, capture.maxWords),
  );
  if (
    !article ||
    article.wordCount < capture.minWords ||
    new TextEncoder().encode(article.text).byteLength > 200_000
  )
    return undefined;
  const canonicalUrl = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )?.href;
  return {
    title: article.title,
    url: location.href,
    ...(canonicalUrl ? { canonicalUrl } : {}),
    text: article.text,
    truncated: article.truncated,
  };
}

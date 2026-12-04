import { describe, expect, it } from "vitest";
import {
  createMessageClient,
  createMessageRouter,
  type HandlerMap,
} from "../../src/core/messaging/protocol";

describe("typed messaging", () => {
  const handlers: HandlerMap = {
    "page/config": async () => ({
      paused: false,
      capture: {
        minDwellSeconds: 25,
        minScrollPercent: 15,
        minWords: 250,
        maxWords: 20_000,
      },
    }),
    "page/capture": async (request) => ({ accepted: true, docId: request.url }),
    "search/lexical": async () => ({ results: [] }),
    "search/hybrid": async () => ({ results: [] }),
    "settings/get": async () => ({
      settings: {
        id: "main",
        version: 1,
        paused: false,
        capture: {
          minDwellSeconds: 25,
          minScrollPercent: 15,
          minWords: 250,
          maxWords: 20_000,
        },
      },
    }),
    "settings/set": async () => ({
      settings: {
        id: "main",
        version: 1,
        paused: false,
        capture: {
          minDwellSeconds: 25,
          minScrollPercent: 15,
          minWords: 250,
          maxWords: 20_000,
        },
      },
    }),
    "control/get-blocklist": async () => ({ entries: [] }),
    "control/set-blocklist": async (request) => ({
      saved: request.entries.length,
    }),
    "control/pause-site": async (request) => ({ paused: request.paused }),
    "control/delete-doc": async () => ({ deleted: true }),
    "control/delete-domain": async () => ({ deleted: 0 }),
    "control/delete-all": async () => ({ deleted: true }),
    "control/export": async () => ({ json: "{}" }),
    "control/stats": async () => ({
      docs: 0,
      chunks: 0,
      embeddedChunks: 0,
      unsupportedLocal: 0,
      byType: {},
      paused: false,
    }),
    "result/open": async () => ({ opened: true }),
    "index/open-tabs": async () => ({ accepted: 0, skipped: 0 }),
    "youtube/capture": async (request) => ({
      accepted: true,
      docId: request.videoId,
    }),
  };

  it("routes schema-valid messages only from the expected sender", async () => {
    const router = createMessageRouter(
      handlers,
      "moz-extension://mnemos",
      "mnemos-id",
    );
    const accepted = await router(
      { type: "page/config" },
      {
        id: "mnemos-id",
        url: "https://example.com/article",
        tab: { url: "https://example.com/article" },
      },
    );
    expect(accepted).toEqual({
      ok: true,
      data: {
        paused: false,
        capture: {
          minDwellSeconds: 25,
          minScrollPercent: 15,
          minWords: 250,
          maxWords: 20_000,
        },
      },
    });

    const forbidden = await router(
      {
        type: "page/config",
      },
      { id: "other-extension", url: "https://example.com/article" },
    );
    expect(forbidden.ok).toBe(false);
  });

  it("rejects unknown types and validates response payloads in the client", async () => {
    const router = createMessageRouter(
      handlers,
      "moz-extension://mnemos",
      "mnemos-id",
    );
    expect(
      await router(
        { type: "page/unknown" },
        { id: "mnemos-id", url: "https://example.com/" },
      ),
    ).toMatchObject({ ok: false, error: { code: "invalid-message" } });

    const invalidClient = createMessageClient(async () => ({
      ok: true,
      data: { wrong: true },
    }));
    await expect(invalidClient.send({ type: "control/stats" })).rejects.toThrow(
      "Invalid response",
    );
    const validClient = createMessageClient(async () => ({
      ok: true,
      data: {
        docs: 0,
        chunks: 0,
        embeddedChunks: 0,
        unsupportedLocal: 0,
        byType: {},
        paused: false,
      },
    }));
    await expect(validClient.send({ type: "control/stats" })).resolves.toEqual({
      docs: 0,
      chunks: 0,
      embeddedChunks: 0,
      unsupportedLocal: 0,
      byType: {},
      paused: false,
    });
  });

  it("accepts YouTube capture messages from the apex watch host", async () => {
    const router = createMessageRouter(
      handlers,
      "moz-extension://mnemos",
      "mnemos-id",
    );
    const response = await router(
      {
        type: "youtube/capture",
        url: "https://youtube.com/watch?v=abc123",
        videoId: "abc123",
        title: "Video title",
        channel: "Test channel",
        description: "",
        chapters: [],
        strategy: "dom",
        watchedSeconds: 60,
      },
      {
        id: "mnemos-id",
        url: "https://www.youtube.com/watch?v=abc123&feature=share",
        tab: {
          url: "https://www.youtube.com/watch?v=abc123&list=PL123&index=2",
        },
      },
    );
    expect(response).toEqual({
      ok: true,
      data: { accepted: true, docId: "abc123" },
    });
  });

  it("rejects YouTube capture requests for a different video or non-watch page", async () => {
    const router = createMessageRouter(
      handlers,
      "moz-extension://mnemos",
      "mnemos-id",
    );
    const sender = {
      id: "mnemos-id",
      url: "https://www.youtube.com/watch?v=abc123&feature=share",
      tab: {
        url: "https://www.youtube.com/watch?v=abc123&list=PL123&index=2",
      },
    };
    const request = {
      type: "youtube/capture",
      url: "https://youtube.com/watch?v=other456",
      videoId: "other456",
      title: "Video title",
      channel: "Test channel",
      description: "",
      chapters: [],
      strategy: "dom",
      watchedSeconds: 60,
    };

    await expect(router(request, sender)).resolves.toMatchObject({
      ok: false,
      error: { code: "forbidden" },
    });
    await expect(
      router(
        {
          ...request,
          url: "https://youtube.com/",
        },
        sender,
      ),
    ).resolves.toMatchObject({
      ok: false,
      error: { code: "forbidden" },
    });
  });
});

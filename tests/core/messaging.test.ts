import { describe, expect, it } from "vitest";
import {
  createMessageClient,
  createMessageRouter,
  type HandlerMap,
} from "../../src/core/messaging/protocol";

describe("typed messaging", () => {
  const handlers: HandlerMap = {
    "page/seen": async (request) => ({ accepted: true, docId: request.url }),
    "debug/list-docs": async () => ({ docs: [] }),
  };

  it("routes schema-valid messages only from the expected sender", async () => {
    const router = createMessageRouter(
      handlers,
      "moz-extension://mnemos",
      "mnemos-id",
    );
    const accepted = await router(
      {
        type: "page/seen",
        title: "Example",
        url: "https://example.com/article",
      },
      {
        id: "mnemos-id",
        url: "https://example.com/article",
        tab: { url: "https://example.com/article" },
      },
    );
    expect(accepted).toEqual({
      ok: true,
      data: { accepted: true, docId: "https://example.com/article" },
    });

    const forbidden = await router(
      {
        type: "page/seen",
        title: "Example",
        url: "https://example.com/article",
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
    await expect(
      invalidClient.send({ type: "debug/list-docs" }),
    ).rejects.toThrow("Invalid response");
    const validClient = createMessageClient(async () => ({
      ok: true,
      data: { docs: [] },
    }));
    await expect(
      validClient.send({ type: "debug/list-docs" }),
    ).resolves.toEqual({ docs: [] });
  });
});

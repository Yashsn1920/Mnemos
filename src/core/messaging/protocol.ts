import { z } from "zod";

export const messageDefinitions = {
  "page/config": {
    request: z.object({ type: z.literal("page/config") }).strict(),
    response: z
      .object({
        paused: z.boolean(),
        capture: z
          .object({
            minDwellSeconds: z.number(),
            minScrollPercent: z.number(),
            minWords: z.number(),
            maxWords: z.number(),
          })
          .strict(),
      })
      .strict(),
    sender: "content",
  },
  "page/capture": {
    request: z
      .object({
        type: z.literal("page/capture"),
        title: z.string().max(500),
        url: z.string().url().max(4_096),
        canonicalUrl: z.string().url().max(4_096).optional(),
        text: z.string().max(200_000),
        readSeconds: z.number().int().min(25).max(86_400),
        truncated: z.boolean(),
      })
      .strict(),
    response: z
      .object({
        accepted: z.boolean(),
        docId: z.string().optional(),
        reason: z.string().optional(),
      })
      .strict(),
    sender: "content",
  },
  "search/lexical": {
    request: z
      .object({
        type: z.literal("search/lexical"),
        query: z.string().min(1).max(500),
      })
      .strict(),
    response: z
      .object({
        results: z.array(
          z
            .object({
              title: z.string(),
              url: z.string().url(),
              domain: z.string(),
              passage: z.string(),
              score: z.number(),
            })
            .strict(),
        ),
      })
      .strict(),
    sender: "extension",
  },
  "search/hybrid": {
    request: z
      .object({
        type: z.literal("search/hybrid"),
        query: z.string().min(1).max(500),
      })
      .strict(),
    response: z
      .object({
        results: z.array(
          z
            .object({
              title: z.string(),
              url: z.string().url(),
              deepLink: z.string().url(),
              domain: z.string(),
              passage: z.string(),
              score: z.number(),
            })
            .strict(),
        ),
      })
      .strict(),
    sender: "extension",
  },
  "settings/get": {
    request: z.object({ type: z.literal("settings/get") }).strict(),
    response: z
      .object({
        settings: z
          .object({
            id: z.literal("main"),
            version: z.number(),
            paused: z.boolean(),
            capture: z
              .object({
                minDwellSeconds: z.number(),
                minScrollPercent: z.number(),
                minWords: z.number(),
                maxWords: z.number(),
              })
              .strict(),
          })
          .strict(),
      })
      .strict(),
    sender: "extension",
  },
  "settings/set": {
    request: z
      .object({
        type: z.literal("settings/set"),
        paused: z.boolean().optional(),
        capture: z
          .object({
            minDwellSeconds: z.number().int().positive().optional(),
            minScrollPercent: z.number().int().min(0).max(100).optional(),
            minWords: z.number().int().positive().optional(),
            maxWords: z.number().int().positive().optional(),
          })
          .strict()
          .optional(),
      })
      .strict(),
    response: z
      .object({
        settings: z
          .object({
            id: z.literal("main"),
            version: z.number(),
            paused: z.boolean(),
            capture: z
              .object({
                minDwellSeconds: z.number(),
                minScrollPercent: z.number(),
                minWords: z.number(),
                maxWords: z.number(),
              })
              .strict(),
          })
          .strict(),
      })
      .strict(),
    sender: "extension",
  },
  "control/get-blocklist": {
    request: z.object({ type: z.literal("control/get-blocklist") }).strict(),
    response: z
      .object({
        entries: z.array(
          z
            .object({
              host: z.string(),
              enabled: z.boolean(),
              reason: z.string().optional(),
              createdAt: z.number(),
            })
            .strict(),
        ),
      })
      .strict(),
    sender: "extension",
  },
  "control/set-blocklist": {
    request: z
      .object({
        type: z.literal("control/set-blocklist"),
        entries: z
          .array(
            z
              .object({
                host: z.string().min(1).max(253),
                enabled: z.boolean(),
                reason: z.string().max(200).optional(),
                createdAt: z.number().nonnegative(),
              })
              .strict(),
          )
          .max(2_000),
      })
      .strict(),
    response: z.object({ saved: z.number() }).strict(),
    sender: "extension",
  },
  "control/pause-site": {
    request: z
      .object({
        type: z.literal("control/pause-site"),
        host: z.string().min(1).max(253),
        paused: z.boolean(),
      })
      .strict(),
    response: z.object({ paused: z.boolean() }).strict(),
    sender: "extension",
  },
  "control/delete-doc": {
    request: z
      .object({
        type: z.literal("control/delete-doc"),
        id: z.string().max(1_000),
      })
      .strict(),
    response: z.object({ deleted: z.boolean() }).strict(),
    sender: "extension",
  },
  "control/delete-domain": {
    request: z
      .object({
        type: z.literal("control/delete-domain"),
        host: z.string().min(1).max(253),
      })
      .strict(),
    response: z.object({ deleted: z.number().int().nonnegative() }).strict(),
    sender: "extension",
  },
  "control/delete-all": {
    request: z
      .object({
        type: z.literal("control/delete-all"),
        confirm: z.literal(true),
      })
      .strict(),
    response: z.object({ deleted: z.literal(true) }).strict(),
    sender: "extension",
  },
  "control/export": {
    request: z.object({ type: z.literal("control/export") }).strict(),
    response: z.object({ json: z.string().max(10_000_000) }).strict(),
    sender: "extension",
  },
  "control/stats": {
    request: z.object({ type: z.literal("control/stats") }).strict(),
    response: z
      .object({
        docs: z.number().int(),
        chunks: z.number().int(),
        embeddedChunks: z.number().int(),
        unsupportedLocal: z.number().int(),
        byType: z.record(z.string(), z.number()),
        paused: z.boolean(),
      })
      .strict(),
    sender: "extension",
  },
  "result/open": {
    request: z
      .object({
        type: z.literal("result/open"),
        url: z.string().url().max(4_096),
      })
      .strict(),
    response: z.object({ opened: z.literal(true) }).strict(),
    sender: "extension",
  },
  "index/open-tabs": {
    request: z.object({ type: z.literal("index/open-tabs") }).strict(),
    response: z
      .object({ accepted: z.number().int(), skipped: z.number().int() })
      .strict(),
    sender: "extension",
  },
  "youtube/capture": {
    request: z
      .object({
        type: z.literal("youtube/capture"),
        url: z.string().url().max(4_096),
        videoId: z.string().min(1).max(128),
        title: z.string().min(1).max(500),
        channel: z.string().max(500),
        description: z.string().max(1_500),
        chapters: z
          .array(
            z
              .object({
                title: z.string().max(300),
                seconds: z.number().int().nonnegative(),
                embed: z.boolean(),
              })
              .strict(),
          )
          .max(500),
        strategy: z.enum(["player-data", "watch-html", "dom"]),
        watchedSeconds: z.number().int().min(60).max(86_400),
      })
      .strict(),
    response: z
      .object({
        accepted: z.boolean(),
        docId: z.string().optional(),
        reason: z.string().optional(),
      })
      .strict(),
    sender: "content",
  },
} as const;

export type MessageType = keyof typeof messageDefinitions;
export type RequestFor<K extends MessageType> = z.infer<
  (typeof messageDefinitions)[K]["request"]
>;
export type ResponseFor<K extends MessageType> = z.infer<
  (typeof messageDefinitions)[K]["response"]
>;
export type AnyRequest = { [K in MessageType]: RequestFor<K> }[MessageType];

export interface MessageSender {
  id?: string;
  url?: string;
  tab?: { url?: string; incognito?: boolean };
}

export type WireResponse =
  | { ok: true; data: unknown }
  | {
      ok: false;
      error: {
        code: "invalid-message" | "forbidden" | "handler-error";
        message: string;
      };
    };

export type HandlerMap = {
  [K in MessageType]: (
    request: RequestFor<K>,
    sender: MessageSender,
  ) => Promise<ResponseFor<K>>;
};

export type MessageTransport = (request: AnyRequest) => Promise<unknown>;

const envelopeSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), data: z.unknown() }).strict(),
  z
    .object({
      ok: z.literal(false),
      error: z
        .object({
          code: z.enum(["invalid-message", "forbidden", "handler-error"]),
          message: z.string(),
        })
        .strict(),
    })
    .strict(),
]);

export function createMessageClient(transport: MessageTransport) {
  return {
    async send<K extends MessageType>(
      request: RequestFor<K>,
    ): Promise<ResponseFor<K>> {
      const wire = envelopeSchema.parse(await transport(request as AnyRequest));
      if (!wire.ok)
        throw new Error(`${wire.error.code}: ${wire.error.message}`);
      const response = messageDefinitions[request.type].response.safeParse(
        wire.data,
      );
      if (!response.success)
        throw new Error(`Invalid response for ${request.type}`);
      return response.data as ResponseFor<K>;
    },
  };
}

export function createMessageRouter(
  handlers: HandlerMap,
  extensionOrigin: string,
  extensionId: string,
): (raw: unknown, sender: MessageSender) => Promise<WireResponse> {
  return async (raw, sender) => {
    if (
      sender.id !== extensionId ||
      !raw ||
      typeof raw !== "object" ||
      !("type" in raw)
    ) {
      return {
        ok: false,
        error: {
          code: "forbidden",
          message: "Unknown sender or malformed message.",
        },
      };
    }

    const type = (raw as { type?: unknown }).type;
    if (typeof type !== "string" || !Object.hasOwn(messageDefinitions, type)) {
      return {
        ok: false,
        error: { code: "invalid-message", message: "Unknown message type." },
      };
    }

    const definition = messageDefinitions[type as MessageType];
    const parsed = definition.request.safeParse(raw);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "invalid-message",
          message: "Message validation failed.",
        },
      };
    }

    if (definition.sender === "extension") {
      if (!sender.url || getOrigin(sender.url) !== extensionOrigin) {
        return {
          ok: false,
          error: { code: "forbidden", message: "Extension page required." },
        };
      }
    } else {
      if (
        type !== "page/capture" &&
        type !== "page/config" &&
        type !== "youtube/capture"
      ) {
        return {
          ok: false,
          error: { code: "forbidden", message: "Content page required." },
        };
      }
      const pageUrl = sender.tab?.url ?? sender.url;
      const pageRequest = parsed.data as
        | RequestFor<"page/capture">
        | RequestFor<"youtube/capture">;
      const youtubeCapture = type === "youtube/capture";
      if (
        !pageUrl ||
        !samePage(sender.url ?? pageUrl, pageUrl, youtubeCapture) ||
        (type !== "page/config" &&
          !samePage(pageRequest.url, pageUrl, youtubeCapture))
      ) {
        return {
          ok: false,
          error: {
            code: "forbidden",
            message: "Page sender does not match the request URL.",
          },
        };
      }
    }

    try {
      const result = await dispatch(
        handlers,
        type as MessageType,
        parsed.data,
        sender,
      );
      return { ok: true, data: result };
    } catch {
      return {
        ok: false,
        error: { code: "handler-error", message: "Message handler failed." },
      };
    }
  };
}

function samePage(
  left: string,
  right: string,
  allowSameYoutubeVideo = false,
): boolean {
  try {
    const a = new URL(left);
    const b = new URL(right);
    a.hash = "";
    b.hash = "";
    if (
      (a.protocol === "http:" || a.protocol === "https:") &&
      a.href === b.href
    )
      return true;
    return allowSameYoutubeVideo && sameYoutubeVideo(a, b);
  } catch {
    return false;
  }
}

function sameYoutubeVideo(a: URL, b: URL): boolean {
  const youtubeHosts = new Set(["www.youtube.com", "youtube.com"]);
  const aVideoId = a.searchParams.get("v");
  return (
    a.protocol === "https:" &&
    b.protocol === "https:" &&
    youtubeHosts.has(a.hostname) &&
    youtubeHosts.has(b.hostname) &&
    a.pathname === "/watch" &&
    b.pathname === "/watch" &&
    aVideoId !== null &&
    aVideoId.length > 0 &&
    aVideoId === b.searchParams.get("v")
  );
}

function getOrigin(value: string): string | undefined {
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

function dispatch<K extends MessageType>(
  handlers: HandlerMap,
  type: K,
  request: RequestFor<K>,
  sender: MessageSender,
): Promise<ResponseFor<K>> {
  return handlers[type](request, sender);
}

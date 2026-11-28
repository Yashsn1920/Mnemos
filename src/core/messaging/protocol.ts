import { z } from "zod";

export const messageDefinitions = {
  "page/seen": {
    request: z
      .object({
        type: z.literal("page/seen"),
        title: z.string().max(500),
        url: z.string().url().max(4_096),
      })
      .strict(),
    response: z
      .object({ accepted: z.boolean(), docId: z.string().optional() })
      .strict(),
    sender: "content",
  },
  "debug/list-docs": {
    request: z.object({ type: z.literal("debug/list-docs") }).strict(),
    response: z
      .object({
        docs: z.array(
          z
            .object({
              id: z.string(),
              title: z.string(),
              url: z.string(),
              status: z.string(),
            })
            .strict(),
        ),
      })
      .strict(),
    sender: "extension",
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
  tab?: { url?: string };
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
      if (type !== "page/seen") {
        return {
          ok: false,
          error: { code: "forbidden", message: "Content page required." },
        };
      }
      const pageUrl = sender.tab?.url ?? sender.url;
      const pageRequest = parsed.data as RequestFor<"page/seen">;
      if (
        !pageUrl ||
        !samePage(sender.url ?? pageUrl, pageUrl) ||
        !samePage(pageRequest.url, pageUrl)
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

function samePage(left: string, right: string): boolean {
  try {
    const a = new URL(left);
    const b = new URL(right);
    a.hash = "";
    b.hash = "";
    return (
      (a.protocol === "http:" || a.protocol === "https:") && a.href === b.href
    );
  } catch {
    return false;
  }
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

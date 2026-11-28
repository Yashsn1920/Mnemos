import { browser } from "wxt/browser";
import type {
  AnyRequest,
  MessageSender,
  WireResponse,
} from "../messaging/protocol";

export const sendRuntimeMessage = (request: AnyRequest): Promise<unknown> =>
  browser.runtime.sendMessage(request);

export const extensionId = (): string => browser.runtime.id;

export const extensionOrigin = (): string =>
  new URL(browser.runtime.getURL("/")).origin;

export function addRuntimeMessageListener(
  listener: (message: unknown, sender: MessageSender) => Promise<WireResponse>,
): void {
  browser.runtime.onMessage.addListener((message, sender) =>
    listener(message, sender),
  );
}

export function addStartupListener(listener: () => void): void {
  browser.runtime.onStartup.addListener(listener);
}

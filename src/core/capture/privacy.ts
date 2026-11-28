export const DEFAULT_BLOCKED_HOSTS = [
  "mail.google.com",
  "outlook.live.com",
  "accounts.google.com",
  "login.microsoftonline.com",
  "paypal.com",
  "checkout.stripe.com",
];
const PRIVATE_PATH = /\/(login|signin|sign-in|checkout|payment)(\/|$)/i;

export function privacyRejection(
  urlValue: string,
  hasPasswordInput: boolean,
  incognito: boolean,
  blockedHosts: readonly string[] = DEFAULT_BLOCKED_HOSTS,
): string | undefined {
  let url: URL;
  try {
    url = new URL(urlValue);
  } catch {
    return "invalid-url";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return "unsupported-scheme";
  if (incognito) return "private-window";
  if (hasPasswordInput) return "password-input";
  if (PRIVATE_PATH.test(url.pathname)) return "sensitive-path";
  if (
    [...DEFAULT_BLOCKED_HOSTS, ...blockedHosts].some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    )
  )
    return "blocklisted";
}

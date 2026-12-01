export type BrowserFamily = "chromium" | "firefox" | "unknown";
export function detectBrowser(
  ua: string,
  brands: string[] = [],
): { family: BrowserFamily; mobile: boolean; safari: boolean } {
  const firefox = /Firefox\//.test(ua);
  const chromium =
    brands.some((brand) => /Chromium/i.test(brand)) ||
    /Chrome\/|Edg\//.test(ua);
  return {
    family: firefox ? "firefox" : chromium ? "chromium" : "unknown",
    mobile: /Android|iPhone|iPad|Mobile/i.test(ua),
    safari: /Safari\//.test(ua) && !/Chrome\//.test(ua),
  };
}

const TRACKING = /^(utm_.+|fbclid|gclid|dclid|mc_cid|mc_eid)$/i;

export function canonicalizeUrl(raw: string, canonicalHref?: string): string {
  const url = new URL(raw);
  if (url.protocol !== "http:" && url.protocol !== "https:")
    throw new TypeError("Unsupported URL scheme");
  if (canonicalHref) {
    try {
      const candidate = new URL(canonicalHref, url);
      if (
        candidate.origin === url.origin &&
        (candidate.protocol === "http:" || candidate.protocol === "https:")
      )
        url.href = candidate.href;
    } catch {
      /* ignore malformed canonical */
    }
  }
  url.hostname = url.hostname.toLowerCase();
  url.hash = "";
  for (const key of [...url.searchParams.keys()])
    if (TRACKING.test(key)) url.searchParams.delete(key);
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
  url.searchParams.sort();
  return url.href;
}

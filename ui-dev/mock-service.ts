import type { AnyRequest } from "../src/core/messaging/protocol";

type Fixture = {
  title: string;
  url: string;
  deepLink: string;
  domain: string;
  passage: string;
  score: number;
};
const fixtures: Fixture[] = Array.from({ length: 200 }, (_, index) => {
  const type = index % 3;
  const url =
    type === 2
      ? `https://www.youtube.com/watch?v=mnemos${index}`
      : type === 1
        ? `https://papers.example.org/paper-${index}.pdf`
        : `https://reading.example.org/article-${index}`;
  const unbroken =
    index === 7 ? `A deliberately long unbroken value ${"x".repeat(300)}` : "";
  return {
    title: `${["Notes on useful research", "A practical guide to reading", "Ideas from the long article"][type]} ${index + 1}${unbroken}`,
    url,
    deepLink: url,
    domain: new URL(url).hostname,
    passage:
      index === 8
        ? "A passage with no matching query, included to inspect the neutral state."
        : `A sample passage from fixture ${index + 1}. This is local demo content for the Mnemos interface.`,
    score: 1 - index / 250,
  };
});

export class MockServiceClient {
  latencyMs = 0;
  errorCode: string | undefined;
  paused = false;
  async send(request: AnyRequest): Promise<unknown> {
    if (this.latencyMs)
      await new Promise((resolve) => setTimeout(resolve, this.latencyMs));
    if (this.errorCode)
      throw new Error(`${this.errorCode}: injected mock failure`);
    switch (request.type) {
      case "search/hybrid":
        return { results: fixtures.slice(0, 20) };
      case "search/lexical":
        return {
          results: fixtures
            .slice(0, 20)
            .map(({ deepLink: _deepLink, ...row }) => row),
        };
      case "settings/get":
        return {
          settings: {
            id: "main",
            version: 1,
            paused: this.paused,
            capture: {
              minDwellSeconds: 25,
              minScrollPercent: 15,
              minWords: 250,
              maxWords: 20000,
            },
          },
        };
      case "settings/set":
        this.paused = request.paused ?? this.paused;
        return {
          settings: {
            id: "main",
            version: 1,
            paused: this.paused,
            capture: {
              minDwellSeconds: 25,
              minScrollPercent: 15,
              minWords: 250,
              maxWords: 20000,
            },
          },
        };
      case "control/stats":
        return {
          docs: 200,
          chunks: 1000,
          embeddedChunks: 920,
          unsupportedLocal: 0,
          byType: { web: 68, pdf: 66, youtube: 66 },
          paused: this.paused,
        };
      case "control/get-blocklist":
        return { entries: [] };
      case "control/set-blocklist":
        return { saved: request.entries.length };
      case "control/pause-site":
        return { paused: request.paused };
      case "control/delete-doc":
        return { deleted: true };
      case "control/delete-domain":
        return { deleted: 1 };
      case "control/delete-all":
        return { deleted: true };
      case "control/export":
        return {
          json: JSON.stringify({
            exportedAt: Date.now(),
            docs: [],
            chunks: [],
          }),
        };
      case "result/open":
        return { opened: true };
      case "index/open-tabs":
        return { accepted: 7, skipped: 2 };
      default:
        return { accepted: true };
    }
  }
}
export const mockService = new MockServiceClient();
export { fixtures };

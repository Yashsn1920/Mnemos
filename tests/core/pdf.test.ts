import { describe, expect, it, vi } from "vitest";
import { fetchPdfBytes } from "../../src/sources/pdf/fetch";
import { isPdfResponse } from "../../src/sources/pdf/detect";
import {
  averagePdfCharacters,
  chunkPdfPages,
  removeRepeatedLines,
} from "../../src/sources/pdf/text";

describe("online PDF support", () => {
  it("detects PDFs from content type or URL and rejects other schemes", () => {
    expect(
      isPdfResponse(
        "https://example.com/file",
        "application/pdf; charset=binary",
      ),
    ).toBe(true);
    expect(isPdfResponse("https://example.com/file.pdf")).toBe(true);
    expect(isPdfResponse("file:///tmp/file.pdf")).toBe(false);
  });

  it("fetches only HTTPS PDF responses with credentials and validates the signature", async () => {
    const fetcher = vi.fn(
      async () =>
        new Response("%PDF-1.7 sample", {
          status: 200,
          headers: { "content-type": "application/pdf" },
        }),
    );
    const bytes = await fetchPdfBytes("https://example.com/file.pdf", fetcher);
    expect(new TextDecoder().decode(bytes)).toBe("%PDF-1.7 sample");
    expect(fetcher).toHaveBeenCalledWith(
      "https://example.com/file.pdf",
      expect.objectContaining({ credentials: "include", redirect: "follow" }),
    );
    await expect(
      fetchPdfBytes("http://example.com/file.pdf", fetcher),
    ).rejects.toThrow("HTTPS");
    const htmlFetcher = vi.fn(
      async () =>
        new Response("not a pdf", { headers: { "content-type": "text/html" } }),
    );
    await expect(
      fetchPdfBytes("https://example.com/file.pdf", htmlFetcher),
    ).rejects.toThrow("non-pdf");
  });

  it("drops repeated running headers, dehyphenates, and keeps page locators", () => {
    const pages = removeRepeatedLines([
      { page: 1, text: "Paper Header\nThe long-\nterm study\nPage 1" },
      { page: 2, text: "Paper Header\ncontinues the useful body\nPage 2" },
      { page: 3, text: "Paper Header\nmore useful body text\nPage 3" },
    ]);
    expect(pages[0]?.text).not.toContain("Paper Header");
    expect(pages[0]?.text).toContain("longterm");
    const chunks = chunkPdfPages("Paper", pages);
    expect(chunks[0]?.locator).toEqual({ kind: "pdf-page", page: 1 });
    expect(averagePdfCharacters([{ page: 1, text: "tiny" }])).toBeLessThan(20);
  });
});

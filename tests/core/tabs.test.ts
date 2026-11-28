import { describe, expect, it } from "vitest";
import { openHttpUrl } from "../../src/core/browser/tabs";

describe("result URL validation", () => {
  it("rejects script and extension URLs before opening a tab", async () => {
    await expect(openHttpUrl("javascript:alert(1)")).rejects.toThrow(
      "Only HTTP and HTTPS",
    );
    await expect(
      openHttpUrl("moz-extension://attacker/page.html"),
    ).rejects.toThrow("Only HTTP and HTTPS");
  });
});

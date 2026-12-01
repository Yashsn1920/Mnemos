import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("out");

async function visit(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  for (const entry of entries) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      await visit(file);
      continue;
    }
    if (entry.name.endsWith(".html")) {
      let html = await readFile(file, "utf8");
      html = html.replace(
        /<script\b([^>]*)>[\s\S]*?<\/script>/gi,
        (tag, attrs) => {
          if (/type=["']application\/ld\+json["']/i.test(attrs)) return tag;
          return "";
        },
      );
      html = html.replace(
        /<link\b(?=[^>]*\bas=["']script["'])[^>]*\/?\s*>/gi,
        "",
      );
      html = html.replace(
        "</body>",
        '<script src="/site.js" defer></script></body>',
      );
      await writeFile(file, html);
    }
    const generatedData =
      entry.name.startsWith("__next.") ||
      (entry.name === "index.txt" &&
        entries.some((candidate) => candidate.name === "index.html"));
    if (entry.name.endsWith(".txt") && generatedData) await rm(file);
    if (
      file.includes(`${path.sep}_next${path.sep}`) &&
      entry.name.endsWith(".js")
    )
      await rm(file);
  }
}

await visit(output);

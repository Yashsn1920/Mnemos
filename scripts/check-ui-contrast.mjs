import { readFileSync } from "node:fs";
const css = readFileSync(
  new URL("../src/ui/tokens.css", import.meta.url),
  "utf8",
);
function themeTokens(selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const block = css.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`Missing token block for ${selector}`);
  return Object.fromEntries(
    [...block[1].matchAll(/(--[\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(
      ([, key, value]) => [key, value],
    ),
  );
}
function luminance(hex) {
  const rgb = hex
    .match(/[a-f\d]{2}/gi)
    .map((part) => parseInt(part, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const themes = [
  {
    name: "Light",
    tokens: themeTokens(":root"),
    pairs: [
      ["ink/paper", "--ink", "--paper"],
      ["muted/paper", "--muted", "--paper"],
      ["ink/cyan", "--ink", "--cyan"],
      ["ink/yellow", "--ink", "--yellow"],
      ["ink/green", "--ink", "--green"],
      ["ink/magenta", "--ink", "--magenta"],
    ],
  },
  {
    name: "Night",
    tokens: {
      ...themeTokens(":root"),
      ...themeTokens(':root[data-theme="night"]'),
    },
    pairs: [
      ["text/surface", "--text", "--surface"],
      ["muted/surface", "--muted", "--surface"],
      ["text/canvas", "--text", "--canvas"],
      ["muted/canvas", "--muted", "--canvas"],
    ],
  },
];
const bandPairs = [
  ["cyan/band", "--cyan", "--band"],
  ["yellow/band", "--yellow", "--band"],
  ["green/band", "--green", "--band"],
  ["magenta/band", "--magenta", "--band"],
];
let failed = false;
for (const theme of themes) {
  for (const [label, foreground, background] of theme.pairs) {
    const value = ratio(theme.tokens[foreground], theme.tokens[background]);
    console.log(`${theme.name} ${label}: ${value.toFixed(2)}:1`);
    if (value < 4.5) failed = true;
  }
}
for (const [label, foreground, background] of bandPairs) {
  const value = ratio(
    themes[0].tokens[foreground],
    themes[0].tokens[background],
  );
  console.log(`${label}: ${value.toFixed(2)}:1`);
  if (value < 4.5) failed = true;
}
if (failed) process.exitCode = 1;

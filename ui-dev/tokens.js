const names = [
  "--ink",
  "--band",
  "--paper",
  "--canvas",
  "--cyan",
  "--yellow",
  "--green",
  "--magenta",
  "--muted",
];
const root = document.querySelector("#swatches");
for (const name of names) {
  const item = document.createElement("div");
  item.className = "swatch";
  const block = document.createElement("span");
  block.style.background = `var(${name})`;
  block.setAttribute("aria-hidden", "true");
  const label = document.createElement("code");
  label.textContent = `${name} · ${getComputedStyle(document.documentElement).getPropertyValue(name).trim()}`;
  item.append(block, label);
  root.append(item);
}
document.querySelector("#theme").addEventListener("click", () => {
  document.documentElement.dataset.theme =
    document.documentElement.dataset.theme === "night" ? "light" : "night";
});

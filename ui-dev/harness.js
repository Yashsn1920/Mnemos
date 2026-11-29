const types = ["WEB", "PDF", "VIDEO"];
const results = document.querySelector("#results");
const status = document.querySelector("#status");
const banner = document.querySelector("#banner");
function render() {
  results.replaceChildren();
  banner.replaceChildren();
  const mode = document.querySelector("#state").value;
  if (mode === "Empty index" || mode === "No results") {
    const e = document.createElement("div");
    e.className = "empty";
    const h = document.createElement("h2");
    h.textContent =
      mode === "Empty index" ? "Nothing saved yet" : "Nothing matches yet";
    const p = document.createElement("p");
    p.textContent =
      mode === "Empty index"
        ? "Read as usual, or start with the tabs you have open."
        : "Try fewer words or the main idea.";
    e.append(h, p);
    results.append(e);
    status.textContent = "0 results";
    return;
  }
  if (mode === "Error") {
    const e = document.createElement("div");
    e.className = "notice";
    e.textContent = "Search didn't finish · handler-error";
    results.append(e);
    status.textContent = "Searching failed";
    return;
  }
  if (mode === "Paused") {
    const n = document.createElement("div");
    n.className = "notice notice--paused";
    n.textContent = "Capture is paused. Nothing you read is being saved.";
    banner.append(n);
  }
  status.textContent = "20 results";
  for (let i = 0; i < 20; i++) {
    const li = document.createElement("li"),
      c = document.createElement("article");
    c.className = "card result";
    const l = document.createElement("span");
    l.className = "locator";
    l.textContent =
      i % 3 === 1 ? `PAGE ${i + 1}` : i % 3 === 2 ? "12:31" : "PASSAGE";
    const b = document.createElement("span");
    b.className = `badge badge--${types[i % 3].toLowerCase()}`;
    b.textContent = types[i % 3];
    const h = document.createElement("h2");
    h.textContent = `Sample saved item ${i + 1}`;
    const p = document.createElement("p");
    p.textContent =
      "A memorable passage from the sample fixture. This harness uses only fictional data.";
    const m = document.createElement("div");
    m.className = "result-meta";
    m.textContent = "reading.example.org · Today";
    c.append(l, b, h, p, m);
    li.append(c);
    results.append(li);
  }
}
document.querySelector("#state").addEventListener("change", render);
document.querySelector("#theme").addEventListener("click", () => {
  document.documentElement.dataset.theme =
    document.documentElement.dataset.theme === "night" ? "light" : "night";
});
document.querySelector("form").addEventListener("submit", (e) => {
  e.preventDefault();
  status.textContent = "Searching";
});
render();

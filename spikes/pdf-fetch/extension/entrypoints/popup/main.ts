import fixtures from "../../../fixtures.json";
import type { PdfResult } from "../../src/pdf";
import "./style.css";

const fixturePicker = document.querySelector<HTMLSelectElement>("#fixture")!;
const urlInput = document.querySelector<HTMLInputElement>("#url")!;
const runButton = document.querySelector<HTMLButtonElement>("#run")!;
const result = document.querySelector<HTMLPreElement>("#result")!;

for (const fixture of fixtures) {
  const option = document.createElement("option");
  option.value = fixture.url;
  option.textContent = `${fixture.id} — ${fixture.name}`;
  fixturePicker.append(option);
}

fixturePicker.addEventListener("change", () => {
  urlInput.value = fixturePicker.value;
});
if (fixturePicker.options.length > 0) {
  urlInput.value = fixturePicker.value;
}

runButton.addEventListener("click", async () => {
  runButton.disabled = true;
  result.textContent = "Fetching and parsing…";
  try {
    const response = await browser.runtime.sendMessage({
      type: "fetch-and-parse-pdf",
      url: urlInput.value,
    }) as PdfResult;
    result.textContent = JSON.stringify(response, null, 2);
  } catch (error) {
    result.textContent = JSON.stringify({
      status: "extension-error",
      error: error instanceof Error ? error.message : String(error),
    }, null, 2);
  } finally {
    runButton.disabled = false;
  }
});

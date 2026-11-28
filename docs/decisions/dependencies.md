# Dependency decisions

Stage 0 spike dependencies only. Production extension dependencies are not selected here.
All npm dependencies are exact-version pinned in their spike package manifests and lockfiles.

| Dependency | Pin | Published | Justification |
|---|---:|---|---|
| WXT | 0.21.5 | 2026-10-26 | Builds the Firefox-first extension and MV2/MV3 variants from one config. The published version predates this use by more than 14 days. |
| @huggingface/transformers | 3.8.1 | 2025-12-02 | Runs the quantized embedding model and ONNX Runtime locally in a worker. Remote model loading is disabled and the ONNX WASM/MJS assets are bundled. |
| web-ext | 10.8.0 | 2026-10-15 | Installs a temporary unsigned add-on in an isolated Firefox-family development profile. It is used only for the spike, not runtime. |
| pdfjs-dist | 5.4.394 | 2025-11-02 | Parses online PDFs page by page without sending document contents to a service. Its worker is bundled in the WXT spike. |

Model source: `Xenova/bge-small-en-v1.5`, immutable revision `ea104dacec62c0de699686887e3f920caeb4f3e3`.
Only the selected quantized ONNX model and tokenizer/config files are fetched by the explicit spike script; model assets are ignored by git.

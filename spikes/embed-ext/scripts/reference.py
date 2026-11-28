#!/usr/bin/env python3
import json
import time
from pathlib import Path

import torch
import torch.nn.functional as functional
from transformers import AutoModel, AutoTokenizer

ROOT = Path(__file__).resolve().parents[1]
MODEL = "BAAI/bge-small-en-v1.5"
texts = json.loads((ROOT / "inputs.json").read_text())

torch.set_num_threads(1)
tokenizer = AutoTokenizer.from_pretrained(MODEL)
model = AutoModel.from_pretrained(MODEL).eval().to("cpu")
encoded = tokenizer(texts, padding=True, truncation=True, max_length=256, return_tensors="pt")

started = time.perf_counter()
with torch.inference_mode():
    hidden = model(**encoded).last_hidden_state
    vectors = functional.normalize(hidden[:, 0], p=2, dim=1)
elapsed = time.perf_counter() - started

reference = json.dumps({
    "model": MODEL,
    "pooling": "cls",
    "normalize": True,
    "max_length": 256,
    "texts": texts,
    "vectors": vectors.tolist(),
    "elapsed_seconds": elapsed,
}, separators=(",", ":"))
(ROOT / "reference-vectors.json").write_text(reference)
(ROOT / "public" / "reference-vectors.json").write_text(reference)
print(json.dumps({
    "model": MODEL,
    "count": len(texts),
    "dimensions": int(vectors.shape[1]),
    "elapsed_seconds": elapsed,
}))

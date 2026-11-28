#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

import trafilatura

ROOT = Path(__file__).resolve().parent
CORPUS = ROOT / "corpus"
CORPUS.mkdir(parents=True, exist_ok=True)

urls = [line.strip() for line in (ROOT / "urls.txt").read_text().splitlines() if line.strip() and not line.startswith("#")]
if len(urls) < 30:
    raise SystemExit("Stage 0 requires at least 30 URLs; current urls.txt has fewer than 30")

for index, url in enumerate(urls, 1):
    downloaded = trafilatura.fetch_url(url)
    if not downloaded:
        print(json.dumps({"url": url, "status": "fetch-failed"}))
        continue
    metadata = trafilatura.extract(downloaded, include_comments=False, include_tables=True, output_format="json", with_metadata=True)
    if not metadata:
        print(json.dumps({"url": url, "status": "no-text"}))
        continue
    data = json.loads(metadata)
    title = data.get("title") or ""
    text = data.get("text") or ""
    path = CORPUS / f"{index:03d}.json"
    path.write_text(json.dumps({"url": url, "title": title, "text": text}, ensure_ascii=False))
    print(json.dumps({"url": url, "status": "ok", "words": len(re.findall(r"\\w+", text))}))

#!/usr/bin/env python3
"""Fetch missing pages from urls.txt; existing valid corpus pages are reused."""

import argparse
import json
import re
import sys
from pathlib import Path

import trafilatura

ROOT = Path(__file__).resolve().parent
CORPUS = ROOT / "corpus"
MINIMUM_URLS = 30


def load_urls():
    urls = [
        line.strip()
        for line in (ROOT / "urls.txt").read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]
    if len(urls) < MINIMUM_URLS:
        raise ValueError(f"Stage 0 requires at least {MINIMUM_URLS} URLs; found {len(urls)}")
    if len(set(urls)) != len(urls):
        raise ValueError("urls.txt contains duplicate URLs")
    return urls


def word_count(text):
    return len(re.findall(r"\w+", text))


def cached_page(path, url):
    if not path.exists():
        return False
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Cannot reuse {path.name}: invalid JSON ({exc}); pass --refresh to replace it")
    if (
        data.get("url") != url
        or not isinstance(data.get("title"), str)
        or not isinstance(data.get("text"), str)
        or not data["text"].strip()
    ):
        raise ValueError(f"Cannot reuse {path.name}: URL or text does not match; pass --refresh to replace it")
    return True


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true", help="re-download and replace all corpus pages")
    parser.add_argument(
        "--allow-partial",
        action="store_true",
        help="return success if any URLs fail; failures are still listed in the summary",
    )
    args = parser.parse_args(argv)
    CORPUS.mkdir(parents=True, exist_ok=True)

    try:
        urls = load_urls()
    except (OSError, ValueError) as exc:
        print(f"retrieval fetch failed: {exc}", file=sys.stderr)
        return 1

    counts = {"ok": 0, "cached": 0, "failed": 0}
    for index, url in enumerate(urls, 1):
        path = CORPUS / f"{index:03d}.json"
        try:
            if not args.refresh and cached_page(path, url):
                counts["cached"] += 1
                print(json.dumps({"url": url, "status": "cached"}))
                continue
            downloaded = trafilatura.fetch_url(url)
            if not downloaded:
                counts["failed"] += 1
                print(json.dumps({"url": url, "status": "fetch-failed"}))
                continue
            metadata = trafilatura.extract(
                downloaded,
                include_comments=False,
                include_tables=True,
                output_format="json",
                with_metadata=True,
            )
            if not metadata:
                counts["failed"] += 1
                print(json.dumps({"url": url, "status": "no-text"}))
                continue
            data = json.loads(metadata)
            text = data.get("text") or ""
            if not text.strip():
                counts["failed"] += 1
                print(json.dumps({"url": url, "status": "no-text"}))
                continue
            page = {"url": url, "title": data.get("title") or "", "text": text}
            path.write_text(json.dumps(page, ensure_ascii=False), encoding="utf-8")
            counts["ok"] += 1
            print(
                json.dumps(
                    {
                        "url": url,
                        "status": "ok",
                        "words": word_count(text),
                    },
                    ensure_ascii=False,
                )
            )
        except Exception as exc:
            counts["failed"] += 1
            print(json.dumps({"url": url, "status": "error", "error": str(exc)}, ensure_ascii=False))

    summary = {"type": "summary", "urls": len(urls), **counts}
    print(json.dumps(summary))
    if counts["failed"] and not args.allow_partial:
        print(
            "retrieval fetch incomplete; fix failures or pass --allow-partial to use available pages",
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

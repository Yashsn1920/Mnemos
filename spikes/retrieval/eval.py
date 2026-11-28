#!/usr/bin/env python3
"""Provisional page-retrieval evaluation for the Stage 0 seed set."""

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import numpy as np
from huggingface_hub import snapshot_download
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

ROOT = Path(__file__).resolve().parent
MODEL_ID = "BAAI/bge-small-en-v1.5"
MODEL_REVISION = "5c38ec7c405ec4b44b94cc5a9bb96e735b38267a"
QUERY_PREFIX = "Represent this sentence for searching relevant passages: "
TOP_PAGES = 50
EXPECTED_QUERY_COUNT = 15
EXPECTED_SEED_COUNT = 30
MODEL_FILES = (
    "config.json",
    "config_sentence_transformers.json",
    "modules.json",
    "sentence_bert_config.json",
    "1_Pooling/config.json",
    "model.safetensors",
    "tokenizer.json",
    "tokenizer_config.json",
    "special_tokens_map.json",
    "vocab.txt",
)


def tokenize(text):
    return re.findall(r"\w+", text.lower())


def normalized_url(url):
    """Normalize only URL syntax, not the expected-source matching rule."""
    parts = urlsplit(url.strip())
    path = parts.path.rstrip("/") or "/"
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, parts.query, ""))


def load_seed_urls(path):
    urls = [
        line.strip()
        for line in path.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]
    if len(urls) < EXPECTED_SEED_COUNT:
        raise ValueError(f"Expected at least {EXPECTED_SEED_COUNT} seed URLs; found {len(urls)}")
    normalized = [normalized_url(url) for url in urls]
    if len(set(normalized)) != len(normalized):
        raise ValueError("urls.txt contains duplicate URLs")
    for url in urls:
        if urlsplit(url).scheme.lower() not in ("http", "https") or not urlsplit(url).netloc:
            raise ValueError(f"Invalid HTTP(S) seed URL: {url!r}")
    return urls


def load_corpus(directory, seed_urls):
    seed_by_normalized_url = {normalized_url(url): url for url in seed_urls}
    files = sorted(directory.glob("*.json"))
    if not files:
        raise ValueError(f"No corpus JSON files found in {directory}")

    corpus = []
    seen_urls = set()
    for path in files:
        try:
            document = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise ValueError(f"Invalid corpus file {path.name}: {exc}") from exc
        url = document.get("url")
        title = document.get("title")
        text = document.get("text")
        if not isinstance(url, str) or not isinstance(title, str) or not isinstance(text, str) or not text.strip():
            raise ValueError(f"{path.name} must contain a URL, title, and non-empty text")
        normalized = normalized_url(url)
        if normalized not in seed_by_normalized_url:
            raise ValueError(f"{path.name} URL is not in urls.txt: {url}")
        if normalized in seen_urls:
            raise ValueError(f"Duplicate corpus URL: {url}")
        seen_urls.add(normalized)
        corpus.append({**document, "url": url, "seed_url": seed_by_normalized_url[normalized]})
    return corpus


def validate_queries(queries, seed_urls, corpus):
    if not isinstance(queries, list) or len(queries) != EXPECTED_QUERY_COUNT:
        raise ValueError(f"Expected exactly {EXPECTED_QUERY_COUNT} query mappings")
    seed_by_fragment = {}
    corpus_by_url = {normalized_url(doc["url"]): i for i, doc in enumerate(corpus)}
    checked = []
    seen_ids = set()
    for query in queries:
        query_id = query.get("id")
        text = query.get("query")
        if not isinstance(query_id, str) or not query_id.strip() or query_id in seen_ids:
            raise ValueError(f"Query IDs must be non-empty and unique: {query_id!r}")
        seen_ids.add(query_id)
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"{query_id}: query text must be non-empty")
        if query.get("provisional") is not True:
            raise ValueError(f"{query_id}: supplied queries must remain marked provisional")

        fragments = [query.get("url_contains")]
        additional = query.get("also_expected", [])
        if not isinstance(additional, list):
            raise ValueError(f"{query_id}: also_expected must be a list")
        fragments.extend(additional)
        if any(not isinstance(fragment, str) or not fragment.strip() for fragment in fragments):
            raise ValueError(f"{query_id}: expected source mappings must be non-empty strings")
        if len({fragment.casefold() for fragment in fragments}) != len(fragments):
            raise ValueError(f"{query_id}: duplicate expected source mapping")

        expected_urls = []
        available_doc_indexes = []
        missing_corpus_urls = []
        for fragment in fragments:
            matches = [url for url in seed_urls if fragment.casefold() in url.casefold()]
            if len(matches) != 1:
                raise ValueError(
                    f"{query_id}: expected source {fragment!r} must match exactly one seed URL; "
                    f"matched {len(matches)}"
                )
            expected_url = matches[0]
            expected_urls.append(expected_url)
            doc_index = corpus_by_url.get(normalized_url(expected_url))
            if doc_index is None:
                missing_corpus_urls.append(expected_url)
            else:
                available_doc_indexes.append(doc_index)
        checked.append(
            {
                **query,
                "expected_urls": expected_urls,
                "relevant_doc_indexes": sorted(set(available_doc_indexes)),
                "missing_corpus_urls": missing_corpus_urls,
                "scorable": bool(available_doc_indexes),
            }
        )
    return checked


def chunks(text, title, size, overlap):
    if size < 1:
        raise ValueError("--chunk-size must be at least 1")
    if overlap < 0 or overlap >= size:
        raise ValueError("--overlap must be at least 0 and smaller than --chunk-size")
    words = re.findall(r"\w+", text)
    step = size - overlap
    result = []
    for start in range(0, len(words), step):
        body = " ".join(words[start : start + size])
        if body:
            result.append(f"{title} {body}".strip())
        if start + size >= len(words):
            break
    return result


def page_ranking(chunk_scores, flat_chunks, page_count):
    """Rank pages by their best chunk score so every page has a deterministic rank."""
    best_scores = [float("-inf")] * page_count
    for score, (page_index, _) in zip(chunk_scores, flat_chunks):
        best_scores[page_index] = max(best_scores[page_index], float(score))
    return sorted(range(page_count), key=lambda page_index: (-best_scores[page_index], page_index))


def reciprocal_rank_fusion(rankings, k=60):
    if k < 0:
        raise ValueError("--rrf-k must be non-negative")
    scores = {}
    for ranking in rankings:
        for rank, page_index in enumerate(ranking, 1):
            scores[page_index] = scores.get(page_index, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=lambda page_index: (-scores[page_index], page_index))


def reciprocal_rank(ranking, relevant_doc_indexes):
    """Return reciprocal rank over the complete ranked candidate list."""
    rank = next(
        (position for position, page_index in enumerate(ranking, 1) if page_index in relevant_doc_indexes),
        None,
    )
    return rank, 0.0 if rank is None else 1.0 / rank


def load_model(allow_download=False):
    """Load only the pinned Sentence-Transformers model files, never a fallback encoder."""
    try:
        snapshot = Path(
            snapshot_download(
                repo_id=MODEL_ID,
                revision=MODEL_REVISION,
                allow_patterns=MODEL_FILES,
                local_files_only=not allow_download,
            )
        )
    except Exception as exc:
        if not allow_download:
            raise RuntimeError(
                f"Pinned model revision is not fully cached; pass --allow-model-download "
                f"to fetch its required files ({exc})"
            ) from exc
        raise RuntimeError(f"Could not fetch pinned model revision: {exc}") from exc
    required = ("modules.json", "1_Pooling/config.json", "model.safetensors")
    missing = [name for name in required if not (snapshot / name).is_file()]
    if missing:
        raise RuntimeError(
            f"Pinned model snapshot is incomplete (missing {', '.join(missing)}); "
            "pass --allow-model-download to fetch the required pinned files"
        )
    return SentenceTransformer(str(snapshot), device="cpu", local_files_only=True)


def evaluate(corpus, queries, model, chunk_size=180, overlap=40, rrf_k=60):
    document_chunks = [chunks(doc["text"], doc["title"], chunk_size, overlap) for doc in corpus]
    flat_chunks = [(doc_index, chunk) for doc_index, pieces in enumerate(document_chunks) for chunk in pieces]
    if not flat_chunks:
        raise ValueError("Corpus contains no searchable chunks")

    tokenized_chunks = [tokenize(chunk) for _, chunk in flat_chunks]
    bm25 = BM25Okapi(tokenized_chunks)
    dense_vectors = model.encode(
        [chunk for _, chunk in flat_chunks],
        normalize_embeddings=True,
        show_progress_bar=False,
        convert_to_numpy=True,
    )

    rows = []
    totals = {
        system: {"hit_at_5": 0, "reciprocal_rank_sum": 0.0}
        for system in ("hybrid", "dense", "bm25")
    }
    for query in queries:
        dense_query = model.encode(
            QUERY_PREFIX + query["query"],
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True,
        )
        dense_scores = dense_vectors @ np.asarray(dense_query).reshape(-1)
        bm25_scores = bm25.get_scores(tokenize(query["query"]))

        dense_pages = page_ranking(dense_scores, flat_chunks, len(corpus))
        bm25_pages = page_ranking(bm25_scores, flat_chunks, len(corpus))
        hybrid_pages = reciprocal_rank_fusion(
            (dense_pages[:TOP_PAGES], bm25_pages[:TOP_PAGES]),
            rrf_k,
        )

        systems = {}
        relevant = set(query["relevant_doc_indexes"])
        for name, ranking in (("hybrid", hybrid_pages), ("dense", dense_pages), ("bm25", bm25_pages)):
            if relevant:
                rank, rr = reciprocal_rank(ranking, relevant)
                hit_at_5 = rank is not None and rank <= 5
                totals[name]["hit_at_5"] += int(hit_at_5)
                totals[name]["reciprocal_rank_sum"] += rr
            else:
                rank, rr, hit_at_5 = None, None, None
            systems[name] = {
                "hit_at_5": hit_at_5,
                "relevant_rank": rank,
                "reciprocal_rank": rr,
                "candidate_count": len(ranking),
                "top_5": [corpus[index]["url"] for index in ranking[:5]],
            }
        rows.append(
            {
                "id": query["id"],
                "query": query["query"],
                "provisional": True,
                "scorable": query["scorable"],
                "coverage_note": query.get("coverage_note"),
                "expected_urls": query["expected_urls"],
                "expected_urls_in_corpus": [
                    corpus[index]["url"] for index in query["relevant_doc_indexes"]
                ],
                "expected_urls_missing_from_corpus": query["missing_corpus_urls"],
                "systems": systems,
            }
        )

    count = sum(query["scorable"] for query in queries)
    summary = {
        name: {
            "hit_at_5": totals[name]["hit_at_5"],
            "mrr": totals[name]["reciprocal_rank_sum"] / count if count else None,
            "queries_scored": count,
            "queries_total": len(queries),
            "queries_unscored": len(queries) - count,
        }
        for name in totals
    }
    return rows, summary


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chunk-size", type=int, default=180)
    parser.add_argument("--overlap", type=int, default=40)
    parser.add_argument("--rrf-k", type=int, default=60)
    parser.add_argument(
        "--allow-model-download",
        action="store_true",
        help="allow fetching the pinned model revision if it is not already cached",
    )
    args = parser.parse_args(argv)
    if args.chunk_size < 1 or args.overlap < 0 or args.overlap >= args.chunk_size:
        parser.error("--chunk-size must be positive and --overlap must be smaller than it")
    if args.rrf_k < 0:
        parser.error("--rrf-k must be non-negative")

    try:
        seed_urls = load_seed_urls(ROOT / "urls.txt")
        corpus = load_corpus(ROOT / "corpus", seed_urls)
        queries = validate_queries(
            json.loads((ROOT / "queries.json").read_text(encoding="utf-8")),
            seed_urls,
            corpus,
        )
        model = load_model(args.allow_model_download)
        rows, summary = evaluate(corpus, queries, model, args.chunk_size, args.overlap, args.rrf_k)
    except Exception as exc:
        print(f"retrieval evaluation failed: {exc}", file=sys.stderr)
        return 1

    for row in rows:
        print(json.dumps({"type": "query", **row}, ensure_ascii=False))

    corpus_count = len(corpus)
    hybrid_hits = summary["hybrid"]["hit_at_5"]
    all_queries_scorable = summary["hybrid"]["queries_unscored"] == 0
    at_least_as_good = all(
        hybrid_hits >= summary[system]["hit_at_5"] for system in ("dense", "bm25")
    )
    report = {
        "type": "summary",
        "chunk_size": args.chunk_size,
        "overlap": args.overlap,
        "rrf_k": args.rrf_k,
        "model": {"id": MODEL_ID, "revision": MODEL_REVISION, "device": "cpu"},
        "corpus_pages": corpus_count,
        "seed_urls": len(seed_urls),
        "query_count": len(rows),
        "provenance": {
            "query_set_provisional": True,
            "source_coverage_confirmed": False,
            "note": "The supplied seed queries and URLs are provisional; this is not user-authored memory evidence.",
        },
        "systems": summary,
        "technical_gate": {
            "at_least_30_corpus_pages": corpus_count >= EXPECTED_SEED_COUNT,
            "hybrid_at_least_10_of_15": hybrid_hits >= 10,
            "hybrid_at_least_as_good_as_dense_and_bm25": at_least_as_good,
            "all_queries_scorable": all_queries_scorable,
            "pass": corpus_count >= EXPECTED_SEED_COUNT and hybrid_hits >= 10 and at_least_as_good and all_queries_scorable,
            "acceptance_validated": False,
            "reason": "Input provenance and source-content coverage are provisional and unconfirmed.",
        },
    }
    print(json.dumps(report, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

ROOT = Path(__file__).resolve().parent


def chunks(text, title, size, overlap):
    words = re.findall(r"\w+", text)
    step = max(1, size - overlap)
    out = []
    for start in range(0, len(words), step):
        body = " ".join(words[start:start + size])
        if body:
            out.append(title + " " + body)
        if start + size >= len(words):
            break
    return out


def reciprocal_rank_fusion(ranks, k=60):
    scores = {}
    for ranking in ranks:
        for rank, doc_index in enumerate(ranking, 1):
            scores[doc_index] = scores.get(doc_index, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=lambda i: (-scores[i], i))


def mrr(queries, corpus_urls):
    return 0.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--chunk-size", type=int, default=180)
    parser.add_argument("--overlap", type=int, default=40)
    parser.add_argument("--rrf-k", type=int, default=60)
    args = parser.parse_args()

    files = sorted((ROOT / "corpus").glob("*.json"))
    queries = json.loads((ROOT / "queries.json").read_text())
    if len(files) < 30:
        raise SystemExit("Stage 0 retrieval corpus has fewer than 30 pages")
    if len(queries) != 15:
        raise SystemExit("Stage 0 requires 15 queries")

    corpus = [json.loads(path.read_text()) for path in files]
    doc_chunks = [chunks(doc["text"], doc["title"], args.chunk_size, args.overlap) for doc in corpus]
    flat = [(doc_i, chunk) for doc_i, pieces in enumerate(doc_chunks) for chunk in pieces]

    tokenized = [re.findall(r"\w+", chunk.lower()) for _, chunk in flat]
    bm25 = BM25Okapi(tokenized)
    model = SentenceTransformer("BAAI/bge-small-en-v1.5")

    dense_vectors = model.encode([chunk for _, chunk in flat], normalize_embeddings=True)
    hits = {"hybrid": 0, "dense": 0, "bm25": 0}
    reciprocal_ranks = {name: [] for name in hits}

    for query in queries:
        dense_query = model.encode("Represent this sentence for searching relevant passages: " + query["query"], normalize_embeddings=True)
        dense_scores = dense_vectors @ dense_query
        bm25_scores = bm25.get_scores(re.findall(r"\w+", query["query"].lower()))

        dense_chunk_ranking = sorted(range(len(flat)), key=lambda i: -dense_scores[i])[:50]
        bm25_chunk_ranking = sorted(range(len(flat)), key=lambda i: -bm25_scores[i])[:50]

        def page_ranking(chunk_ranking):
            pages = []
            seen = set()
            for chunk_i in chunk_ranking:
                doc_i = flat[chunk_i][0]
                if doc_i not in seen:
                    seen.add(doc_i)
                    pages.append(doc_i)
            return pages

        dense_pages = page_ranking(dense_chunk_ranking)
        bm25_pages = page_ranking(bm25_chunk_ranking)
        hybrid_pages = reciprocal_rank_fusion([dense_chunk_ranking, bm25_chunk_ranking], args.rrf_k)
        hybrid_pages = page_ranking(hybrid_pages)

        expected = query["url_contains"]
        print(json.dumps({"query": query["query"], "hybrid": [corpus[i]["url"] for i in hybrid_pages[:5]], "dense": [corpus[i]["url"] for i in dense_pages[:5]], "bm25": [corpus[i]["url"] for i in bm25_pages[:5]]}))

        for name, ranking in (("hybrid", hybrid_pages), ("dense", dense_pages), ("bm25", bm25_pages)):
            match_rank = next((rank for rank, doc_i in enumerate(ranking[:5], 1) if expected in corpus[doc_i]["url"]), None)
            if match_rank:
                hits[name] += 1
                reciprocal_ranks[name].append(1 / match_rank)
            else:
                reciprocal_ranks[name].append(0)

    summary = {name: {"hit_at_5": hits[name], "mrr": sum(reciprocal_ranks[name]) / len(queries)} for name in hits}
    print(json.dumps({"chunk_size": args.chunk_size, "overlap": args.overlap, "rrf_k": args.rrf_k, "summary": summary}))

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Run local retrieval experiments E1-E5 against a caller-provided query set.

This tool never downloads models or sends corpus/query data over the network.
"""

import argparse
import csv
import json
import re
import time
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi

import eval as retrieval


def page_text(page, words=300):
    headings = " | ".join(page.get("headings", [])[:12])
    body = " ".join(page["text"].split()[:words])
    return f"{page['title']}. {page.get('description', '')}. {headings}. {body}"


def cleaned_query(query):
    patterns = (
        r"\bi (think )?(read|saw|came across|remember|recall)( reading| seeing)?( somewhere)?( that| about)?\b",
        r"\bsome (article|page|post|blog|site|website|video)( about| on| that)?\b",
        r"\bthat (article|page|post|blog|site|website|video) (about|on|where|that)",
        r"\bwhat was (that|it)\b",
        r"\bit was (something )?(like|about)",
        r"\bcan'?t (quite )?remember\b",
        r"\bsomething (about|like)\b",
    )
    result = query.lower()
    for pattern in patterns:
        result = re.sub(pattern, " ", result)
    result = re.sub(r"\s+", " ", result).strip(" ,.?\t")
    return result if len(result.split()) >= 3 else query


def ranks(scores):
    order = np.argsort(-scores, kind="stable")
    result = np.empty(len(order), dtype=np.int64)
    result[order] = np.arange(len(order))
    return result


def rrf(score_arrays, weights, k=60):
    return sum(weight / (k + ranks(scores) + 1) for scores, weight in zip(score_arrays, weights))


def zfuse(score_arrays, weights):
    return sum(
        weight * (scores - scores.mean()) / (scores.std() + 1e-9)
        for scores, weight in zip(score_arrays, weights)
    )


def aggregate(chunk_vectors, owners, query_vector, page_count, agg="max", topk=2, bonus=0.02):
    sims = chunk_vectors @ query_vector
    output = np.full(page_count, -1.0, dtype=np.float32)
    for page_index in range(page_count):
        values = np.sort(sims[owners == page_index])[::-1]
        if not len(values):
            continue
        if agg == "max":
            output[page_index] = values[0]
        elif agg == "topk":
            output[page_index] = values[:topk].mean()
        elif agg == "max_bonus":
            output[page_index] = values[0] + bonus * np.log1p((values[1:] > values[0] - 0.05).sum())
    return output


def bootstrap(rr_base, rr_new, seed=0, samples=10000):
    delta = np.asarray(rr_new) - np.asarray(rr_base)
    rng = np.random.default_rng(seed)
    draws = rng.choice(delta, size=(samples, len(delta))).mean(axis=1)
    return float(delta.mean()), np.percentile(draws, [2.5, 97.5]).tolist()


def score_metrics(score_rows, expected_rows):
    reciprocal_ranks = []
    positions = []
    for scores, expected in zip(score_rows, expected_rows):
        if not expected:
            continue
        order = np.argsort(-scores, kind="stable")
        rank = next((position + 1 for position, index in enumerate(order) if index in expected), None)
        if rank is not None:
            positions.append(rank)
            reciprocal_ranks.append(1 / rank)
    if not positions:
        return {
            "n": 0,
            "hit@1": 0.0,
            "hit@5": 0.0,
            "hit@10": 0.0,
            "mrr": 0.0,
            "median_rank": 0.0,
            "rr": [],
        }
    p = np.asarray(positions)
    return {
        "n": len(p),
        "hit@1": float((p <= 1).mean()),
        "hit@5": float((p <= 5).mean()),
        "hit@10": float((p <= 10).mean()),
        "mrr": float(np.mean(reciprocal_ranks)),
        "median_rank": float(np.median(p)),
        "rr": reciprocal_ranks,
    }


def query_vectors(model, queries, prefix):
    return model.encode(
        [prefix + query for query in queries], normalize_embeddings=True,
        show_progress_bar=False, convert_to_numpy=True,
    )


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--queries", type=Path, default=retrieval.ROOT / "queries.json")
    parser.add_argument("--corpus", type=Path, default=retrieval.ROOT / "corpus")
    parser.add_argument("--output", type=Path, default=retrieval.ROOT / "results.csv")
    parser.add_argument("--chunk-sizes", default="100:20,120:30,180:40,256:50,256:0")
    parser.add_argument("--max-chunks", default="6,12,24")
    args = parser.parse_args(argv)

    try:
        corpus = []
        for path in sorted(args.corpus.glob("*.json")):
            doc = json.loads(path.read_text(encoding="utf-8"))
            if not all(isinstance(doc.get(key), str) for key in ("title", "text")):
                raise ValueError(f"{path.name} must contain string title and text fields")
            if len(doc["text"].split()) >= 50:
                corpus.append({**doc, "id": str(doc.get("id", path.stem))})
        if not corpus:
            raise ValueError(f"No corpus JSON with at least 50 words found in {args.corpus}")
        raw = args.queries.read_text(encoding="utf-8")
        try:
            query_data = json.loads(raw)
            queries = query_data if isinstance(query_data, list) else [query_data]
        except json.JSONDecodeError:
            queries = [json.loads(line) for line in raw.splitlines() if line.strip()]
        if not queries:
            raise ValueError("Query set is empty")
        id_to_index = {doc["id"]: index for index, doc in enumerate(corpus)}
        url_to_index = {doc.get("url", "").rstrip("/"): index for index, doc in enumerate(corpus)}
        expected, texts = [], []
        seed_urls = retrieval.load_seed_urls(retrieval.ROOT / "urls.txt")
        if queries and "url_contains" in queries[0]:
            queries = retrieval.validate_queries(queries, seed_urls, corpus)
        for item in queries:
            query_text = item.get("text", item.get("query"))
            if not isinstance(query_text, str) or not query_text.strip():
                raise ValueError("Each query must have non-empty text/query")
            if "relevant_doc_indexes" in item:
                mapped = set(item["relevant_doc_indexes"])
                texts.append(query_text)
                expected.append(mapped)
                continue
            labels = item.get("expected", item.get("expected_ids", []))
            if not isinstance(labels, list):
                raise ValueError(f"Query {item.get('id', '?')} expected mapping must be a list")
            mapped = set()
            for label in labels:
                if label in id_to_index:
                    mapped.add(id_to_index[label])
                elif isinstance(label, str) and label.rstrip("/") in url_to_index:
                    mapped.add(url_to_index[label.rstrip("/")])
            texts.append(query_text)
            expected.append(mapped)
        # Deliberately cache-only: this is the only model loading path in this runner.
        model = retrieval.load_model(allow_download=False)
    except Exception as exc:
        parser.error(str(exc))

    ids = [doc["id"] for doc in corpus]
    bm_docs = [retrieval.tokenize(f"{doc['title']} {doc['text']}") for doc in corpus]
    bm25 = BM25Okapi(bm_docs)
    bm_scores = [bm25.get_scores(retrieval.tokenize(query)) for query in texts]
    timings = {}
    results = []

    def run(name, scorer):
        rows, elapsed = [], 0.0
        for query in texts:
            start = time.perf_counter()
            rows.append(np.asarray(scorer(query)))
            elapsed += time.perf_counter() - start
        metrics = score_metrics(rows, expected)
        results.append({
            "name": name, **{key: value for key, value in metrics.items() if key != "rr"},
            "ms_per_q": round(elapsed * 1000 / max(len(texts), 1), 2),
            "chunks_per_page": round(timings.get("chunk_count", 0) / max(len(corpus), 1), 2),
        })
        if name == "E0 dense-only":
            run.base_rr = metrics["rr"]
        elif hasattr(run, "base_rr"):
            delta, ci = bootstrap(run.base_rr, metrics["rr"])
            results[-1]["delta_mrr_vs_dense"] = round(delta, 5)
            results[-1]["bootstrap_95_ci"] = json.dumps([round(v, 5) for v in ci])
        print(json.dumps(results[-1]))
        return rows, metrics

    def build(size=180, overlap=40, cap=None, title_prefix=True):
        chunks, owners = [], []
        for page_index, doc in enumerate(corpus):
            pieces = retrieval.chunks(doc["text"], doc["title"] if title_prefix else "", size, overlap)
            if cap:
                pieces = pieces[:cap]
            chunks.extend(pieces)
            owners.extend([page_index] * len(pieces))
        vectors = model.encode(chunks, normalize_embeddings=True, show_progress_bar=False, convert_to_numpy=True)
        timings["chunk_count"] = len(chunks)
        return vectors, np.asarray(owners), len(chunks)

    def dense_for(chunk_vectors, owners, agg="max", topk=2, bonus=0.02):
        def score(query):
            qv = query_vectors(model, [query], retrieval.QUERY_PREFIX)[0]
            return aggregate(chunk_vectors, owners, qv, len(corpus), agg, topk, bonus)
        return score

    # E0 / E1
    base_vectors, base_owners, base_count = build()
    dense_scorer = dense_for(base_vectors, base_owners)
    dense_rows, _ = run("E0 dense-only", dense_scorer)
    run("E0 bm25-only", lambda q: bm_scores[texts.index(q)])
    run("E1 wrrf dense:bm25=1:1", lambda q: rrf([dense_scorer(q), bm_scores[texts.index(q)]], [1, 1]))
    for wd, wb in ((4, 1), (3, 1), (2, 1), (1, 1)):
        run(f"E1 wrrf dense:{wd} bm25:{wb}", lambda q, wd=wd, wb=wb: rrf([dense_scorer(q), bm_scores[texts.index(q)]], [wd, wb]))
    for k in (10, 30, 60):
        run(f"E1 wrrf dense:3 bm25:1 k={k}", lambda q, k=k: rrf([dense_scorer(q), bm_scores[texts.index(q)]], [3, 1], k=k))
    for wb in (0.1, 0.25, 0.5):
        run(f"E1 zfuse dense:1 bm25:{wb}", lambda q, wb=wb: zfuse([dense_scorer(q), bm_scores[texts.index(q)]], [1, wb]))

    # E2 page vector and score-level blends.
    page_vectors = model.encode([page_text(doc) for doc in corpus], normalize_embeddings=True, show_progress_bar=False, convert_to_numpy=True)
    page_scorer = lambda q: page_vectors @ query_vectors(model, [q], retrieval.QUERY_PREFIX)[0]
    run("E2 page-vec n_words=300", page_scorer)
    for alpha in (0.3, 0.5, 0.7):
        run(f"E2 blend a={alpha}", lambda q, a=alpha: a * page_scorer(q) + (1 - a) * dense_scorer(q))
    for count in (150, 300, 450):
        vectors = model.encode([page_text(doc, count) for doc in corpus], normalize_embeddings=True, show_progress_bar=False, convert_to_numpy=True)
        run(f"E2 page-vec n_words={count}", lambda q, vectors=vectors: vectors @ query_vectors(model, [q], retrieval.QUERY_PREFIX)[0])

    # E3 aggregation.
    for agg, kwargs in (("topk", {"topk": 2}), ("topk", {"topk": 3}), ("max_bonus", {"bonus": 0.01}), ("max_bonus", {"bonus": 0.03})):
        run(f"E3 agg={agg} {kwargs}", dense_for(base_vectors, base_owners, agg=agg, **kwargs))

    # E4 query cleaning and no-prefix embeddings.
    for item in queries[:20]:
        original = item.get("query", item.get("text", ""))
        cleaned = cleaned_query(original)
        if original != cleaned:
            print(json.dumps({"type": "query-cleaning", "before": original, "after": cleaned}, ensure_ascii=False))
    run("E4 cleaned", lambda q: dense_scorer(cleaned_query(q)))
    run("E4 no-prefix", lambda q: aggregate(base_vectors, base_owners, query_vectors(model, [q], "")[0], len(corpus)))

    # E5 chunk size and chunk-count cap.
    specs = [tuple(map(int, item.split(":"))) for item in args.chunk_sizes.split(",")]
    for size, overlap in specs:
        vectors, owners, count = build(size, overlap)
        run(f"E5 chunk {size}/{overlap} n_chunks={count}", dense_for(vectors, owners))
    for cap in [int(value) for value in args.max_chunks.split(",") if value]:
        vectors, owners, count = build(cap=cap)
        run(f"E5 max_chunks={cap} n_chunks={count}", dense_for(vectors, owners))
    vectors, owners, _ = build(title_prefix=False)
    run("E5 no title prefix", dense_for(vectors, owners))

    args.output.parent.mkdir(parents=True, exist_ok=True)
    fields = list(dict.fromkeys(key for row in results for key in row))
    with args.output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(results)
    print(json.dumps({"output": str(args.output), "corpus_pages": len(ids), "queries_total": len(queries), "scorable": sum(bool(row) for row in expected), "note": "Provisional inputs are diagnostic only; no test set was accessed."}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

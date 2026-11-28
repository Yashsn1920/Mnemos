import unittest

from eval import (
    page_ranking,
    reciprocal_rank,
    reciprocal_rank_fusion,
    validate_queries,
)
from fetch import word_count


class RetrievalEvaluationTests(unittest.TestCase):
    def test_pages_are_ranked_by_best_chunk_before_rrf(self):
        flat_chunks = [(0, "page A chunk 1"), (0, "page A chunk 2"), (1, "page B chunk")]
        dense_pages = page_ranking([0.99, 0.98, 0.2], flat_chunks, page_count=2)
        bm25_pages = page_ranking([0.5, 0.4, 0.9], flat_chunks, page_count=2)

        self.assertEqual(dense_pages, [0, 1])
        self.assertEqual(bm25_pages, [1, 0])
        self.assertEqual(reciprocal_rank_fusion([dense_pages, bm25_pages], k=60), [0, 1])

    def test_mrr_uses_relevant_rank_beyond_top_five(self):
        rank, score = reciprocal_rank(list(range(6)) + [9], {9})
        self.assertEqual(rank, 7)
        self.assertAlmostEqual(score, 1 / 7)

    def test_expected_source_must_map_to_exactly_one_seed_url(self):
        seed_urls = ["https://example.test/a", "https://example.test/a/b"]
        corpus = [{"url": seed_urls[0]}]
        queries = [
            {
                "id": f"Q{index}",
                "query": "example",
                "url_contains": "example.test/a",
                "provisional": True,
            }
            for index in range(15)
        ]
        with self.assertRaisesRegex(ValueError, "must match exactly one seed URL"):
            validate_queries(queries, seed_urls, corpus)

    def test_fetch_word_count_uses_word_regex(self):
        self.assertEqual(word_count("Climate-change 2026: causes and effects."), 6)


if __name__ == "__main__":
    unittest.main()

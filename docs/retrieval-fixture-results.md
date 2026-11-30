# Retrieval fixture evaluation

**Run date:** 2026-11-30

**Input:** [`retrieval-test-fixture.md`](../retrieval-test-fixture.md)

**Purpose:** Regression and retrieval diagnosis. These results are not Stage 0 acceptance evidence.

## Summary

The fixture produced strong ranking scores on the pages and queries that could be evaluated. Dense-only retrieval had the best MRR (0.8840); hybrid reciprocal-rank fusion had the best hit@5 (94.6%). A paired bootstrap found no clear MRR difference between those systems. The fixture itself warns that its queries were written with knowledge of the target pages, so the scores likely overstate performance on genuine from-memory searches.

| System     | Scored queries | Hit@1 |     Hit@5 | Hit@10 |        MRR | Median relevant rank |
| ---------- | -------------: | ----: | --------: | -----: | ---------: | -------------------: |
| Dense      |             74 | 83.8% |     91.9% |  97.3% | **0.8840** |                    1 |
| BM25       |             74 | 79.7% |     90.5% |  93.2% |     0.8411 |                    1 |
| Hybrid RRF |             74 | 83.8% | **94.6%** |  97.3% |     0.8829 |                    1 |

The paired-bootstrap MRR delta was **−0.0011 for hybrid minus dense**, with a 95% interval of **[−0.0503, +0.0449]**. BM25 minus dense was **−0.0429**, with a 95% interval of **[−0.1297, +0.0423]**. Both intervals include zero. On this fixture, hybrid retrieves more answers in the top five, but the run does not establish an MRR improvement over dense-only.

## Results by query type

The fixture defines G as gist, D as detail, V as vague, X as wrong-vocabulary, and H as a hard pair. Each query is counted once within its own type.

| Type                 | Queries |  Dense hit@5 / MRR |  BM25 hit@5 / MRR | Hybrid hit@5 / MRR |
| -------------------- | ------: | -----------------: | ----------------: | -----------------: |
| D — detail           |      17 |     94.1% / 0.9191 | **100% / 1.0000** |  **100% / 0.9608** |
| G — gist             |      17 | **88.2% / 0.8591** |    76.5% / 0.6297 |     82.4% / 0.7652 |
| H — hard pair        |      19 |     89.5% / 0.8575 |    89.5% / 0.8790 | **94.7% / 0.8838** |
| V — vague            |      11 |  **100% / 1.0000** |    90.9% / 0.7730 |  **100% / 0.9273** |
| X — wrong vocabulary |      10 |     90.0% / 0.7893 | **100% / 0.9333** |  **100% / 0.9000** |

Dense performed well on the fixture's vague queries, while BM25 performed well on its detail and wrong-vocabulary queries. Hybrid improved hit@5 for hard pairs. These are small per-type samples, and the fixture's wording may still contain clues that make the target easier to find than a real memory query.

## Results by source kind

For queries with multiple acceptable pages, the source breakdown assigns the query to the first expected page that was captured, following the fixture scorer's convention.

| Source kind      | Queries |  Dense hit@5 / MRR | BM25 hit@5 / MRR | Hybrid hit@5 / MRR |
| ---------------- | ------: | -----------------: | ---------------: | -----------------: |
| PDF              |      26 |     96.2% / 0.9295 |    100% / 0.9263 |  **100% / 0.9551** |
| Web              |      35 |     94.3% / 0.9005 |   97.1% / 0.8953 |  **100% / 0.9295** |
| YouTube metadata |      13 | **76.9% / 0.7484** |   53.8% / 0.5248 |     69.2% / 0.6129 |

YouTube was the weakest source kind. The fixture contains only video titles and descriptions, without transcripts, which limits the searchable content for those queries.

## Corpus and fetch coverage

The fixture lists 84 content pages and three guard URLs. The local fetch run captured 73 content pages and failed on 11. Captures by kind were 35 web pages, 24 PDFs, and 14 YouTube pages. The three guard URLs were rejected as expected.

Failed content pages:

- HTTP 429: K02, K04, K06, K08, K10, K13, K14, K15, K19, and K22.
- No extractable text: K16.

Eight mapped queries were unscorable because none of their expected pages were captured: **Q26, Q31, Q39, Q40, Q41, Q42, Q45, and Q48**. They were excluded from the 74-query metrics rather than counted as retrieval failures.

The corpus produced **3,809 chunks** at the configured 180-word size and 40-word overlap. Embedding those chunks with the local cached model took about **197 seconds** on the first scoring pass in this environment. This is a local evaluation timing, not a browser extension latency measurement.

## Evaluation setup

- **Embedding model:** `BAAI/bge-small-en-v1.5`, using the pinned model revision already configured in the retrieval spike and loaded from the local cache.
- **Dense query prefix:** `Represent this sentence for searching relevant passages: `
- **Chunking:** 180 words, 40-word overlap, page title prefixed to chunks.
- **Dense page score:** highest cosine similarity among a page's chunks.
- **BM25:** one document per page, title repeated three times, English stop words removed.
- **Hybrid:** equal-weight reciprocal-rank fusion, `k=60`, over complete page rankings.
- **Evaluation:** full page ranking; any captured expected page counts as correct. MRR uses the first expected page in the ranking.
- **Queries:** 82 mapped queries were loaded; 74 had at least one expected page in the captured corpus. The five no-answer calibration queries were not included in these metrics.

The fixture's suggested BM25 implementation also uses Porter stemming. NLTK was not present in the local pinned environment, so stemming was omitted for this run. Dense and hybrid rankings are unaffected by that BM25-specific difference; BM25 and hybrid figures may differ from a run using the exact suggested tokenizer.

## Dense misses below rank 5

Six scorable queries had their expected page below dense rank 5:

| Query | Rank | Type | Expected page | Highest-ranked page |
| ----- | ---: | ---- | ------------- | ------------------- |
| Q15   |    7 | X    | W15           | P04                 |
| Q37   |    8 | D    | K11           | P06                 |
| Q49   |    6 | H    | P01           | P03                 |
| Q70   |   17 | G    | Y01           | P11                 |
| Q73   |   22 | G    | Y04           | Y09                 |
| Q74   |    8 | H    | Y05           | P16                 |

The two largest misses are YouTube queries, consistent with the limited title-and-description-only metadata. Q15 and Q49 are hard semantic distinctions where another technical page ranked above the expected one.

## Interpretation and limits

These results show that the local retrieval pipeline can rank this fixture's target pages highly. They do not establish performance on authentic personal reading history. The fixture explicitly says its queries were authored with knowledge of target pages, and it notes that Wikipedia and classic papers may be represented in the embedding model's training data. Both factors can make retrieval easier than real-world recall.

The failed fetches also leave gaps in the source mix, including missing Wikipedia pages. The eight unscorable queries reduce coverage of the intended evaluation set. The no-answer queries were excluded from the scoring run, so this report does not recommend a rejection threshold or claim calibrated no-answer behavior.

Use these metrics to compare later retrieval configurations on the same captured fixture. Do not use them as proof that retrieval tuning is complete or as a replacement for owner-written memory queries and a separate held-out test set.

# T0.1 retrieval spike

This is a disposable, provisional evaluation of the supplied Stage 0 seed URLs and queries. The input set explicitly does **not** establish that the pages were read by the user, that the queries were written from memory, or that each page covers its mapped topic.

## Reproduce

Use CPython 3.14.8 and the exact direct dependency pins in `requirements.txt`. Create the environment in the repository (the repo's current `.venv` is already available):

```sh
python3.14 -m venv .venv
.venv/bin/python -m pip install --extra-index-url https://download.pytorch.org/whl/cpu -r spikes/retrieval/requirements.txt
```

The CPU wheel is intentional; no CUDA packages are needed. The model is `BAAI/bge-small-en-v1.5` at immutable revision `5c38ec7c405ec4b44b94cc5a9bb96e735b38267a`. Only model/tokenizer/Sentence-Transformers config files are requested; ONNX and duplicate PyTorch weights are excluded. By default `eval.py` uses only that revision if fully cached and fails rather than silently fetching a model or constructing random weights. To permit fetching the required pinned files when absent, explicitly pass `--allow-model-download`. Re-running evaluation then uses the cached snapshot.

```sh
.venv/bin/python spikes/retrieval/fetch.py
.venv/bin/python spikes/retrieval/eval.py
```

Fetching reuses valid existing `corpus/*.json` files and only requests missing URLs. `--refresh` intentionally downloads and replaces all pages. Any fetch failures are reported and return a non-zero status; `--allow-partial` is an explicit opt-in to proceed with available pages. Page captures are disposable local inputs and are not committed by this spike.

The fetcher's word count uses `re.findall(r"\w+", text)` (single backslash raw regex) so it counts words rather than looking for literal backslash sequences.

The evaluator emits one JSON object per query followed by one summary object. Expected-source fragments must each resolve to exactly one `urls.txt` entry. Corpus absence is listed per query; queries without an indexed expected page are reported but excluded from scored metrics. MRR is calculated over the complete page ranking, not truncated to hit@5.

## Local tuning runner

`tune.py` runs the E0 baselines and the E1-E5 fusion, page-vector, aggregation, query-cleaning, and chunking experiments. It accepts JSON arrays or JSONL queries. Each query uses `text` (or `query`) and `expected`/`expected_ids`, containing corpus IDs or exact URLs. The existing provisional `queries.json` format is also accepted. Corpus JSON files need `title`, `text`, and optionally `id`, `url`, `description`, and `headings`.

The runner loads only the immutable model revision already present in the local Hugging Face cache. It does not enable model downloads and does not call an AI API. Results are written to a local CSV (default `spikes/retrieval/results.csv`); choose another `--output` path for personal data. Keep personal corpus/query files local and uncommitted. A cache miss exits with an error; it never attempts a network fallback.

```sh
.venv/bin/python spikes/retrieval/tune.py --queries /path/to/dev.jsonl --corpus /path/to/corpus --output /path/to/results.csv
```

The bootstrap interval compares each experiment to dense-only on the same query order. This runner does not create or infer query labels, split a user's dev set, or access a test set. Treat outputs on the checked-in provisional inputs as diagnostic evidence only.

Tuning controls are `--chunk-size` (default 180), `--overlap` (40), and `--rrf-k` (60). The pipeline prefixes titles to chunks, embeds chunks with normalized vectors, applies the PRD query prefix to dense queries, tokenizes BM25 with lowercased `\w+`, ranks each page by its best chunk score, and fuses the top 50 pages from each system using RRF.

Run the focused checks without network access:

```sh
.venv/bin/python -m unittest discover -s spikes/retrieval -p 'test_*.py'
.venv/bin/python -m py_compile spikes/retrieval/eval.py spikes/retrieval/fetch.py spikes/retrieval/test_eval.py
```

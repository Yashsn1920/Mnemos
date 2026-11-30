# Retrieval Tuning Guide (Stage 0 follow-up)

Goal: raise hit@5 and MRR for **vague, from-memory queries** over pages you have read, using `bge-small-en-v1.5` + BM25 + fusion, without blowing the in-browser compute budget (currently ~3.37 chunks/s).

Terminal commands below pipe to the clipboard (`| tee >(wl-copy)`) per your Omarchy setup.

---

## 0. Ground rules (read this first)

1. **Your current set is a smoke test, not a tuning set.** 13 scorable queries means one query flipping moves hit@5 by 7.7 points. Tuning on it is fitting noise.
2. **Three sets, never mixed:**
   - **Dev set**: 30 queries you wrote from memory. Tune on this.
   - **Cross-check**: tune on half the dev queries, confirm on the other half, to detect overfitting.
   - **Test set**: your own 15 queries written from memory. Touch it once, at the end.
3. **One change per experiment.** Log every run to `results.csv` (config, hit@1/5/10, MRR, median rank, ms/query, chunks/page).
4. **Corpus size matters.** 26 pages is far too easy at the top and too noisy overall. A real history has thousands. Add distractor pages (section 2) before trusting any number.
5. **Adopt a change only if** the paired-bootstrap 95% CI on the MRR delta excludes 0 (section 8) *and* the latency/storage cost is acceptable.
6. **Metric to optimise:** MRR first, hit@5 second. For a "where did I read that" product, being rank 1-3 matters more than rank 5 vs 8.

Expected payoff order (from experience, verify on your data):

| # | Experiment | Expected gain | Cost |
|---|---|---|---|
| E1 | Fusion: dense-only vs weighted | High (BM25 is currently hurting) | Free |
| E2 | Page-level vector | High for vague queries | +1 embed/page |
| E3 | Page aggregation (max vs top-k mean) | Medium | Free |
| E4 | Query cleaning (strip "I read somewhere that...") | Medium | Free |
| E5 | Chunking sweep + chunk cap | Medium, also cuts latency | Reindex |
| E6 | BM25 tuning (stemming, doc-level, title boost) | Low-medium | Free |
| E7 | Other embedding models | Medium | Reindex, slower |
| E8 | Recency/visit prior | Product-level, not measurable on dev set | Free |

---

## 1. Project setup

```bash
mkdir -p tuning && cd tuning
python -m venv .venv && source .venv/bin/activate
pip install sentence-transformers==3.* rank-bm25 nltk scikit-learn numpy pandas trafilatura requests | tee >(wl-copy)
```

Expected corpus layout (adapt `load_corpus` to whatever your harness already writes):

```
corpus/
  001.json   # {"id": "001", "url": "...", "title": "...", "description": "...", "headings": ["..."], "text": "..."}
queries/
  dev.jsonl         # {"id": "d001", "text": "...", "expected": ["001"]}
  test.jsonl        # final run only
  mine.jsonl        # your 15, test only
results.csv
```

### 1.1 `lib.py` (shared building blocks)

```python
import json, re, hashlib
from pathlib import Path
import numpy as np
from nltk.stem import PorterStemmer
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

BGE_QUERY_PREFIX = "Represent this sentence for searching relevant passages: "
CACHE = Path(".cache"); CACHE.mkdir(exist_ok=True)

# ---------- corpus ----------
def load_corpus(path="corpus", min_words=50):
    pages = {}
    for f in sorted(Path(path).glob("*.json")):
        d = json.loads(f.read_text())
        if len(d.get("text", "").split()) >= min_words:
            pages[d["id"]] = d
    return pages

def load_queries(path):
    return [json.loads(l) for l in Path(path).read_text().splitlines() if l.strip()]

# ---------- chunking ----------
def chunk_words(text, size=180, overlap=40):
    w = text.split()
    step = max(size - overlap, 1)
    chunks = []
    for i in range(0, max(len(w) - overlap, 1), step):
        chunks.append(" ".join(w[i:i + size]))
    return chunks

# ---------- embedding with disk cache ----------
_models = {}
def get_model(name, revision=None):
    k = (name, revision)
    if k not in _models:
        _models[k] = SentenceTransformer(name, revision=revision, device="cpu")
    return _models[k]

def encode_cached(model_name, texts, revision=None, prefix=""):
    key = hashlib.md5((model_name + str(revision) + prefix + "\n".join(texts)).encode()).hexdigest()
    f = CACHE / f"{key}.npy"
    if f.exists():
        return np.load(f)
    m = get_model(model_name, revision)
    E = m.encode([prefix + t for t in texts], batch_size=32,
                 normalize_embeddings=True, show_progress_bar=False)
    np.save(f, E)
    return E

# ---------- dense index (chunk-level) ----------
class DenseIndex:
    def __init__(self, pages, model="BAAI/bge-small-en-v1.5", revision=None,
                 size=180, overlap=40, title_prefix=True, max_chunks=None,
                 doc_prefix="", query_prefix=BGE_QUERY_PREFIX):
        self.model, self.revision, self.query_prefix = model, revision, query_prefix
        self.ids = list(pages)
        texts, owners = [], []
        for pi, pid in enumerate(self.ids):
            p = pages[pid]
            chunks = chunk_words(p["text"], size, overlap)
            if max_chunks:
                chunks = chunks[:max_chunks]
            for c in chunks:
                texts.append(f"{p['title']}. {c}" if title_prefix else c)
                owners.append(pi)
        self.E = encode_cached(model, texts, revision, doc_prefix)
        self.owner = np.array(owners)
        self.slices = [np.where(self.owner == i)[0] for i in range(len(self.ids))]
        self.n_chunks = len(texts)

    def qvec(self, q):
        return encode_cached(self.model, [q], self.revision, self.query_prefix)[0]

    def scores(self, q, agg="max", topk=2, bonus=0.02):
        sims = self.E @ self.qvec(q)
        out = np.full(len(self.ids), -1.0)
        for pi, idx in enumerate(self.slices):
            s = np.sort(sims[idx])[::-1]
            if agg == "max":
                v = s[0]
            elif agg == "topk":
                v = s[:topk].mean()
            elif agg == "max_bonus":   # max + small reward for several strong chunks
                v = s[0] + bonus * np.log1p((s[1:] > s[0] - 0.05).sum())
            else:
                raise ValueError(agg)
            out[pi] = v
        return out

# ---------- page-level vector ----------
def page_vector_text(p, n_words=300):
    heads = " | ".join(p.get("headings", [])[:12])
    body = " ".join(p["text"].split()[:n_words])
    return f"{p['title']}. {p.get('description','')}. {heads}. {body}"

class PageIndex:
    def __init__(self, pages, ids, model="BAAI/bge-small-en-v1.5", revision=None,
                 n_words=300, doc_prefix="", query_prefix=BGE_QUERY_PREFIX):
        self.model, self.revision, self.query_prefix = model, revision, query_prefix
        texts = [page_vector_text(pages[i], n_words) for i in ids]
        self.E = encode_cached(model, texts, revision, doc_prefix)

    def scores(self, q):
        qv = encode_cached(self.model, [q], self.revision, self.query_prefix)[0]
        return self.E @ qv

# ---------- BM25 ----------
_stem = PorterStemmer()
def tok(t, stem=True, stop=True):
    ws = re.findall(r"[a-z0-9]+", t.lower())
    if stop:
        ws = [w for w in ws if w not in ENGLISH_STOP_WORDS and len(w) > 1]
    return [_stem.stem(w) for w in ws] if stem else ws

class BM25Pages:
    """Doc-level BM25 (whole page as one doc) with optional title boost."""
    def __init__(self, pages, ids, k1=1.2, b=0.75, title_boost=3, stem=True, stop=True):
        self.stem, self.stop = stem, stop
        docs = []
        for i in ids:
            p = pages[i]
            docs.append(tok((p["title"] + " ") * title_boost + p["text"], stem, stop))
        self.bm = BM25Okapi(docs, k1=k1, b=b)

    def scores(self, q):
        return np.array(self.bm.get_scores(tok(q, self.stem, self.stop)))

# ---------- fusion ----------
def to_rank(scores):
    order = np.argsort(-scores)
    r = np.empty_like(order)
    r[order] = np.arange(len(scores))
    return r  # 0-based

def wrrf(score_list, weights, k=60, depth=None):
    fused = np.zeros(len(score_list[0]))
    for s, w in zip(score_list, weights):
        r = to_rank(s)
        contrib = w / (k + r + 1)
        if depth:
            contrib = np.where(r < depth, contrib, 0.0)
        fused += contrib
    return fused

def zfuse(score_list, weights):
    """Score-level fusion: z-normalise each system over all pages, then weighted sum."""
    return sum(w * (s - s.mean()) / (s.std() + 1e-9) for s, w in zip(score_list, weights))

# ---------- query cleaning ----------
FILLER = [
    r"\bi (think )?(read|saw|came across|remember|recall)( reading| seeing)?( somewhere)?( that| about)?\b",
    r"\bsome (article|page|post|blog|site|website|video)( about| on| that)?\b",
    r"\bthat (article|page|post|blog|site|website|video) (about|on|where|that)\b",
    r"\bwhat was (that|it)\b", r"\bit was (something )?(like|about)\b",
    r"\bcan'?t (quite )?remember\b", r"\bsomething (about|like)\b",
]
def clean_query(q):
    out = q.lower()
    for pat in FILLER:
        out = re.sub(pat, " ", out)
    out = re.sub(r"\s+", " ", out).strip(" ,.?")
    return out if len(out.split()) >= 3 else q  # never strip to nothing

# ---------- evaluation ----------
def evaluate(score_fn, queries, ids):
    """score_fn(query_text) -> np.array of page scores aligned with ids."""
    ranks, rr = [], []
    for q in queries:
        sc = score_fn(q["text"])
        order = np.argsort(-sc)
        ranked = [ids[i] for i in order]
        exp = [e for e in q["expected"] if e in ids]
        if not exp:
            continue                       # unscorable, not a miss
        pos = min(ranked.index(e) for e in exp) + 1
        ranks.append(pos); rr.append(1.0 / pos)
    ranks = np.array(ranks)
    return {
        "n": len(ranks),
        "hit@1": float((ranks <= 1).mean()),
        "hit@5": float((ranks <= 5).mean()),
        "hit@10": float((ranks <= 10).mean()),
        "mrr": float(np.mean(rr)),
        "median_rank": float(np.median(ranks)),
        "rr": rr, "ranks": ranks.tolist(),
    }

def paired_bootstrap(rr_a, rr_b, n=10000, seed=0):
    """Mean MRR delta (b - a) and 95% CI. Same query order required."""
    rng = np.random.default_rng(seed)
    d = np.array(rr_b) - np.array(rr_a)
    boots = rng.choice(d, size=(n, len(d))).mean(axis=1)
    return float(d.mean()), np.percentile(boots, [2.5, 97.5]).tolist()
```

> Note on RRF: `depth=None` ranks all pages. Your harness used top-50 with k=60. On a 26-page corpus it makes no difference, but on thousands of pages, pages outside both top-50 lists tie at 0, so keep `depth` at 50-100 only if you care about matching the extension implementation.

---

## 2. Fix and grow the corpus (do this before tuning)

### 2.1 Recover the 4 failed pages (Nature, scikit-learn, EFF, OWASP)

These are almost certainly bot-blocking or JS-rendered. Options, in order of effort:

1. Browser UA + headers:
   ```python
   import requests, trafilatura
   H = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0",
        "Accept-Language": "en-US,en;q=0.9"}
   r = requests.get(url, headers=H, timeout=30)
   text = trafilatura.extract(r.text, include_comments=False, include_tables=False, favor_recall=True)
   ```
2. Save the page from Zen with the SingleFile extension, then `trafilatura.extract(open(f).read())`.
3. Replace the page with an equivalent that fetches cleanly. Update the expected mapping for W03/W06/W08.

This restores W03 and W06 to scorable status and moves you from 13 to 15 scorable queries.

### 2.2 Extraction quality audit (hidden culprit for W10/W12/W14)

If the expected page's relevant text isn't in the extracted `text`, no ranking change will help. Audit:

```python
# audit.py
from lib import load_corpus
pages = load_corpus(min_words=0)
for pid, p in sorted(pages.items(), key=lambda kv: len(kv[1]["text"].split())):
    t = p["text"]; n = len(t.split())
    lines = [l for l in t.splitlines() if l.strip()]
    short = sum(len(l.split()) < 5 for l in lines) / max(len(lines), 1)
    print(f"{pid} words={n:5d} short_line_ratio={short:.2f} title={p['title'][:60]!r}")
```
```bash
python audit.py | tee >(wl-copy)
```

Flags:
- `words < 150`: likely paywall/JS shell/cookie wall. Re-fetch or drop.
- `short_line_ratio > 0.5`: probably nav/menu/footer junk dominating the text. Use `trafilatura.extract(..., favor_precision=True)`.
- Then manually read the extracted text for **W14, W12, W10's expected pages**. Ask: "is the thing my query describes actually in here?" If no, it's an extraction bug, not a retrieval bug.

### 2.3 Add distractor pages from your real history

Real distribution, free, and fixes the tiny-corpus problem. Zen is Firefox-based, so use `places.sqlite` (copy it, since the live DB is locked):

```bash
ls -d ~/.zen/*/ | tee >(wl-copy)    # find your profile dir first
P=~/.zen/<your-profile>            # <- edit
cp "$P/places.sqlite" "$P/places.sqlite-wal" /tmp/ 2>/dev/null | tee >(wl-copy)
sqlite3 /tmp/places.sqlite "
SELECT url, title, visit_count, datetime(last_visit_date/1000000,'unixepoch')
FROM moz_places
WHERE url LIKE 'https://%' AND visit_count >= 2 AND title IS NOT NULL
  AND url NOT LIKE '%google.com/search%' AND url NOT LIKE '%youtube.com/watch%'
ORDER BY last_visit_date DESC LIMIT 600;
" | tee >(wl-copy)
```

Then fetch with the section 2.1 code, keep pages with >= 300 extracted words, and add them to `corpus/` with **no queries attached**. They are pure distractors. Target 300-1000 total pages. Re-run baselines: your numbers will drop, and that is the honest number.

Privacy note: this is your own browsing history. Keep the corpus local, don't commit it.

---

## 3. Query sets (all written by you, nothing leaves your machine)

No generated queries. Real vague queries from your own memory are the only thing that measures the product, so write them yourself, in two batches, split by purpose.

| Set | Size | Used for |
|---|---|---|
| **Dev** | 30 queries | Tuning experiments E1-E7 |
| **Test** | 15 queries | One final run on the frozen config |
| **Dogfood log** (optional) | grows over time | Extra dev queries from real use |

### 3.1 How to write them fast (about 25 min total)

1. From your marked pages (section 2.3), pick 45 you remember reading. Don't open them.
2. Write one line each, the way you'd actually search later, then the URL:
   ```
   that article about why vector search is bad at exact names | https://...
   ```
3. Save the first 30 as `queries/dev.txt` and the last 15 as `queries/test.txt`. Vary the style on purpose: a few gist-only, a few with one remembered detail, a few where you describe the idea in words the article probably doesn't use.
4. Write the test queries on a different day than the dev ones if you can. Never tune on them.

### 3.2 `build_queries.py`

```python
import json, sys
from lib import load_corpus
pages = load_corpus()
u2id = {p["url"].rstrip("/"): pid for pid, p in pages.items()}

src, dst = sys.argv[1], sys.argv[2]          # e.g. queries/dev.txt queries/dev.jsonl
out = []
for i, line in enumerate(open(src)):
    if "|" not in line:
        continue
    q, u = [x.strip() for x in line.rsplit("|", 1)]
    pid = u2id.get(u.rstrip("/"))
    if not pid:
        print("NOT IN CORPUS:", u); continue
    out.append({"id": f"{dst}_{i}", "text": q, "expected": [pid]})
open(dst, "w").write("\n".join(json.dumps(x) for x in out))
print(len(out), "queries")
```
```bash
python build_queries.py queries/dev.txt queries/dev.jsonl | tee >(wl-copy)
python build_queries.py queries/test.txt queries/test.jsonl | tee >(wl-copy)
```

### 3.3 Dogfood log (optional, free)

Log searches and clicks inside the extension (local storage only), then turn clicked queries into extra dev entries after a week of real use.

```ts
async function appendLog(entry: object) {
  const { searchLog = [] } = await browser.storage.local.get("searchLog");
  searchLog.push({ ts: Date.now(), ...entry });
  await browser.storage.local.set({ searchLog });
}
// on render:  appendLog({ type: "search", query, resultIds });
// on click:   appendLog({ type: "click", query, id, rank });
// miss button: appendLog({ type: "miss", query });
```

### 3.4 Small-sample caveat

With 30 dev queries, one query moves hit@5 by about 3 points. So:
- Prefer MRR over hit@5, and always use the bootstrap CI in section 8.
- Cross-check each adopted change by tuning on half the dev queries and confirming on the other half.
- Only trust large effects. Anything under ~0.03 MRR is noise at this size.

---

## 4. Baselines (E0)

```python
# run_experiments.py (skeleton, reused by every experiment below)
import csv, time, json
from lib import *

pages = load_corpus()
ids = list(pages)
dev = load_queries("queries/dev.jsonl")

dense = DenseIndex(pages)
bm25 = BM25Pages(pages, ids)

def log(name, res, ms):
    row = {"name": name, **{k: round(v, 4) if isinstance(v, float) else v
           for k, v in res.items() if k not in ("rr", "ranks")}, "ms_per_q": round(ms, 1)}
    print(json.dumps(row))
    with open("results.csv", "a", newline="") as f:
        w = csv.DictWriter(f, fieldnames=row.keys())
        if f.tell() == 0: w.writeheader()
        w.writerow(row)

def run(name, fn, queries=dev):
    t = time.time(); res = evaluate(fn, queries, ids)
    log(name, res, (time.time() - t) / max(len(queries), 1) * 1000)
    return res

if __name__ == "__main__":
    r_dense = run("E0 dense-only", lambda q: dense.scores(q))
    r_bm25  = run("E0 bm25-only",  lambda q: bm25.scores(q))
    r_hyb   = run("E0 hybrid rrf 1:1", lambda q: wrrf([dense.scores(q), bm25.scores(q)], [1, 1]))
```
```bash
python run_experiments.py | tee >(wl-copy)
```

You want this first to confirm your harness reproduces the report's ordering (dense > hybrid > BM25) on the dev set. If it doesn't, find out why before tuning.

---

## 5. Experiments

Add each block to `run_experiments.py` and keep results in `results.csv`.

### E1. Fusion (highest expected payoff)

Vague queries have little lexical overlap by definition, so BM25 should be a minor signal at best.

```python
for wd, wb in [(1, 0), (4, 1), (3, 1), (2, 1), (1, 1)]:
    run(f"E1 wrrf d{wd}:b{wb}", lambda q, wd=wd, wb=wb: wrrf([dense.scores(q), bm25.scores(q)], [wd, wb]))

# score-level fusion often beats RRF when one system is clearly stronger
for wd, wb in [(1, 0.1), (1, 0.25), (1, 0.5)]:
    run(f"E1 zfuse d{wd}:b{wb}", lambda q, wd=wd, wb=wb: zfuse([dense.scores(q), bm25.scores(q)], [wd, wb]))

# also try RRF k (smaller k = more weight on the top ranks)
for k in (10, 30, 60):
    run(f"E1 wrrf 3:1 k={k}", lambda q, k=k: wrrf([dense.scores(q), bm25.scores(q)], [3, 1], k=k))
```

Why RRF hurts you: it only uses ranks. BM25 ranking an irrelevant page #1 contributes as much as dense ranking the right page #1. W10 shows this exactly (dense 1, BM25 24, fused 11).

**Decision rule:** if the best fused config doesn't beat dense-only with a CI that excludes 0, ship dense-only. It's simpler, and it removes the BM25 index from the extension.

### E2. Page-level vector (likely the biggest real win)

Vague queries match the *gist* of a page, and a random 180-word chunk rarely carries the gist.

```python
pidx = PageIndex(pages, ids)  # title + description + headings + first 300 words

# page vector alone
run("E2 page-vec only", lambda q: pidx.scores(q))

# score-level blend with chunk-max (both are cosine, so directly comparable)
for a in (0.3, 0.5, 0.7):
    run(f"E2 blend a={a}", lambda q, a=a: a * pidx.scores(q) + (1 - a) * dense.scores(q))

# sweep how much of the page the page-vector sees
for n in (150, 300, 450):
    p2 = PageIndex(pages, ids, n_words=n)
    run(f"E2 page-vec n_words={n}", lambda q, p2=p2: p2.scores(q))
```

Cost: one extra embedding per page (~0.1-0.3 s at your measured speed). Cheap.


### E3. Page aggregation

```python
for agg, kw in [("max", {}), ("topk", {"topk": 2}), ("topk", {"topk": 3}),
                ("max_bonus", {"bonus": 0.01}), ("max_bonus", {"bonus": 0.03})]:
    run(f"E3 agg={agg} {kw}", lambda q, agg=agg, kw=kw: dense.scores(q, agg=agg, **kw))
```
Re-run the best E3 setting *combined with* the best E2 blend. Effects overlap.

### E4. Query cleaning

Vague queries carry meta-language ("I think I read somewhere that...") that pulls the embedding toward "memory" semantics rather than topic.

```python
run("E4 raw", lambda q: dense.scores(q))
run("E4 cleaned", lambda q: dense.scores(clean_query(q)))
```
Also test **without the BGE query prefix** (some short, casual queries do better without it):
```python
dense_np = DenseIndex(pages, query_prefix="")
run("E4 no-prefix", lambda q: dense_np.scores(q))
```
Print 20 before/after strings from `clean_query` and eyeball them. A bad regex can delete real content.

### E5. Chunking sweep (and a cost cap)

```python
for size, ov in [(100, 20), (120, 30), (180, 40), (256, 50), (256, 0)]:
    d = DenseIndex(pages, size=size, overlap=ov)
    run(f"E5 chunk {size}/{ov} (n_chunks={d.n_chunks})", lambda q, d=d: d.scores(q))

# title prefix on/off, and a chunk cap to bound indexing time
d = DenseIndex(pages, title_prefix=False); run("E5 no title prefix", lambda q: d.scores(q))
for cap in (6, 12, 24):
    d = DenseIndex(pages, max_chunks=cap)
    run(f"E5 max_chunks={cap} (n_chunks={d.n_chunks})", lambda q, d=d: d.scores(q))
```

Why the cap matters: at 3.37 chunks/s a 1,500-word page is ~9 chunks = ~3 s. Capping at 12 chunks bounds worst-case page cost (~3.5 s). If the page-vector from E2 carries the gist, a cap often costs almost nothing in quality, and removes the heavy-page jank problem entirely.

Also try heading-aware prefix: prepend the nearest preceding heading to each chunk instead of (or with) the title. Requires keeping heading positions in your extraction; only worth it if E5 shows chunk quality matters.

### E6. BM25 tuning (only if E1 shows BM25 earns a place)

```python
for k1 in (0.9, 1.2, 1.5):
    for b in (0.5, 0.75, 0.9):
        bm = BM25Pages(pages, ids, k1=k1, b=b)
        run(f"E6 bm25 k1={k1} b={b}", lambda q, bm=bm: bm.scores(q))

for tb in (0, 1, 3, 5):
    bm = BM25Pages(pages, ids, title_boost=tb); run(f"E6 title_boost={tb}", lambda q, bm=bm: bm.scores(q))
bm = BM25Pages(pages, ids, stem=False, stop=False); run("E6 no stem/stop", lambda q, bm=bm: bm.scores(q))
```
Then re-run E1 with the best BM25 config. If fusion still doesn't beat dense-only, drop BM25 from the product, or use it only when the query contains a quoted phrase, a number, or a rare token (exact-match intent).

### E7. Other embedding models

Run only after E1-E5. All have ONNX/q8 builds under `Xenova/` for Transformers.js, but **verify the exact repo exists and re-check cosine parity** (section 7) before committing.

```python
MODELS = [
    ("BAAI/bge-small-en-v1.5", "", BGE_QUERY_PREFIX),             # baseline
    ("thenlper/gte-small", "", ""),                               # no prefixes
    ("intfloat/e5-small-v2", "passage: ", "query: "),             # prefixes REQUIRED
    ("BAAI/bge-base-en-v1.5", "", BGE_QUERY_PREFIX),              # ~3x slower in-browser
]
for name, dp, qp in MODELS:
    d = DenseIndex(pages, model=name, doc_prefix=dp, query_prefix=qp)
    pi = PageIndex(pages, ids, model=name, doc_prefix=dp, query_prefix=qp)
    run(f"E7 {name} chunks", lambda q, d=d: d.scores(q))
    run(f"E7 {name} blend 0.5", lambda q, d=d, pi=pi: 0.5 * pi.scores(q) + 0.5 * d.scores(q))
```
Forgetting the E5 prefixes silently wrecks its numbers, so double-check them. A larger model is only worth it if it gives a clear MRR gain *and* you can afford ~3x indexing time (use the chunk cap from E5 to compensate).

### E8. Priors (product-level, can't be tuned on the dev set)

For real use, add a small prior from `visit_count` and recency to the final score: `final = relevance + 0.02*log1p(visits) + recency_decay`. Evaluate it only on your own 15 queries or a few weeks of real use, since the dev set has no notion of "which page did I actually revisit".

Skip for now: cross-encoder reranking (too heavy at your throughput), fine-tuning bge-small (needs real query-page pairs you don't have yet).

---

## 6. Failure analysis (do this alongside, not after)

For every query where the expected page ranks > 5 in your current best config, print:

```python
def explain(q, expected_id, k=5):
    sc_d = dense.scores(q["text"]); sc_b = bm25.scores(q["text"]); sc_p = pidx.scores(q["text"])
    top = np.argsort(-sc_d)[:k]
    e = ids.index(expected_id)
    print(f"\nQ: {q['text']}")
    print(f"expected {expected_id} {pages[expected_id]['title'][:60]!r}: "
          f"dense rank {to_rank(sc_d)[e]+1}, bm25 {to_rank(sc_b)[e]+1}, pagevec {to_rank(sc_p)[e]+1}")
    for i in top:
        print(f"  top: {ids[i]} {pages[ids[i]]['title'][:60]!r}  {sc_d[i]:.3f}")
```

Sort the failures into buckets. Each bucket has a different fix:

| Bucket | Symptom | Fix |
|---|---|---|
| Extraction | Expected text lacks the fact | Fix fetch/boilerplate (section 2.2) |
| Near-duplicate topics | Top results are same-topic pages | Expected; improve with page vector, recency/visit prior |
| Vocabulary mismatch | Query uses different words | Dense should win; consider bigger model |
| Query noise | Filler dominates | E4 cleaning |
| Label noise | Expected page isn't really the best answer | Fix the label; many "misses" are legitimate |

---

## 7. Port to the extension (Transformers.js)

Constraints to keep in mind while tuning: Firefox MV2 worker, WASM, memory, 3.37 chunks/s measured in the integration test env (not in Zen).

### 7.1 Parity check for any quantized model you ship

Reuse your existing 20-text cosine test, run per model. Gate: min cosine >= 0.97 against the Python float reference, **and** re-run your dev eval using the browser-produced vectors on a subset to confirm hit@5 doesn't drop more than 1-2 points. Cosine parity on 20 texts doesn't guarantee ranking parity.

### 7.2 Fusion + blend in TypeScript

```ts
type Scores = Float32Array;

function toRanks(s: Scores): Int32Array {
  const idx = Array.from(s.keys()).sort((a, b) => s[b] - s[a]);
  const r = new Int32Array(s.length);
  idx.forEach((pageIdx, rank) => (r[pageIdx] = rank));
  return r;
}

export function weightedRrf(lists: Scores[], weights: number[], k = 60): Float32Array {
  const fused = new Float32Array(lists[0].length);
  lists.forEach((s, li) => {
    const r = toRanks(s);
    for (let i = 0; i < fused.length; i++) fused[i] += weights[li] / (k + r[i] + 1);
  });
  return fused;
}

// Score-level blend of page-vector and best-chunk cosine (embeddings are L2-normalised)
export function blend(pageSims: Scores, chunkMax: Scores, a = 0.5): Float32Array {
  const out = new Float32Array(pageSims.length);
  for (let i = 0; i < out.length; i++) out[i] = a * pageSims[i] + (1 - a) * chunkMax[i];
  return out;
}
```

Store per page: `pageVec` (384 floats) and chunk vectors (cap at the E5 winner). Quantise stored vectors to int8 if IndexedDB size matters; test that this doesn't move MRR.

### 7.3 Indexing policy to protect jank

- Index in a worker, one page at a time, `requestIdleCallback`-style yielding between pages.
- Embed the **page vector first** (so the page is searchable fast), then chunks up to the cap in the background.
- Skip pages with < 150 words (probably app shells), and re-index on significant content change only.

---

## 8. Decision rules and stopping criteria

1. **Report each experiment as:** config, MRR, hit@5, ms/query, chunks/page.
2. **Adopt a change if** `paired_bootstrap(rr_baseline, rr_new)` gives a 95% CI above 0, *and* the gain holds when you swap which half of the dev queries you tune on. Example:
   ```python
   from lib import paired_bootstrap
   delta, (lo, hi) = paired_bootstrap(base["rr"], new["rr"])
   print(f"dMRR={delta:+.3f}  95% CI [{lo:+.3f}, {hi:+.3f}]")
   ```
3. **Drop a change if** it gains < 0.01 MRR or costs more than ~20% extra indexing time for < 0.03 MRR.
4. **Stop** when two consecutive experiments fail rule 2. Expected end state: dense (maybe + page vector + small BM25 weight), chunk cap, cleaned queries.
5. **Freeze the config**, then run your 15 test queries **once**. If test MRR is far below dev (e.g. 0.8 dev vs 0.4 test), you overfit the dev set. Don't re-tune on the test set; write a fresh batch of test queries instead.

## 9. Final checklist before go/no-go

- [ ] 4 failed pages recovered; extraction audit clean
- [ ] 300+ page corpus including real-history distractors
- [ ] 30 dev + 15 test queries written by you
- [ ] E1-E5 run, best config frozen, CIs logged
- [ ] Browser parity check on the frozen model
- [ ] 15 own queries run once on the frozen config
- [ ] Chrome native history search compared on those same 15 queries (10 min; this decides whether any of the above matters)
- [ ] Explicit go/no-go written in the Stage 0 report

The retrieval work is only worth finishing if the product survives the Chrome comparison. Do that check early; it costs almost nothing and can save the rest of this effort.

# Retrieval Test Fixture (84 sources, 82 mapped queries)

A larger, realistic test set for re-testing retrieval: web articles, Wikipedia pages, PDFs (papers and classic systems papers), YouTube videos, plus three "guard" URLs that must be rejected. Every query is mapped to the page(s) that count as a correct answer. Everything runs locally. Nothing is sent to any AI service.

## Read this first (honest limits)

- **This is a regression and diagnosis fixture, not Stage 0 acceptance evidence.** The queries were written by an AI that knew the pages, not by you from memory. They are lexically easier than real vague queries. Your own 45 from-memory queries (tuning guide, section 3) are still what satisfies the provenance blocker.
- **Many of these pages (Wikipedia, arXiv classics) are likely in the embedding model's training data.** Scores will be flattering compared with your real history. Use this set to compare configs against each other and to find weak categories, not to claim absolute accuracy.
- **URLs were written from memory and not verified.** Some may have moved, block bots, or fail. The fetcher reports failures. Queries whose expected pages failed to fetch are automatically excluded as unscorable, not counted as misses.
- **YouTube items only have title + description** (no transcripts), matching your v1 plan. Queries for them can only be answered from metadata, so expect lower scores there.
- **Hard pairs are intentional.** Several pages cover the same topic (see 2.6), so ranking has to pick the right one.

## 1. Quick start

Run from your tuning folder (where `lib.py` from the tuning guide lives). Copy this file there too.

```bash
python3 - <<'EOF' | tee >(wl-copy)
import re, pathlib
t = pathlib.Path("retrieval-test-fixture.md").read_text()
for m in re.finditer(r"```python\n# file: (\S+)\n(.*?)```", t, re.S):
    pathlib.Path(m.group(1)).write_text("# file: " + m.group(1) + "\n" + m.group(2))
    print("wrote", m.group(1))
EOF
```
```bash
source .venv/bin/activate
pip install requests trafilatura pypdf | tee >(wl-copy)
python fixture_extract.py | tee >(wl-copy)      # tables below -> fixture/manifest.jsonl + queries/fixture.jsonl
python fetch_fixture.py | tee >(wl-copy)        # downloads into corpus/ (about 5-10 min), writes fixture/report.json
python score_by_type.py | tee >(wl-copy)        # dense / bm25 / hybrid, broken down by query type and source kind
```

Tip: point the fixture at its own folders so it doesn't mix with your real corpus. Easiest is a separate directory, e.g. `mkdir fixture-run && cd fixture-run`, copy `lib.py` and this file in, and run the steps there.

## 2. Corpus (sources)

Columns: ID, kind (`web`, `pdf`, `yt`), URL, title and what the page is about. The extractor reads these rows, so keep the format if you edit.

### 2.1 Articles and docs

| ID | Kind | URL | Title and gist |
|---|---|---|---|
| W01 | web | `https://jalammar.github.io/illustrated-transformer/` | The Illustrated Transformer — cartoon diagrams of self-attention, multi-head attention, encoder and decoder stacks |
| W02 | web | `https://lilianweng.github.io/posts/2018-06-24-attention/` | Attention? Attention! — survey of attention variants, seq2seq, pointer networks, neural Turing machines |
| W03 | web | `https://lilianweng.github.io/posts/2023-03-15-prompt-engineering/` | Prompt Engineering — few-shot, chain-of-thought, self-consistency, tree of thoughts |
| W04 | web | `http://karpathy.github.io/2019/04/25/recipe/` | A Recipe for Training Neural Networks — become one with the data, overfit one batch, debugging checklist |
| W05 | web | `http://karpathy.github.io/2015/05/21/rnn-effectiveness/` | The Unreasonable Effectiveness of RNNs — char-level models generating Shakespeare, Linux source, LaTeX |
| W06 | web | `https://karpathy.medium.com/software-2-0-a64152b37c35` | Software 2.0 — neural nets as code written by optimization (may block bots) |
| W07 | web | `http://www.incompleteideas.net/IncIdeas/BitterLesson.html` | The Bitter Lesson — general methods that scale with computation beat hand-built knowledge |
| W08 | web | `https://www.joelonsoftware.com/2002/11/11/the-law-of-leaky-abstractions/` | The Law of Leaky Abstractions — abstractions fail, you need to know what's underneath |
| W09 | web | `https://paulgraham.com/startupideas.html` | How to Get Startup Ideas — notice what's missing in the future you live in |
| W10 | web | `https://paulgraham.com/ds.html` | Do Things that Don't Scale — recruit users manually one by one |
| W11 | web | `https://paulgraham.com/growth.html` | Startup = Growth — growth rate defines a startup, weekly growth targets |
| W12 | web | `https://paulgraham.com/love.html` | How to Do What You Love — choosing work you love over prestige |
| W13 | web | `https://paulgraham.com/words.html` | Writing, Briefly — short list of tips for tight writing |
| W14 | web | `https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API` | Service Worker API — background scripts, offline support, intercepting fetches |
| W15 | web | `https://developer.mozilla.org/en-US/docs/WebAssembly/Concepts` | WebAssembly concepts — stack machine, linear memory, running compiled code in browsers |
| W16 | web | `https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API` | IndexedDB API — client-side structured storage with transactions |
| W17 | web | `https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP` | Content Security Policy — header restricting inline scripts and resource origins |
| W18 | web | `https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions` | Browser extensions (WebExtensions) — manifest, background scripts, content scripts |
| W19 | web | `https://docs.python.org/3/howto/functional.html` | Functional Programming HOWTO — iterators, generators, itertools, functools |
| W20 | web | `https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html` | What Is Ownership? — moves, borrowing, stack vs heap |
| W21 | web | `https://www.rfc-editor.org/rfc/rfc9110` | RFC 9110 HTTP Semantics — methods, status codes, caching semantics (very large page) |
| W22 | web | `https://www.rfc-editor.org/rfc/rfc8446` | RFC 8446 TLS 1.3 — new handshake, removed legacy ciphers, 1-RTT |
| W23 | web | `https://www.rfc-editor.org/rfc/rfc6455` | RFC 6455 The WebSocket Protocol — full-duplex over TCP via HTTP upgrade |
| W24 | web | `https://huggingface.co/docs/transformers/index` | Transformers docs — landing page, supported models, pipelines |

### 2.2 Wikipedia

| ID | Kind | URL | Title and gist |
|---|---|---|---|
| K01 | web | `https://en.wikipedia.org/wiki/Elo_rating_system` | Elo rating system — chess ratings from expected score, K-factor |
| K02 | web | `https://en.wikipedia.org/wiki/Sicilian_Defence` | Sicilian Defence — 1.e4 c5, Najdorf, Dragon variations |
| K03 | web | `https://en.wikipedia.org/wiki/Raft_(algorithm)` | Raft (algorithm) — consensus, leader election, log replication |
| K04 | web | `https://en.wikipedia.org/wiki/Paxos_(computer_science)` | Paxos (computer science) — proposers, acceptors, learners |
| K05 | web | `https://en.wikipedia.org/wiki/Bloom_filter` | Bloom filter — probabilistic set membership, no false negatives |
| K06 | web | `https://en.wikipedia.org/wiki/B-tree` | B-tree — self-balancing tree used by databases and filesystems |
| K07 | web | `https://en.wikipedia.org/wiki/Log-structured_merge-tree` | Log-structured merge-tree — buffered writes merged into sorted files |
| K08 | web | `https://en.wikipedia.org/wiki/Consistent_hashing` | Consistent hashing — adding servers remaps few keys |
| K09 | web | `https://en.wikipedia.org/wiki/CAP_theorem` | CAP theorem — consistency, availability, partition tolerance trade-off |
| K10 | web | `https://en.wikipedia.org/wiki/Federated_learning` | Federated learning — training across devices without centralizing raw data |
| K11 | web | `https://en.wikipedia.org/wiki/Okapi_BM25` | Okapi BM25 — ranking function with term-frequency saturation and length normalization |
| K12 | web | `https://en.wikipedia.org/wiki/Hierarchical_navigable_small_world` | Hierarchical navigable small world — layered graph for approximate nearest neighbours |
| K13 | web | `https://en.wikipedia.org/wiki/Locality-sensitive_hashing` | Locality-sensitive hashing — similar items collide, near-duplicate detection |
| K14 | web | `https://en.wikipedia.org/wiki/Monty_Hall_problem` | Monty Hall problem — three doors, goat, switching probability |
| K15 | web | `https://en.wikipedia.org/wiki/Dunning%E2%80%93Kruger_effect` | Dunning–Kruger effect — low-skill people overestimate their ability |
| K16 | web | `https://en.wikipedia.org/wiki/Antikythera_mechanism` | Antikythera mechanism — ancient Greek gear device from a shipwreck, eclipse prediction |
| K17 | web | `https://en.wikipedia.org/wiki/Voynich_manuscript` | Voynich manuscript — undeciphered medieval book with unknown script |
| K18 | web | `https://en.wikipedia.org/wiki/Tardigrade` | Tardigrade — microscopic animals surviving extreme conditions and space |
| K19 | web | `https://en.wikipedia.org/wiki/Fermi_paradox` | Fermi paradox — high odds of life versus no observed evidence |
| K20 | web | `https://en.wikipedia.org/wiki/Chandrayaan-3` | Chandrayaan-3 — Indian lunar lander and rover near the south pole |
| K21 | web | `https://en.wikipedia.org/wiki/Bengaluru` | Bengaluru — Indian IT hub, formerly nicknamed the Garden City |
| K22 | web | `https://en.wikipedia.org/wiki/Convolutional_neural_network` | Convolutional neural network — convolution and pooling layers, LeNet, AlexNet history |

### 2.3 PDFs

| ID | Kind | URL | Title and gist |
|---|---|---|---|
| P01 | pdf | `https://arxiv.org/pdf/1706.03762.pdf` | Attention Is All You Need — Transformer, no recurrence, machine translation |
| P02 | pdf | `https://arxiv.org/pdf/1810.04805.pdf` | BERT — bidirectional masked language model pretraining |
| P03 | pdf | `https://arxiv.org/pdf/2005.14165.pdf` | Language Models are Few-Shot Learners (GPT-3) — 175B model, in-context learning |
| P04 | pdf | `https://arxiv.org/pdf/2005.11401.pdf` | Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks — retriever plus seq2seq generator |
| P05 | pdf | `https://arxiv.org/pdf/2004.04906.pdf` | Dense Passage Retrieval for Open-Domain QA — dual encoders beat BM25 |
| P06 | pdf | `https://arxiv.org/pdf/2004.12832.pdf` | ColBERT — late interaction, token-level embeddings, MaxSim |
| P07 | pdf | `https://arxiv.org/pdf/1908.10084.pdf` | Sentence-BERT — siamese networks for sentence embeddings compared by cosine |
| P08 | pdf | `https://arxiv.org/pdf/2106.09685.pdf` | LoRA — low-rank adaptation of large language models |
| P09 | pdf | `https://arxiv.org/pdf/2201.11903.pdf` | Chain-of-Thought Prompting Elicits Reasoning in Large Language Models |
| P10 | pdf | `https://arxiv.org/pdf/1512.03385.pdf` | Deep Residual Learning for Image Recognition — ResNet, skip connections |
| P11 | pdf | `https://arxiv.org/pdf/1412.6980.pdf` | Adam — stochastic optimization with adaptive moment estimates |
| P12 | pdf | `https://arxiv.org/pdf/1602.05629.pdf` | Communication-Efficient Learning of Deep Networks from Decentralized Data — FedAvg |
| P13 | pdf | `https://arxiv.org/pdf/1505.04597.pdf` | U-Net — biomedical image segmentation, U-shaped network with skip connections |
| P14 | pdf | `https://arxiv.org/pdf/1711.05225.pdf` | CheXNet — radiologist-level pneumonia detection on chest X-rays |
| P15 | pdf | `https://arxiv.org/pdf/2010.11929.pdf` | An Image is Worth 16x16 Words — Vision Transformer on image patches |
| P16 | pdf | `https://arxiv.org/pdf/2103.00020.pdf` | CLIP — contrastive image-text pretraining, zero-shot classification |
| P17 | pdf | `https://raft.github.io/raft.pdf` | In Search of an Understandable Consensus Algorithm (Raft paper) |
| P18 | pdf | `https://lamport.azurewebsites.net/pubs/paxos-simple.pdf` | Paxos Made Simple — Lamport's plain-language paper |
| P19 | pdf | `https://bitcoin.org/bitcoin.pdf` | Bitcoin: A Peer-to-Peer Electronic Cash System — proof of work, timestamp chain |
| P20 | pdf | `https://static.googleusercontent.com/media/research.google.com/en//archive/mapreduce-osdi04.pdf` | MapReduce — map and reduce programming model on clusters |
| P21 | pdf | `https://static.googleusercontent.com/media/research.google.com/en//archive/gfs-sosp2003.pdf` | The Google File System — chunkservers and a single master |
| P22 | pdf | `https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf` | Dynamo — Amazon's key-value store, vector clocks, sloppy quorum, consistent hashing |
| P23 | pdf | `https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf` | Bigtable — sparse distributed sorted map, tablets, SSTables |
| P24 | pdf | `https://arxiv.org/pdf/1409.0473.pdf` | Neural Machine Translation by Jointly Learning to Align and Translate — first attention for seq2seq |

### 2.4 YouTube (title and description only)

| ID | Kind | URL | Title and gist |
|---|---|---|---|
| Y01 | yt | `https://www.youtube.com/watch?v=aircAruvnKk` | But what is a neural network? (Deep learning chapter 1) — neurons, digit recognition |
| Y02 | yt | `https://www.youtube.com/watch?v=IHZwWFHWa-w` | Gradient descent, how neural networks learn — cost function minimum |
| Y03 | yt | `https://www.youtube.com/watch?v=Ilg3gGewQ5U` | Backpropagation, intuitively — chain rule walkthrough |
| Y04 | yt | `https://www.youtube.com/watch?v=wjZofJX0v4M` | But what is a GPT? Visual intro to transformers |
| Y05 | yt | `https://www.youtube.com/watch?v=eMlx5fFNoYc` | Attention in transformers, step-by-step — queries, keys, values |
| Y06 | yt | `https://www.youtube.com/watch?v=kCc8FmEb1nY` | Let's build GPT: from scratch, in code, spelled out |
| Y07 | yt | `https://www.youtube.com/watch?v=VMj-3S1tku0` | The spelled-out intro to neural networks and backpropagation: building micrograd |
| Y08 | yt | `https://www.youtube.com/watch?v=zduSFxRajkE` | Let's build the GPT Tokenizer — byte pair encoding |
| Y09 | yt | `https://www.youtube.com/watch?v=l8pRSuU81PU` | Let's reproduce GPT-2 (124M) |
| Y10 | yt | `https://www.youtube.com/watch?v=zjkBMFhNj_g` | [1hr Talk] Intro to Large Language Models |
| Y11 | yt | `https://www.youtube.com/watch?v=7xTGNNLPyMI` | Deep Dive into LLMs like ChatGPT — pretraining, post-training, RL |
| Y12 | yt | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` | Rick Astley - Never Gonna Give You Up (official music video; unrelated distractor) |
| Y13 | yt | `https://www.youtube.com/watch?v=jNQXAC9IVRw` | Me at the zoo (tiny title, near-empty description; edge case) |
| Y14 | yt | `https://www.youtube.com/watch?v=9bZkp7q19f0` | PSY - GANGNAM STYLE (unrelated distractor, no query) |

### 2.5 Guard fixtures (must be rejected, never indexed)

| ID | Kind | URL | Title and gist |
|---|---|---|---|
| X01 | guard | `https://httpbin.org/status/403` | Returns HTTP 403, must be rejected |
| X02 | guard | `https://httpbin.org/redirect-to?url=https%3A%2F%2Fexample.com` | Redirects off-site to example.com, must be rejected |
| X03 | guard | `https://arxiv.org/pdf/9999.99999.pdf` | Nonexistent paper, HTTP 404, must be rejected |

### 2.6 Intentional near-duplicate clusters (hard pairs)

- Attention and transformers: W01, W02, P01, P24, Y04, Y05
- Prompting: W03 vs P09
- Consensus: K03 vs P17, K04 vs P18
- Federated learning: K10 vs P12
- Retrieval papers: P04, P05, P06, P07
- Distributed systems: K07/P23, K08/P22, K09, P20, P21
- HTTP-family specs: W21, W22, W23
- Karpathy videos: Y06, Y07, Y08, Y09, Y11 (similar titles and descriptions)

## 3. Queries and expected answers

Columns: query ID, query text (casual, memory-style), correct page ID(s), type. **Several IDs means any of them is a correct answer** (the best-ranked one counts).

Types: **G** gist (half-remembered main point), **D** detail (one specific fact), **V** vague (fuzzy, low detail), **X** wrong-vocabulary (describes the idea in different words than the page uses), **H** hard pair (a similar page competes; the right one must win).

| Query | Text | Expected | Type |
|---|---|---|---|
| Q01 | blog post with cartoon-style diagrams walking through the encoder and decoder stack, step by step | W01 | G |
| Q02 | long survey post covering many attention variants, including pointer networks and neural turing machines | W02 | D |
| Q03 | blog post collecting prompting tricks like self-consistency and tree of thoughts | W03 | H |
| Q04 | checklist for training neural nets that says overfit one batch first and become one with the data | W04 | D |
| Q05 | post where a character-level model generated fake shakespeare and linux kernel code | W05 | D |
| Q06 | essay arguing neural networks are a new kind of software where the optimizer writes the program | W06 | X |
| Q07 | essay saying hand-built human knowledge loses to scaling computation in the long run | W07 | V |
| Q08 | article about how convenient abstractions always break and you still need to know whats underneath | W08 | V |
| Q09 | essay on finding startup ideas by noticing whats missing in the future you already live in | W09 | X |
| Q10 | essay telling founders to manually recruit users one at a time instead of automating | W10 | D |
| Q11 | essay claiming growth rate is the defining feature of a startup, with a target weekly percentage | W11 | D |
| Q12 | essay about choosing work you genuinely love instead of chasing prestige | W12 | V |
| Q13 | short list of tips for tightening writing, cutting words and being concrete | W13 | V |
| Q14 | docs on background scripts that let a site work offline by intercepting network requests | W14 | X |
| Q15 | docs overview of running compiled languages in the browser with a stack machine and linear memory | W15 | X |
| Q16 | browser api for storing large structured data client side using transactions | W16 | X |
| Q17 | http header that blocks inline scripts and limits where a page can load resources from | W17 | X |
| Q18 | mozilla docs about building browser add-ons with a manifest and background scripts | W18 | V |
| Q19 | python guide covering iterators, generators and the functools module | W19 | D |
| Q20 | rust book chapter about moves, borrowing and stack versus heap | W20 | D |
| Q21 | the spec defining GET and POST, status codes and caching semantics | W21 | V |
| Q22 | the document for the newer tls handshake that dropped old ciphers and needs one round trip | W22 | X |
| Q23 | protocol spec for two-way messaging over a single tcp connection started with an http upgrade | W23 | X |
| Q24 | hugging face docs landing page listing supported models and pipelines | W24 | V |
| Q25 | rating system for chess players based on expected score and a k-factor | K01 | D |
| Q26 | chess opening where black answers 1.e4 with c5, with najdorf and dragon variations | K02 | D |
| Q27 | consensus algorithm designed to be easier to understand than paxos, with leader election and log replication | K03, P17 | H |
| Q28 | consensus protocol with proposers, acceptors and learners | K04, P18 | H |
| Q29 | lamports plain-language paper on paxos | P18 | H |
| Q30 | probabilistic structure with no false negatives that says whether an item is possibly in a set | K05 | D |
| Q31 | self-balancing tree used in databases and filesystems with many keys per node | K06 | D |
| Q32 | storage structure that buffers writes in memory then merges sorted files, like leveldb | K07, P23 | H |
| Q33 | hashing trick so adding a server only remaps a small fraction of keys | K08, P22 | H |
| Q34 | you can only pick two out of consistency, availability and partition tolerance | K09 | G |
| Q35 | training a shared model across many devices without sending raw data to a server | K10, P12 | H |
| Q36 | the original paper that averaged model updates from phones, fedavg | P12 | H |
| Q37 | ranking function used by search engines with term frequency saturation and length normalization | K11 | D |
| Q38 | graph-based approximate nearest neighbour search with multiple layers | K12 | D |
| Q39 | hash functions that make similar items collide, used for near-duplicate detection | K13 | D |
| Q40 | the probability puzzle with three doors and a goat | K14 | G |
| Q41 | cognitive bias where people with low skill overestimate how good they are | K15 | G |
| Q42 | ancient greek gear device from a shipwreck that predicted eclipses | K16 | G |
| Q43 | undeciphered medieval book with strange plants and an unknown script | K17 | G |
| Q44 | tiny animal that survives space and extreme conditions | K18 | V |
| Q45 | if aliens are likely then why havent we seen any | K19 | V |
| Q46 | indian moon landing near the south pole with a lander and a rover | K20 | D |
| Q47 | page on the indian city famous for its it industry and an old garden nickname | K21 | V |
| Q48 | neural net type for images using convolution and pooling, with lenet and alexnet history | K22 | D |
| Q49 | paper that dropped recurrence and used only attention, evaluated on translation | P01 | H |
| Q50 | paper on masked language model pretraining that reads text in both directions | P02 | G |
| Q51 | paper showing a huge model can do tasks from a few examples in the prompt | P03 | G |
| Q52 | paper combining a retriever with a seq2seq generator for knowledge-heavy tasks | P04 | G |
| Q53 | dense retrieval for open-domain question answering that beat bm25 using dual encoders | P05 | H |
| Q54 | late interaction retrieval paper with token-level embeddings and maxsim | P06 | H |
| Q55 | siamese bert network for sentence embeddings you compare with cosine similarity | P07 | G |
| Q56 | fine-tuning big models by adding small low-rank matrices instead of updating all weights | P08 | X |
| Q57 | paper showing that writing out reasoning steps in the prompt improves arithmetic and logic | P09 | H |
| Q58 | residual connections that make very deep image networks trainable | P10 | G |
| Q59 | optimizer paper using adaptive estimates of first and second moments | P11 | V |
| Q60 | segmentation network for biomedical images with skip connections shaped like a U | P13 | D |
| Q61 | deep learning for pneumonia detection on chest x-rays at radiologist level | P14 | D |
| Q62 | transformer applied to image patches instead of convolutions | P15 | G |
| Q63 | contrastive training on image text pairs enabling zero-shot classification | P16 | G |
| Q64 | whitepaper for peer-to-peer electronic cash using proof of work | P19 | G |
| Q65 | google paper on a programming model with map and reduce functions across clusters | P20 | G |
| Q66 | distributed file system paper with chunkservers and a single master | P21 | D |
| Q67 | amazon key-value store paper with vector clocks and sloppy quorum | P22 | D |
| Q68 | sparse distributed sorted map storing petabytes using tablets | P23 | D |
| Q69 | paper that first used attention in encoder-decoder translation by jointly aligning and translating | P24 | X |
| Q70 | video introducing neurons and digit recognition with a neural network | Y01 | G |
| Q71 | video explaining how gradient descent finds the minimum of a cost function | Y02 | G |
| Q72 | intuitive explanation of backprop and the chain rule in a video | Y03 | G |
| Q73 | visual video intro to what GPT actually stands for | Y04 | G |
| Q74 | video that walks through attention with queries keys and values step by step | Y05 | H |
| Q75 | coding video building a small gpt from scratch | Y06 | H |
| Q76 | karpathy video building an autograd engine called micrograd | Y07 | H |
| Q77 | video about writing a tokenizer from scratch with byte pair encoding | Y08 | H |
| Q78 | video reproducing the 124M gpt-2 model | Y09 | H |
| Q79 | one hour general audience talk about large language models | Y10 | H |
| Q80 | long deep dive into how llms like chatgpt are trained | Y11 | H |
| Q81 | the rickroll music video | Y12 | G |
| Q82 | old short video of someone at the zoo | Y13 | V |

### 3.1 No-answer queries (calibration only)

Nothing in the corpus answers these. They aren't scored (the extractor ignores them); use them to see how high the top score gets when nothing is right, which helps pick a "no good match" threshold.

| Query | Text |
|---|---|
| N01 | recipe for making a sourdough starter at home |
| N02 | how to change a flat tire on a car |
| N03 | best beaches to visit in thailand |
| N04 | tax rules for freelancers in india |
| N05 | plot summary of season three of a netflix show |

## 4. How to read the results

`score_by_type.py` prints, per system (dense, BM25, hybrid):
- overall hit@1, hit@5, MRR
- the same by **query type** (G, D, V, X, H)
- the same by **source kind** (web, pdf, yt)
- every query where the right page ranked below 5, with its rank

What to look for:
1. **X and V types are the product.** If dense is strong on G/D but weak on X/V, tuning has more work to do. If BM25 only helps on D, that supports dense-heavy fusion.
2. **H (hard pairs)** show whether the right page wins over a near-duplicate. Failures here are ranking problems, not extraction.
3. **By source kind:** weak `pdf` suggests long papers dilute chunk scores (try the page-level vector). Weak `yt` is expected, since only title and description exist.
4. **Compare configs on the same fixture,** using the bootstrap CI from the tuning guide. Don't treat absolute numbers as acceptance.
5. **Check `fixture/report.json` first.** If many pages failed to fetch, scores cover fewer queries than you think. The scorer prints how many queries were scorable.

## 5. Scripts

All scripts are local-only (no AI services). They need `lib.py` from the tuning guide for scoring.

### 5.1 Table extractor

```python
# file: fixture_extract.py
import re, json, pathlib, sys

src = sys.argv[1] if len(sys.argv) > 1 else "retrieval-test-fixture.md"
md = pathlib.Path(src).read_text()
manifest, queries = [], []

for line in md.splitlines():
    if not line.startswith("|"):
        continue
    cells = [c.strip() for c in line.strip().strip("|").split("|")]
    if len(cells) < 4:
        continue
    if re.fullmatch(r"[WKPYX]\d\d", cells[0]):
        manifest.append({
            "id": cells[0],
            "kind": cells[1],
            "url": cells[2].strip("` <>"),
            "title": cells[3].split(" — ")[0].strip(),
        })
    elif re.fullmatch(r"Q\d\d", cells[0]):
        queries.append({
            "id": cells[0],
            "text": cells[1],
            "expected": [x.strip() for x in cells[2].split(",")],
            "type": cells[3],
        })

known = {m["id"] for m in manifest}
for q in queries:
    missing = [e for e in q["expected"] if e not in known]
    assert not missing, f"{q['id']} expects unknown ids {missing}"

pathlib.Path("fixture").mkdir(exist_ok=True)
pathlib.Path("queries").mkdir(exist_ok=True)
pathlib.Path("fixture/manifest.jsonl").write_text("\n".join(json.dumps(m) for m in manifest))
pathlib.Path("queries/fixture.jsonl").write_text("\n".join(json.dumps(q) for q in queries))
print(f"{len(manifest)} sources, {len(queries)} queries")
```

### 5.2 Fetcher

```python
# file: fetch_fixture.py
import io, json, re, time, html, pathlib
from urllib.parse import urlparse
import requests, trafilatura
from pypdf import PdfReader

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0",
      "Accept-Language": "en-US,en;q=0.9"}
OUT = pathlib.Path("corpus"); OUT.mkdir(exist_ok=True)
pathlib.Path("fixture").mkdir(exist_ok=True)

def strip_tags(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()

def og(page, prop):
    m = re.search(r'<meta[^>]+property=["\']og:%s["\'][^>]+content=["\']([^"\']*)' % prop, page)
    return html.unescape(m.group(1)) if m else ""

def headings(page):
    return [strip_tags(h) for h in re.findall(r"<h[1-3][^>]*>(.*?)</h[1-3]>", page, re.S)][:25]

report = {"ok": [], "failed": {}, "guard_pass": [], "guard_fail": []}
items = [json.loads(l) for l in open("fixture/manifest.jsonl")]

for m in items:
    pid, url, kind = m["id"], m["url"], m["kind"]
    try:
        r = requests.get(url, headers=UA, timeout=45, allow_redirects=True)
        if kind == "guard":
            rejected = r.status_code != 200 or urlparse(r.url).netloc != urlparse(url).netloc
            (report["guard_pass"] if rejected else report["guard_fail"]).append(pid)
            continue
        if r.status_code != 200:
            raise ValueError(f"http {r.status_code}")

        if kind == "pdf":
            if not r.content.startswith(b"%PDF"):
                raise ValueError("not a pdf: " + r.headers.get("content-type", ""))
            rd = PdfReader(io.BytesIO(r.content))
            text = "\n".join((p.extract_text() or "") for p in rd.pages)
            if len(text.split()) < 50:
                raise ValueError("no-text pdf")
            meta_title = (rd.metadata.title if rd.metadata and rd.metadata.title else "") or ""
            first_line = next((l.strip() for l in text.splitlines() if l.strip()), "")
            doc = {"title": meta_title.strip() or first_line[:150], "description": "",
                   "headings": [], "text": text}

        elif kind == "yt":
            t, d = og(r.text, "title"), og(r.text, "description")
            if not t:
                raise ValueError("no youtube metadata")
            doc = {"title": t, "description": d, "headings": [], "text": f"{t}. {d}"}

        else:  # web
            text = trafilatura.extract(r.text, favor_recall=True, include_comments=False)
            if not text or len(text.split()) < 30:
                raise ValueError("no extractable text")
            md_ = trafilatura.extract_metadata(r.text)
            title = (md_.title if md_ and md_.title else "") or og(r.text, "title") or m["title"]
            doc = {"title": title, "description": og(r.text, "description"),
                   "headings": headings(r.text), "text": text}

        doc.update({"id": pid, "url": url, "kind": kind})
        (OUT / f"{pid}.json").write_text(json.dumps(doc))
        report["ok"].append(pid)
        print(f"ok   {pid} {len(doc['text'].split()):6d} words  {doc['title'][:60]!r}")
    except Exception as e:
        report["failed"][pid] = str(e)
        print(f"FAIL {pid} {e}")
    time.sleep(0.6)

pathlib.Path("fixture/report.json").write_text(json.dumps(report, indent=2))
print(f"\nok={len(report['ok'])} failed={len(report['failed'])} "
      f"guards passed={len(report['guard_pass'])}/{len(report['guard_pass']) + len(report['guard_fail'])}")
if report["failed"]:
    print("failed ids:", ", ".join(report["failed"]))
```

### 5.3 Scorer with per-type and per-kind breakdown

```python
# file: score_by_type.py
import numpy as np
from lib import *

pages = load_corpus(min_words=10)      # low min_words so short YouTube pages are kept
ids = list(pages)
qs = load_queries("queries/fixture.jsonl")
scorable = [q for q in qs if any(e in pages for e in q["expected"])]
print(f"{len(pages)} pages loaded, {len(scorable)}/{len(qs)} queries scorable")

dense = DenseIndex(pages)
bm = BM25Pages(pages, ids)
systems = {
    "dense":  lambda q: dense.scores(q),
    "bm25":   lambda q: bm.scores(q),
    "hybrid": lambda q: wrrf([dense.scores(q), bm.scores(q)], [1, 1]),
}

def kind_of(q):
    for e in q["expected"]:
        if e in pages:
            return pages[e].get("kind", "?")
    return "?"

for name, fn in systems.items():
    res = evaluate(fn, scorable, ids)
    r = np.array(res["ranks"])
    print(f"\n=== {name}: hit@1={res['hit@1']:.2f} hit@5={res['hit@5']:.2f} "
          f"hit@10={res['hit@10']:.2f} MRR={res['mrr']:.3f} (n={res['n']}) ===")

    for label, keyfn in (("type", lambda q: q["type"]), ("kind", kind_of)):
        for g in sorted({keyfn(q) for q in scorable}):
            idx = [i for i, q in enumerate(scorable) if keyfn(q) == g]
            rr = r[idx]
            print(f"  {label}={g:<4} n={len(rr):2d}  hit@1={np.mean(rr <= 1):.2f}  "
                  f"hit@5={np.mean(rr <= 5):.2f}  MRR={np.mean(1 / rr):.3f}")

    print("  misses (rank > 5):")
    for i, q in enumerate(scorable):
        if r[i] > 5:
            print(f"    [{r[i]:>3}] {q['id']} ({q['type']}) {q['text'][:70]}  -> want {q['expected']}")
```

Run `score_by_type.py` after each tuning change and compare the per-type tables. Use `paired_bootstrap` from `lib.py` on the per-query `rr` lists to check whether a difference is real.

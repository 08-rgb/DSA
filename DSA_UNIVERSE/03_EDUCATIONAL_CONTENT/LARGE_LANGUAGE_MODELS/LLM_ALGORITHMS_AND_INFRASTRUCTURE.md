# LLM Algorithms & AI Infrastructure — Complete Unit (`AI-VEC-HNSW-001` & `AI-ATTN-FLASH-001`)

**Canonical IDs:** `AI-VEC-HNSW-001` (HNSW Vector Search), `AI-ATTN-FLASH-001` (FlashAttention), `AI-LLM-PAGEDATTN-001` (PagedAttention)  
**Route:** `/ai/llm-infrastructure`  
**Prerequisites:** `TOP-MEMORY-HIERARCHY-001`, `DS-SKIPLIST-001`, `DS-GRAPH-001`, `MATH-LINALG-001`  
**Chapter Accent Override:** `--accent-ai` (`#4F46E5` light / `#818CF8` dark — Indigo Tensor)

> **Taxonomy Note:** These topics are *specialized computational & AI systems algorithms* built directly atop classical DSA and systems foundations (Skip Lists, Graphs, External-Memory Tiling, Virtual Memory Paging) — they are not presented as introductory core DSA.

---

## PART A: EDUCATIONAL SPECIFICATION

### Module 1: HNSW — Hierarchical Navigable Small World Graphs (`AI-VEC-HNSW-001`)
- **Opening Mystery:** You have 100 million 1,536-dimensional text embeddings and must find the top-10 closest semantic matches in `< 10 ms`. Exact brute-force cosine scan touches 600 GB of floats; classical KD-trees collapse to $O(N)$ linear scan above ~20 dimensions (*curse of dimensionality*).
- **Guided Discovery (Skip Lists Meet Proximity Graphs):** Recall how a **Skip List (`DS-SKIPLIST-001`)** uses sparse upper express lanes for long-range jumps and dense lower layers for fine-grained search. Malkov & Yashunin (2018, `SRC-PAPER-HNSW-2018`) applied this exact hierarchy to proximity graphs:
  - **Layer $L$ (Top):** Very sparse graph with long-range edges; greedy routing (`ef = 1`) rapidly zooms into the query's neighborhood.
  - **Layer $0$ (Bottom):** Dense graph containing all vectors; dynamic candidate beam search (`efSearch`) collects the top-$K$ approximate nearest neighbors.
  - **Diversity Heuristic (`SELECT-NEIGHBORS-HEURISTIC`):** Rather than connecting a node only to its $M$ closest neighbors (which can trap search inside an isolated cluster), HNSW preferentially retains edges that bridge across clusters.
- **Complexity & Trade-offs:** Empirical $O(\log N)$ query scaling; tunable recall vs. latency via `M`, `efConstruction`, and `efSearch`; high RAM footprint mitigated by **IVF + Product Quantization (IVF-PQ)** in FAISS.

### Module 2: FlashAttention — IO-Aware Exact Attention (`AI-ATTN-FLASH-001`)
- **Primary Paper:** Tri Dao, Daniel Y. Fu, Stefano Ermon, Atri Rudra, Christopher Ré, *"FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness,"* *NeurIPS 2022* (`arXiv:2205.14135`, `SRC-PAPER-FLASHATTN-2022`).
- **The Memory Wall Problem:** Standard scaled dot-product attention $\text{Attention}(Q,K,V) = \text{softmax}(QK^\top / \sqrt{d_k})V$ materializes the $N \times N$ score matrix $S$ and attention matrix $P$ in slow GPU **High-Bandwidth Memory (HBM)**, causing $\Theta(N^2)$ HBM reads/writes and $O(N^2)$ memory footprint.
- **Breakthrough (Classical Cache Tiling + Online Softmax):**
  1. Split $Q, K, V$ into blocks small enough to fit in ultra-fast on-chip **GPU SRAM** (~20 MB on A100 vs. 40–80 GB HBM).
  2. Compute block-wise dot products and **online softmax rescaling** (tracking running row maximum $m_i$ and running normalizer $\ell_i$) without ever writing the $N \times N$ matrix to HBM.
  3. During backward pass, recompute attention blocks on-the-fly in SRAM from stored $(m, \ell)$ statistics instead of storing $P$ in HBM.
- **Verified Published Results (`SRC-PAPER-FLASHATTN-2022`):** Exact mathematical equivalence (zero approximation); $O(N)$ HBM memory; **15% speedup** over MLPerf 1.1 BERT-large record, **3x speedup** on GPT-2 (seq len 1K), **2.4x speedup** on Long-Range Arena, unlocking 16K–64K context lengths.

### Module 3: PagedAttention & vLLM (`AI-LLM-PAGEDATTN-001`)
- **Primary Paper:** Woosuk Kwon et al., *"Efficient Memory Management for Large Language Model Serving with PagedAttention,"* *SOSP 2023* (`arXiv:2309.06180`, `SRC-PAPER-PAGEDATTN-2023`).
- **The OS Connection:** Autoregressive LLM generation grows a sequence's Key-Value (KV) cache dynamically token-by-token. Pre-allocating contiguous GPU memory for `max_seq_len` wasted 60–80% of VRAM via internal/external fragmentation. PagedAttention adapts **1960s OS Virtual Memory Paging**: logical KV blocks map via a **Block Table** to non-contiguous physical GPU memory blocks, enabling near-zero waste and copy-on-write **prefix sharing** across parallel beam/sample responses.

### Module 4: Companion LLM Algorithms Covered
- **Tokenization:** Byte-Pair Encoding (BPE, greedy adjacent-pair merge using priority queue/linked list), WordPiece, Unigram LM (Viterbi DP).
- **Decoding:** Greedy, Beam Search, Top-$k$, Nucleus (Top-$p$), and **Speculative Decoding** (draft-then-verify rejection sampling preserving exact target distribution).
- **Distributed Training & MoE:** Ring All-Reduce collective bandwidth optimality, Data/Tensor/Pipeline parallelism, Mixture-of-Experts Top-$k$ router load balancing.

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Page Layout:** Three tabbed/linked studio cards under the Indigo Tensor theme (`--accent-ai`): (1) **HNSW Multi-Layer Graph Explorer (`VIZ-AI-HNSW-001`)**, (2) **FlashAttention SRAM Tiling Simulator (`VIZ-AI-FLASH-001`)**, and (3) **PagedAttention KV Block Table Visualizer (`VIZ-AI-PAGED-001`)**.
- **Concrete Interactions:**
  - **HNSW Lab:** Learner clicks a 2D query vector; watch greedy descent from sparse Layer 2 → Layer 1 → dense Layer 0 beam search; drag `efSearch` slider to watch real-time **Recall@10 vs. Distance Computations** curve update.
  - **FlashAttention Lab:** Side-by-side HBM Traffic Meter comparing Standard Attention ($\Theta(N^2)$ HBM writes) vs. FlashAttention tiled SRAM blocks ($\Theta(N^2 d^2 M^{-1})$ HBM traffic). Stepping through a block visibly shows the online softmax rescaling factor $e^{m_{\text{old}} - m_{\text{new}}}$ updating the running accumulator.
  - **Prerequisite Bridge Pills:** Explicitly link back to `DS-SKIPLIST-001`, `TOP-MEMORY-HIERARCHY-001`, and `TOP-OS-PAGING-001` so learners see how foundational CS concepts power frontier AI.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for LLM Algorithms and Infrastructure complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

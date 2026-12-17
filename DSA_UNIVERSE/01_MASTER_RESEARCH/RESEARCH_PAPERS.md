# Primary Research Papers Archive

Each entry below records the verified citation, core problem before invention, breakthrough contribution, assumptions/limitations, and modern relevance.

## 1. Classical Graph, Search & Sorting Milestones

### `SRC-PAPER-DIJKSTRA-1959` — Dijkstra's Shortest Path & MST (1959)
- **Citation:** E. W. Dijkstra, *"A Note on Two Problems in Connexion with Graphs,"* *Numerische Mathematik*, Vol. 1, pp. 269–271, 1959. [CWI PDF](https://ir.cwi.nl/pub/9256/9256D.pdf)
- **Problem Before Invention:** Computing minimum spanning trees (Kruskal's 1956 method required sorting all $O(n^2)$ edges in memory) and shortest paths between two nodes in weighted graphs without storing every edge simultaneously.
- **Contribution:** Presented Problem 1 (Prim-Dijkstra MST) and Problem 2 (single-source shortest paths by greedily settling the closest unsettled vertex).
- **Assumptions & Limitations:** Requires **non-negative edge weights**. Fails with negative edges because a settled vertex's distance could later be reduced via a negative-weight detour.
- **Modern Relevance:** Foundation of road navigation (with contraction hierarchies & A*), OSPF network routing, and dependency scheduling.

### `SRC-PAPER-HOARE-1962` — Quicksort (1962)
- **Citation:** C. A. R. Hoare, *"Quicksort,"* *The Computer Journal*, Vol. 5, Issue 1, pp. 10–16, 1962. DOI: `10.1093/comjnl/5.1.10`.
- **Problem Before Invention:** Merge sort required auxiliary storage proportional to $N$, which was prohibitive on early core-memory machines (Hoare worked on an Elliott 803 for machine translation dictionary lookup).
- **Contribution:** In-place divide-and-conquer partitioning using two inward-scanning pointers; expected $O(N \log N)$ comparisons ($2 \ln 2 \approx 1.386$ times the information-theoretic lower bound), explicit discussion of median-of-small-sample pivot selection, and small-subarray cutoffs.
- **Limitations:** $O(N^2)$ worst case on adversarial inputs and unstable ordering; mitigated in modern libraries via IntroSort (C++ `std::sort`) and Dual-Pivot Quicksort (OpenJDK).

### `SRC-PAPER-HART-1968` — A* Heuristic Search (1968)
- **Citation:** P. E. Hart, N. J. Nilsson, B. Raphael, *"A Formal Basis for the Heuristic Determination of Minimum Cost Paths,"* *IEEE Transactions on Systems Science and Cybernetics*, Vol. 4, No. 2, pp. 100–107, July 1968. [Stanford PDF](https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf)
- **Contribution:** Unified Dijkstra's formal optimality with heuristic guidance via $f(n) = g(n) + \hat{h}(n)$. Proved **admissibility** ($\hat{h}(n) \le h(n)$ guarantees optimal path) and **optimality** of node expansions under consistent heuristics.

### `SRC-PAPER-TARJAN-1972` — DFS & Linear Graph Algorithms (1972)
- **Citation:** R. E. Tarjan, *"Depth-First Search and Linear Graph Algorithms,"* *SIAM Journal on Computing*, Vol. 1, No. 2, pp. 146–160, 1972. DOI: `10.1137/0201010`.
- **Contribution:** Formalized DFS palm trees and low-link values to compute **Strongly Connected Components (SCCs)** in directed graphs and **biconnected components / articulation points** in undirected graphs in $O(V + E)$ time.

## 2. Data Structures, Indexing & String Matching

### `SRC-PAPER-BLOOM-1970` — Bloom Filters (1970)
- **Citation:** B. H. Bloom, *"Space/Time Trade-offs in Hash Coding with Allowable Errors,"* *Communications of the ACM*, Vol. 13, No. 7, pp. 422–426, July 1970.
- **Contribution:** Demonstrated that tolerating a tunable false-positive probability (with zero false negatives) allows compact bit-array set membership testing in $O(k)$ time and dramatically less space than storing keys. Ubiquitous in RocksDB/LevelDB SSTable reads, web caches, and networking.

### `SRC-PAPER-BAYER-1972` — B-Trees (1972)
- **Citation:** R. Bayer, E. McCreight, *"Organization and Maintenance of Large Ordered Indexes,"* *Acta Informatica*, Vol. 1, pp. 173–189, 1972.
- **Contribution:** Multi-way balanced search trees sized to disk/storage pages, guaranteeing $\ge 50\%$ storage utilization and $O(\log_k I)$ I/O operations for search, insert, and delete. Direct ancestor of PostgreSQL, MySQL/InnoDB, SQLite, and filesystem indexes.

### `SRC-PAPER-KMP-1977` — Knuth–Morris–Pratt String Matching (1977)
- **Citation:** D. E. Knuth, J. H. Morris, V. R. Pratt, *"Fast Pattern Matching in Strings,"* *SIAM Journal on Computing*, Vol. 6, No. 2, pp. 323–350, June 1977.
- **Contribution:** First deterministic $O(n + m)$ worst-case string-matching algorithm, eliminating text pointer backtracking via a precomputed prefix-function (failure) table.

### `SRC-PAPER-SLEATOR-1985` — Splay Trees (1985)
- **Citation:** D. D. Sleator, R. E. Tarjan, *"Self-Adjusting Binary Search Trees,"* *Journal of the ACM*, Vol. 32, No. 3, pp. 652–686, July 1985.
- **Contribution:** Introduced amortized potential analysis ($\Phi = \sum \log s(x)$) and zig-zig/zig-zag splaying, achieving $O(\log n)$ amortized time without explicit balance bits and proving the Static Optimality and Working-Set theorems.

### `SRC-PAPER-FREDMAN-1987` — Fibonacci Heaps (1987)
- **Citation:** M. L. Fredman, R. E. Tarjan, *"Fibonacci Heaps and Their Uses in Improved Network Optimization Algorithms,"* *Journal of the ACM*, Vol. 34, No. 3, pp. 596–615, July 1987. DOI: `10.1145/28869.28874`.
- **Contribution:** Achieved $O(1)$ amortized `insert`, `meld`, and `decrease-key` and $O(\log n)$ amortized `delete-min`, lowering Dijkstra's theoretical bound to $O(m + n \log n)$. (Note: in practice, cache-friendly binary or $d$-ary heaps frequently outperform Fibonacci heaps due to lower constant factors.)

### `SRC-PAPER-PUGH-1990` — Skip Lists (1990)
- **Citation:** W. Pugh, *"Skip Lists: A Probabilistic Alternative to Balanced Trees,"* *Communications of the ACM*, Vol. 33, No. 6, pp. 668–676, June 1990.
- **Contribution:** Probabilistic multi-level linked lists achieving $O(\log n)$ expected search/insert/delete without complex rebalancing rotations; widely adopted in Redis Sorted Sets (`zskiplist`), LevelDB/RocksDB memtables, and Java `ConcurrentSkipListMap`.

### `SRC-PAPER-FENWICK-1994` — Fenwick Trees / Binary Indexed Trees (1994)
- **Citation:** P. M. Fenwick, *"A New Data Structure for Cumulative Frequency Tables,"* *Software: Practice and Experience*, Vol. 24, No. 3, pp. 327–336, March 1994.
- **Contribution:** Originally invented to accelerate **adaptive arithmetic data compression**, using LSB bit-manipulation (`i & -i`) to maintain prefix sums and point updates in $O(\log n)$ time and $N$ array slots.

## 3. Modern AI, Vector Search & LLM Infrastructure Papers

### `SRC-PAPER-VASWANI-2017` — Transformers & Scaled Dot-Product Attention (2017)
- **Citation:** A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, I. Polosukhin, *"Attention Is All You Need,"* *NeurIPS 2017*, arXiv:1706.03762.
- **Contribution:** Replaced sequential recurrence with parallelizable Multi-Head Self-Attention $\text{Attention}(Q,K,V) = \text{softmax}(QK^\top / \sqrt{d_k})V$, reducing maximum path length between any two sequence positions to $O(1)$ at the cost of $O(N^2 d)$ compute and $O(N^2)$ attention matrix memory.

### `SRC-PAPER-HNSW-2018` — Hierarchical Navigable Small World Graphs (2018)
- **Citation:** Yu. A. Malkov, D. A. Yashunin, *"Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs,"* *IEEE TPAMI*, 2018/2020 (arXiv:1603.09320).
- **Contribution:** Combined the multi-layer skip-list hierarchy with navigable small-world proximity graphs, achieving logarithmic-scaling high-recall Approximate Nearest Neighbor (ANN) search in high-dimensional vector spaces (backbone of FAISS, Qdrant, Milvus, pgvector).

### `SRC-PAPER-FLASHATTN-2022` — FlashAttention (2022)
- **Citation:** T. Dao, D. Y. Fu, S. Ermon, A. Rudra, C. Ré, *"FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness,"* *NeurIPS 2022*, arXiv:2205.14135.
- **Contribution:** Applied classical external-memory / I/O-complexity tiling to GPU SRAM vs. HBM, using online softmax rescaling to compute *exact* attention in $O(N)$ HBM space without materializing the $N \times N$ score matrix — delivering up to $3\times$ training speedup on GPT-2 and unlocking 16K–64K context lengths.

### `SRC-PAPER-PAGEDATTN-2023` — PagedAttention / vLLM (2023)
- **Citation:** W. Kwon et al., *"Efficient Memory Management for Large Language Model Serving with PagedAttention,"* *SOSP 2023*, arXiv:2309.06180.
- **Contribution:** Applied OS virtual memory paging directly to LLM Key-Value (KV) caches, partitioning sequence KV states into non-contiguous fixed-size blocks to eliminate internal/external fragmentation and enable zero-copy prefix sharing during beam search and parallel sampling.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for primary research papers archive. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.

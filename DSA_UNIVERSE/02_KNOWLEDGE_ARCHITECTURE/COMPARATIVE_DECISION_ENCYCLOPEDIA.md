# Comparative Decision Encyclopedia — Choosing the Right Structure or Algorithm

**Purpose:** Engineers rarely need to know only *how* one algorithm works; they need to know **when Strategy A flips to Strategy B** based on workload, hardware hierarchy, memory budget, and update frequency. Below are **10 deep comparative matrices** with explicit decision thresholds.

## 1. Contiguous Array vs. Linked List vs. Chunked List (e.g., Redis `quicklist`)
| Criterion | Dynamic Array (`std::vector`, Python `list`) | Doubly Linked List | Chunked List (`quicklist` / `std::deque`) |
|---|---|---|---|
| Random access $A[i]$ | $O(1)$ | $O(n)$ | $O(1)$ (`deque`) or $O(n/B)$ (`quicklist`) |
| Front/back push-pop | Back $O(1)$ amort.; Front $O(n)$ | Both $O(1)$ | Both $O(1)$ |
| Memory overhead per element | ~0–12.5% slack (CPython) | +16 bytes (two 64-bit pointers) | Amortized $< 1$ byte per element |
| Cache locality | Excellent (sequential L1 prefetch) | Poor (pointer chasing) | High (contiguous blocks of 4–8 KB) |
| **Decision Threshold** | Default choice for >90% of workloads | Only when O(1) splice/delete via persistent node handles is mandatory (e.g., LRU cache) | Large queues/lists needing both fast ends and low RAM fragmentation |

## 2. Hash Table vs. Balanced BST (Red-Black / AVL) vs. Skip List vs. B+ Tree
| Criterion | Hash Table | Red-Black / AVL Tree | Skip List | B+ Tree |
|---|---|---|---|---|
| Point lookup | $O(1)$ expected | $O(\log n)$ worst-case | $O(\log n)$ expected | $O(\log_B n)$ disk I/Os |
| Range query `[L, R]` | $O(n)$ (unsupported) | $O(\log n + k)$ | $O(\log n + k)$ | $O(\log_B n + k/B)$ (linked leaves) |
| Concurrency | Striped/lock-free buckets | Complex rotation locking | Easy lock-free CAS (e.g., Redis ZSET / MemTable) | Latch crabbing / Lehman–Yao link pointers |
| **Decision Threshold** | Exact-key lookup without ordering | In-memory ordered map with strict worst-case latency (Linux EEVDF) | Lock-free concurrent ordered indexes in RAM | Any disk/SSD/page-aligned database index (PostgreSQL, SQLite) |

## 3. B+ Tree vs. LSM-Tree (Log-Structured Merge-Tree)
| Criterion | B+ Tree (PostgreSQL, SQLite, InnoDB) | LSM-Tree (RocksDB, LevelDB, Cassandra) |
|---|---|---|
| Write pattern | Random in-place page updates (write amplification on page split) | Sequential append to WAL + MemTable, background leveled compaction |
| Read pattern | Single root-to-leaf descent (3–4 pages for billions of rows) | Check MemTable + L0..Lk SSTables (mitigated by Bloom filters) |
| Space amplification | ~1.3x–1.5x (page fill factor ~70%) | ~1.1x (leveled compaction) |
| **Decision Threshold** | Read-heavy OLTP, point updates, strong range-scan predictability | Write-heavy ingestion, time-series, telemetry, SSD-friendly sequential writes |

## 4. MergeSort vs. QuickSort/Introsort vs. HeapSort vs. TimSort/Powersort vs. Radix Sort
| Algorithm | Worst Case | Extra Space | Stable? | Best Real-World Niche |
|---|---|---|---|---|
| MergeSort | $\Theta(n \log n)$ | $O(n)$ | Yes | External disk sorting, linked lists, guaranteed stability |
| Introsort (Quick+Heap+Ins) | $\Theta(n \log n)$ | $O(\log n)$ | No | C++ `std::sort` on primitive/in-memory arrays |
| HeapSort | $\Theta(n \log n)$ | $O(1)$ | No | Strict $O(1)$ RAM embedded systems / Introsort fallback |
| TimSort / Powersort | $\Theta(n \log n)$ ($O(n)$ on runs) | $O(n)$ | Yes | Python `list.sort()`, Java object arrays (real-world partially ordered data) |
| LSD Radix Sort | $\Theta(d(n + b))$ | $O(n + b)$ | Yes | Fixed-width 32/64-bit integers, GPU sorting (`CUB`) |

## 5. Dijkstra vs. Bellman–Ford vs. A* vs. BFS vs. Floyd–Warshall
- **Unweighted graph:** Use **BFS** ($O(V+E)$). Never pay heap overhead.
- **Non-negative weights, single source:** Use **Dijkstra** ($O((V+E)\log V)$).
- **Non-negative weights, single source-to-target with geometric/admissible heuristic:** Use **A*** (explores dramatically fewer nodes on road maps and game grids).
- **Negative edge weights or negative-cycle detection:** Use **Bellman–Ford** ($O(VE)$).
- **Dense small graphs ($V \le 500$), all-pairs shortest paths:** Use **Floyd–Warshall** ($O(V^3)$ with tiny cache-friendly constant).

## 6. Segment Tree vs. Fenwick Tree (BIT) vs. Sparse Table
- **Static array (no updates), idempotent query (`min`/`max`/`gcd`):** **Sparse Table** ($O(n \log n)$ build, **$O(1)$** query).
- **Point update + invertible prefix query (`sum`, `xor`):** **Fenwick Tree** ($O(\log n)$ query/update, $1\times n$ memory, ~10 lines of code).
- **Range updates (lazy propagation) or non-invertible monoids (`min`, `max`, subarray max sum):** **Segment Tree** ($O(\log n)$, $2n$–$4n$ memory).

## 7. Exact Vector Search (Flat) vs. IVF-PQ vs. HNSW
- **$N < 50{,}000$ vectors:** Exact brute-force SIMD/GPU scan (`Flat`) gives 100% recall in milliseconds.
- **Strict RAM budget, billions of vectors:** **IVF-PQ** (Product Quantization compresses 1536-dim float32 from 6 KB to ~64 bytes at the cost of recall).
- **Low-latency high-recall ($>95\%$) ANN in RAM:** **HNSW** (Malkov & Yashunin, 2018), $O(\log N)$ navigable small-world graph traversal.

## 8. Bloom Filter vs. HyperLogLog vs. Count-Min Sketch
- **Set membership ("Have I seen $x$?"):** **Bloom Filter** (0 false negatives, $\approx 10$ bits/key for 1% FPR).
- **Cardinality ("How many distinct items?"):** **HyperLogLog** (Flajolet et al., 2007: ~1.5 KB for $>10^9$ distinct keys at ~2% standard error $1.04/\sqrt{m}$).
- **Frequency ("How often did $x$ appear?"):** **Count-Min Sketch** (Cormode & Muthukrishnan, 2005: $w = \lceil e/\epsilon \rceil, d = \lceil \ln(1/\delta) \rceil$, additive error $\le \epsilon \|a\|_1$ with probability $1-\delta$).

## 9. DP Memoization (Top-Down) vs. Tabulation (Bottom-Up)
- **Top-Down Memoization:** Best when the reachable state space is sparse (many states never visited) or topological ordering is awkward; pays recursion stack overhead.
- **Bottom-Up Tabulation:** Best when all states are visited, enables **space compression** (dropping $O(nW)$ to $O(W)$) and sequential cache prefetching.

## 10. Consensus: Raft vs. Paxos vs. Eventual Consistency (CRDTs)
- **Strong linearizable metadata / configuration (etcd, CockroachDB ranges):** **Raft** (Ongaro & Ousterhout, 2014) or Multi-Paxos.
- **Offline-first collaborative editing / multi-region low-latency counters:** **CRDTs** (Conflict-Free Replicated Data Types) trading linearizability for availability under partitions.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

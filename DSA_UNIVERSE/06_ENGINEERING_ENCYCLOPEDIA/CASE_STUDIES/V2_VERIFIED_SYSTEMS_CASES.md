# V2 Verified Systems, Distributed, Learning-Augmented, and Quantum Case Studies

Every case study below cites verified primary documentation or peer-reviewed papers retrieved in V2.

## Case Study 1: RocksDB Leveled Compaction (LSM-Tree in Production)
- **Primary Source:** Meta RocksDB Wiki — Leveled Compaction (`https://github.com/meta/rocksdb/wiki/Leveled-Compaction`).
- **DSA Core:** Combines an in-memory **Skip List (`MemTable`)**, immutable sorted disk files (**SSTables**), per-SSTable **Bloom Filters**, and background **k-way Merge Sort compaction** across exponentially growing levels ($L_0 \to L_1 \to \dots \to L_k$).
- **Key Engineering Trade-off:** Converts random application writes into sequential disk appends (high write throughput), while leveled compaction bounds space amplification to ~1.1x and bounds point-lookup read amplification via non-overlapping key ranges in $L_1\dots L_k$.

## Case Study 2: SQLite `btree.c` (World's Most Deployed Database Engine)
- **Primary Source:** SQLite `btree.c` (`https://github.com/endlesssoftware/sqlite3/blob/master/btree.c`).
- **DSA Core:** Implements both **table B+ trees** (64-bit integer `rowid` keys, payloads strictly in leaves) and **index B-trees** inside a single flat file partitioned into fixed-size pages (default **4,096 bytes**), managed by an atomic rollback-journal or Write-Ahead Log (WAL) pager.

## Case Study 3: Linux Kernel EEVDF CPU Scheduler (Augmented Red-Black Tree)
- **Primary Source:** Linux Kernel Documentation — EEVDF Scheduler (`https://docs.kernel.org/scheduler/sched-eevdf.html`).
- **DSA Core:** Replaced the Completely Fair Scheduler (CFS) in Linux 6.6+ with **Earliest Eligible Virtual Deadline First (EEVDF)**. Runnable tasks are stored in an **augmented Red-Black Tree** ordered by virtual deadline, where each subtree augments the minimum eligible virtual runtime (`min_vruntime`) so the kernel selects the earliest eligible deadline task in **$O(\log N)$** time while guaranteeing latency fairness for interactive threads.

## Case Study 4: Raft Consensus Algorithm (Replicated State Machines)
- **Primary Source:** D. Ongaro & J. Ousterhout (2014), *"In Search of an Understandable Consensus Algorithm,"* *USENIX ATC 2014*, pp. 305–319 (`https://www.usenix.org/conference/atc14/technical-sessions/presentation/ongaro`).
- **DSA Core:** Decomposes distributed consensus into **Leader Election** (randomized election timeouts + monotonic term numbers), **Log Replication** (append-only indexed log with prefix-matching invariant), and **Safety** (a leader must hold all committed entries). Powers `etcd` (Kubernetes control plane), CockroachDB, and TiKV.

## Case Study 5: Algorithms with Machine-Learned Advice (Beyond Worst-Case Analysis)
- **Primary Source:** T. Lykouris & S. Vassilvitskii (2018/2020), *"Competitive Caching with Machine Learned Advice,"* *ICML 2018* (`https://arxiv.org/abs/1802.05399`).
- **DSA Core:** Bridges classical online algorithms (e.g., LRU/Marker paging) with ML predictors via two formal guarantees: **Consistency** (approaches optimal $O(1)$-competitive performance when ML predictions are accurate) and **Robustness** (never degrades worse than classical $O(\log k)$ competitive ratio even if predictions are adversarially wrong).

## Case Study 6: Quantum Algorithmic Benchmarks — Grover (1996) & Shor (1997)
- **Primary Sources:**
  - L. K. Grover (1996), *28th STOC* (`https://arxiv.org/abs/quant-ph/9605043`): Unstructured search over $N$ items in **$O(\sqrt{N})$** oracle queries via amplitude amplification (provably optimal quadratic speedup—not exponential!).
  - P. W. Shor (1997), *SIAM J. Comput.* 26(5) (`https://fab.cba.mit.edu/classes/862.19/notes/computation/Shor-1999.pdf`): Integer factorization in **$O((\log N)^3)$** quantum gates via Quantum Fourier Transform period-finding, motivating NIST post-quantum lattice cryptography (ML-KEM / ML-DSA).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

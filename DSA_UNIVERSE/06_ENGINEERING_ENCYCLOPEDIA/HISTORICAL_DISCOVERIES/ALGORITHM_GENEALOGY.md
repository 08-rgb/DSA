# Algorithm Genealogy — How Computational Ideas Evolved Across Decades

**Purpose:** Algorithms do not appear out of thin air; each breakthrough solves a bottleneck left behind by an earlier generation of hardware or theory. This genealogy maps **5 major evolutionary lineages** for the DSA Universe interactive timeline and museum view.

## Lineage 1: From Comparison Sorting to Hardware-Aware & Entropy-Optimal Sorting (1945–2026)
`von Neumann Merge Sort (1945)` $\to$ `Hoare QuickSort (1962)` & `Williams HeapSort (1964)` $\to$ `Musser Introsort (1997)` (bounding QuickSort recursion via HeapSort) $\to$ `Tim Peters TimSort (2002)` (exploiting real-world runs) $\to$ `Yaroslavskiy Dual-Pivot QuickSort (2009)` (cache-friendly 3-way partitioning) $\to$ `Munro & Wild Powersort (2018 / CPython 3.11+)` (entropy-optimal run merging).

## Lineage 2: From In-Memory Trees to Disk Pages, SSD Compaction, and Concurrent B-Trees (1962–2026)
`AVL Tree (1962)` $\to$ `Bayer & McCreight B-Tree (1972)` (wide fan-out for disk blocks) $\to$ `Guibas & Sedgewick Red-Black Tree (1978)` (bounded rotations for RAM/kernels) $\to$ `Lehman & Yao B-Link Tree (1981)` (lock-free concurrent splits in PostgreSQL) $\to$ `Pugh Skip List (1990)` (randomized lock-free ordered index) $\to$ `O'Neil et al. LSM-Tree (1996)` $\to$ `RocksDB Leveled Compaction` (sequential SSD write optimization).

## Lineage 3: From Classical Shortest Paths to Guided AI Search and Graph Neural Retrieval (1956–2026)
`Bellman–Ford (1956–58)` $\to$ `Dijkstra (1959)` (greedy relaxation on non-negative weights) $\to$ `Hart, Nilsson, Raphael A* (1968)` (admissible heuristic guidance) $\to$ `Fredman & Tarjan Fibonacci Heap (1987)` ($O(E + V\log V)$ theoretical peak) $\to$ `Contraction Hierarchies (2008)` (millisecond continental road routing) $\to$ `Malkov & Yashunin HNSW (2018)` (navigable small-world graphs for billion-scale AI vector search).

## Lineage 4: From Exact Hash Tables to Sub-Linear Streaming & Learned Algorithms (1953–2026)
`Hash Tables (1953)` $\to$ `Bloom Filter (1970)` (bit-array membership) $\to$ `Count-Min Sketch (2005)` (frequency streams) $\to$ `HyperLogLog (2007)` (1.5 KB billion-scale cardinality) $\to$ `SwissTable (2017)` (SIMD parallel metadata probing) $\to$ `Lykouris & Vassilvitskii Algorithms with Predictions (2018)` (augmenting caching/indexes with ML advice while preserving worst-case robustness).

## Lineage 5: From Matrix Multiplication to IO-Aware GPU & Speculative LLM Inference (2017–2026)
`Vaswani et al. Transformer Attention (2017)` ($O(N^2)$ HBM bottleneck) $\to$ `Dao et al. FlashAttention (2022)` (IO-aware SRAM tiling + online softmax) $\to$ `Kwon et al. PagedAttention / vLLM (2023)` (OS virtual-memory paging applied to KV caches) $\to$ `Leviathan et al. Speculative Decoding (2023)` (exact rejection sampling to turn memory-bound decoding into parallel verification).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

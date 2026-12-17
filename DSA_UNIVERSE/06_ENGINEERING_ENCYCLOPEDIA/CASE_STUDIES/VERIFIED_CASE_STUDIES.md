# Verified Production Engineering Case Studies

Every case study below carries an explicit evidence tier and verified primary source URL.

1. **`CASE-REDIS-QUICKLIST-001` — Redis Quicklist (`src/quicklist.c`):** `verified_implementation`. Doubly linked list of compact `listpack` blocks (migrated from `ziplist` to remove cascading updates), default 8 KB safety limit (`SIZE_SAFETY_LIMIT 8192`), optional LZF interior compression. Source: https://github.com/redis/redis/blob/unstable/src/quicklist.c.
2. **`CASE-CPYTHON-LIST-001` — CPython `list` (`Objects/listobject.c`):** `verified_implementation`. Contiguous `PyObject*` array with ~1.125x geometric over-allocation `(s + (s >> 3) + 6) & ~3` balancing amortized $O(1)$ append against memory waste across millions of small lists. Source: https://github.com/python/cpython/blob/main/Objects/listobject.c.
3. **`CASE-TIMSORT-001` — CPython & OpenJDK TimSort (`Objects/listsort.txt`):** `verified_implementation` + `documented_decision`. Adaptive stable natural mergesort detecting ascending/descending runs, galloping merges, and modern Powersort merge-tree balancing. Source: https://github.com/python/cpython/blob/main/Objects/listsort.txt.
4. **`CASE-OPENJDK-SORT-001` — OpenJDK `Arrays.sort`:** `verified_implementation`. Dual-Pivot Quicksort + insertion/counting-sort cutoffs for primitives; TimSort for `Object[]` where stability is required. Source: https://docs.oracle.com/javase/8/docs/api/java/util/Arrays.html.
5. **`CASE-PG-NBTREE-001` — PostgreSQL Concurrent B-Link Tree (`nbtree`):** `verified_implementation`. Implements Lehman & Yao (1981) high keys + right-sibling pointers plus Lanin & Shasha (1986) deletion, supporting concurrent page splits and WAL crash recovery. PostgreSQL 17.4 uses short-lived page-level read locks on shared buffers during B-tree scans. Source: https://raw.githubusercontent.com/postgres/postgres/REL_17_4/src/backend/access/nbtree/README (SRC-PG-NBTREE-174).
6. **`CASE-GIT-MYERS-001` — Git Diff (`xdiff/xdiffi.c`):** `verified_implementation`. Uses Myers' $O((N+M)D)$ diff and Histogram diff to compute fast, readable source-code patches without $O(NM)$ DP tables. Source: https://github.com/git/git/blob/master/xdiff/xdiffi.c.
7. **`CASE-FLASHATTN-001` — FlashAttention (Dao et al., 2022):** `verified_implementation`. IO-aware SRAM tiling + online softmax rescaling computing exact Transformer attention in $O(N)$ HBM memory with up to $3\times$ GPT-2 speedup. Source: https://arxiv.org/abs/2205.14135.
8. **`CASE-VLLM-PAGED-001` — vLLM PagedAttention (Kwon et al., 2023):** `verified_implementation`. Virtual-memory block tables for LLM KV caches removing the need for each sequence to occupy a contiguous KV region and supporting block sharing in applicable cases. Source: https://arxiv.org/abs/2309.06180.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for verified engineering case studies. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

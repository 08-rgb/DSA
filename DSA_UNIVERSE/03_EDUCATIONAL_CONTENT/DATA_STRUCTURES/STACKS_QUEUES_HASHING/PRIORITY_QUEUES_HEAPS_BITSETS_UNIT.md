# Priority Queues, $d$-ary Heaps, Bitsets, Sets, and Maps

**Canonical ID:** `DS-HEAP-BITSET-001` | **Phase:** B | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Guided Discovery: Why 4-ary Heaps Beat Binary Heaps on Modern CPUs
In a binary heap ($d=2$), sifting down checks 2 children per level across $\log_2 n$ levels. On modern x86/ARM CPUs, a single 64-byte cache line holds **8 to 16 keys**. In a **4-ary heap ($d=4$)**:
- Tree height is **cut in half** ($\log_4 n = \frac{1}{2}\log_2 n$), cutting upward `push` and `decrease-key` swaps by 50%.
- All 4 children of node $i$ (`4i+1 .. 4i+4`) usually sit on the **same L1 cache line**, so scanning 4 children triggers only 1 cache miss instead of 2 levels of misses!
- **Real Engineering Proof:** Both **PostgreSQL**, **Linux kernel**, and **OSRM** (Open Source Routing Machine) benchmarked 4-ary heaps outperforming binary heaps and Fibonacci heaps for Dijkstra priority queues.

## 2. Bitsets (`std::bitset`, Roaring Bitmaps) — 64x Word-Level Parallelism
Instead of storing booleans as 1 byte each (`bool[N]`), a **Bitset** packs 64 booleans into a single `uint64_t` CPU register:
- **8x Memory Compression** + **64x Faster Set Operations:** Set intersection (`A & B`), union (`A | B`), and difference (`A & ~B`) execute 64 elements per single CPU clock cycle using hardware `AND`/`OR`/`POPCNT` instructions!
- **Roaring Bitmaps (Chambi et al., 2016 — Apache Lucene, Spark, ClickHouse, Druid):** Splits 32-bit integers into 16-bit chunks, storing sparse chunks as sorted `uint16` arrays, dense chunks as 8 KB bitsets, and contiguous runs as RLE intervals—combining bitset speed with sparse compression.

## 3. Sets, Maps, and Language API Matrix
| Concept | Python | C++ STL | Rust `std::collections` | Java |
|---|---|---|---|---|
| Unordered Map | `dict` (compact open-addr, preserves insertion order) | `std::unordered_map` (chaining) | `HashMap` (SwissTable / `hashbrown`) | `HashMap` (chaining + RB-tree bucket $\ge 8$) |
| Ordered Map | `bisect` / `sortedcontainers` | `std::map` (Red-Black Tree) | `BTreeMap` (B-Tree, $B=6$, cache-friendly!) | `TreeMap` (Red-Black Tree) |
| Priority Queue | `heapq` (min-heap) | `std::priority_queue` (max-heap) | `BinaryHeap` (max-heap) | `PriorityQueue` (min-heap) |

## 4. Curated Problem & Verified Solution: Subset-Sum Reachability via Bitset Shift
- **Problem (CSES / Competitive Classic):** Given $n$ positive weights summing to $S \le 10^5$, determine all reachable subset sums.
- **Naive DP:** $O(nS)$ inner loop.
- **Bitset Optimization ($O(nS / 64)$):** Start with `dp = 1` (bit 0 set). For each weight $w$, execute `dp |= (dp << w)`. In Python arbitrary-precision integers (or C++ `std::bitset`), bit $s$ is 1 iff sum $s$ is reachable! (`verified_executed` in `test_23_dary_heap_and_bitset_dp`).
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Uses shared DSA Universe reading shell (`--surface-canvas`, `--font-serif-body`, `--font-mono-code`), left collapsible section outline, top sticky breadcrumb + instant `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; progressive hint reveal buttons (`Hint 1 -> Hint 2 -> Full Solution`) preventing accidental spoilers.
- **Visuals & Micro-Interactions:** Interactive inline SVG diagrams with play/pause/step controls, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira") highlighting pitfalls, KaTeX math panels with hover-to-define variable tooltips, and syntax-highlighted multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop ($\ge 1280\text{px}$), 2-column tablet ($768\text{--}1279\text{px}$), single-column stacked mobile ($< 768\text{px}$); full light/dark design tokens; WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, skeleton loaders, and graceful offline error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

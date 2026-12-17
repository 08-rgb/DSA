# TimSort and Powersort — Adaptive Sorting for Real-World Data

**Canonical ID:** `alg.timsort` | **Maturity Level:** Level 7 (Primary-source verified; Python `sorted()` uses Powersort-TimSort in CPython 3.11+)  
**Primary Source:** Tim Peters / CPython `Objects/listsort.txt` (`https://github.com/python/cpython/blob/main/Objects/listsort.txt`).

## 1. Why Real-World Data Is Rarely Random
Textbook benchmarks often test uniform random permutations. Production data—appended logs, time-series events, merged database tables, UI lists sorted by one column and re-sorted by another—is packed with **pre-existing ascending or descending runs**. Tim Peters designed TimSort (2002) for Python to exploit these natural runs while retaining worst-case $O(n \log n)$ stability.

## 2. Core Mechanics of TimSort
1. **Natural Run Detection:** Scan for maximal ascending or strictly descending runs (reversing descending runs in-place to preserve stability).
2. **Minimum Run Length (`minrun`):** If a natural run is shorter than `minrun` (chosen in $[32, 64]$ so $n / \text{minrun}$ is close to a power of 2), extend it using **Binary Insertion Sort** (fast in L1 cache).
3. **Galloping Merge:** When merging two runs, if one run wins `MIN_GALLOP` (initially 7) consecutive comparisons, switch from linear comparison to **exponential search ("galloping")** to jump over whole blocks in $O(\log k)$ comparisons.
4. **Adaptive Merge Policy — From TimSort Stack Invariants to Powersort (CPython 3.11+):**
   - Original TimSort maintained a run stack invariant ($|Z| > |Y| + |X|$ and $|Y| > |X|$); a subtle bug in the original stack bound was later discovered via formal verification (KeY verifier, 2015) and patched.
   - CPython 3.11 replaced the heuristic stack rule with **Powersort** (Munro & Wild, 2018), which computes an exact "node power" between adjacent runs to guarantee nearly optimal merge-tree cost matching the entropy of run lengths.

## 3. Complexity & Adoption
- **Best Case (already sorted / reverse sorted):** $\Theta(n)$ with $n - 1$ comparisons!
- **Worst Case:** $\Theta(n \log n)$, stable, $O(n)$ auxiliary memory.
- **Production Users:** CPython `list.sort()` / `sorted()`, OpenJDK `Arrays.sort(Object[])`, Android, V8/Chromium (adapted), Rust `slice::sort` (drift-sort / TimSort lineage).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

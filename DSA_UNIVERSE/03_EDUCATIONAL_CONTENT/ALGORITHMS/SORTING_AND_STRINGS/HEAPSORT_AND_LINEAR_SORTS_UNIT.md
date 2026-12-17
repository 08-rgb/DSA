# HeapSort, Counting Sort, and Radix Sort — In-Place Guarantees and Breaking $\Omega(n \log n)$

**Canonical IDs:** `alg.heapsort`, `alg.counting_sort`, `alg.radix_sort` | **Maturity Level:** Level 8 (`verified_executed` in `test_09_binary_min_heap` & `test_11_sorting_suite`)  
**Primary Source:** J. W. J. Williams (1964), *"Algorithm 232: Heapsort,"* *CACM* 7(6):347–348 (`https://www.semanticscholar.org/paper/Algorithm-232%3A-Heapsort-Williams/43dfcf1b9399c995c5d7c46a39f1367304de048f`).

## 1. HeapSort — Strict $O(1)$ Space & $O(n \log n)$ Worst-Case
HeapSort transforms an array into a binary max-heap in-place via **Floyd's bottom-up heapify** in $\Theta(n)$ time, then repeatedly swaps the root (`a[0]`, the maximum) with the last unsorted slot and sifts down in $O(\log n)$ time.
- **Why HeapSort loses to QuickSort on average despite identical $O(n \log n)$:** Sifting down jumps between indices $i \to 2i+1 \to 4i+3$, striding across cache lines with poor spatial locality, whereas QuickSort scans contiguously.
- **Why HeapSort is indispensable:** Strict $O(1)$ auxiliary memory and zero quadratic worst case make it the safety fallback inside C++ Introsort and real-time embedded kernels.

## 2. How Counting Sort & Radix Sort Beat the $\Omega(n \log n)$ Lower Bound
The decision-tree lower bound $\Omega(n \log n)$ applies **strictly to comparison-based sorts** that extract at most 1 bit of information per comparison (`a < b`). Non-comparison sorts inspect the **value or digit representation** directly:
- **Counting Sort ($\Theta(n + k)$ time, $\Theta(k)$ space):** Counts frequency of integer keys in $[0, k]$ and computes prefix sums to place each item directly into its final stable slot. Breaks down when $k \gg n$ (e.g., sorting 1,000 arbitrary 64-bit timestamps).
- **LSD Radix Sort ($\Theta(d(n + b))$ time):** Sorts fixed-width integers digit-by-digit from least significant to most significant using a **stable** bucket/counting pass per digit in base $b$ (typically $b = 256$ = 1 byte per pass, so 32-bit integers take only 4 passes and 64-bit integers take 8 passes).
  - **Why stability is mathematically mandatory in LSD Radix Sort:** When pass $k+1$ encounters two keys with the same $(k+1)$-th digit, stability preserves the exact ordering established by passes $1\dots k$.
- **Engineering Impact:** GPU libraries (NVIDIA `CUB::DeviceRadixSort`) sort hundreds of millions of 32-bit keys per second using parallel radix passes because byte-level histograms map cleanly to GPU shared memory without branch-divergent comparisons.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

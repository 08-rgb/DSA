# QuickSort — Partitioning, Randomization, 3-Way Dutch Flag, and Introsort

**Canonical ID:** `alg.quicksort` | **Maturity Level:** Level 8 (`verified_executed` in `test_11_sorting_suite`)  
**Primary Source:** C. A. R. Hoare (1962), *"Quicksort,"* *The Computer Journal* 5(1):10–16 (`https://academic.oup.com/comjnl/article-abstract/5/1/10/395338`).

## 1. Core Idea: Work Before Recursion
Whereas Merge Sort divides trivially ($O(1)$) and does all real work during the merge ($O(n)$), QuickSort does all real work **before** recursing via **in-place partitioning**: pick a pivot $p$, rearrange elements so all elements $< p$ sit to the left and $> p$ sit to the right, then recursively sort both sides—no merge step needed.

## 2. Partitioning Schemes Compared
1. **Lomuto Partition (Single-Pass, Simple):** Scans `j` from `lo` to `hi-1`. Easy to teach, but performs ~3x more swaps than Hoare and degrades to $\Theta(n^2)$ on all-equal arrays.
2. **Hoare Partition (Two-Pointer Inward Scan):** Scans `i` rightward and `j` leftward, swapping inverted pairs. Fewer swaps and much better cache efficiency.
3. **3-Way Dutch National Flag Partition (Dijkstra / Bentley–McIlroy):** Maintains three bands: `[lo..lt-1] < p`, `[lt..gt] == p`, `[gt+1..hi] > p`. Drops arrays with $k$ distinct keys to **$O(n \log k)$**—linear $O(n)$ when all keys are equal!

```python
def quicksort_3way(arr: list[int], rng) -> list[int]:
    a = list(arr)
    def _sort(lo: int, hi: int) -> None:
        if lo >= hi:
            return
        pivot = a[rng.randint(lo, hi)]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
            elif a[i] > pivot:
                a[i], a[gt] = a[gt], a[i]; gt -= 1
            else:
                i += 1
        _sort(lo, lt - 1)
        _sort(gt + 1, hi)
    _sort(0, len(a) - 1)
    return a
```
- **Verification Status:** `verified_executed` (`test_11_sorting_suite`).

## 3. Exact Expected Comparisons Proof
By Linearity of Expectation (see `PROOF_ENCYCLOPEDIA.md`), choosing a uniformly random pivot gives:
$$\mathbb{E}[C_n] = 2(n+1)H_n - 4n \approx 1.386\, n \log_2 n.$$
Worst case remains $\Theta(n^2)$ if an adversary forces unbalanced splits on a deterministic pivot.

## 4. Production Engineering Evolution
- **Introsort (Musser, 1997 — C++ `std::sort`):** Starts with QuickSort (median-of-3 pivot), switches to **HeapSort** if recursion depth exceeds $2\lfloor \log_2 n \rfloor$ (guaranteeing $O(n \log n)$ worst-case), and finishes subarrays of size $\le 16$ with **Insertion Sort**.
- **Dual-Pivot Quicksort (Yaroslavskiy / Bentley / Bloch — OpenJDK `Arrays.sort` for primitives):** Partitions into 3 regions using two pivots $p_1 \le p_2$, reducing cache misses on modern CPUs (`https://docs.oracle.com/javase/8/docs/api/java/util/Arrays.html`).
- **Quickselect ($O(n)$ expected):** Recursing into only *one* partition finds the $k$-th order statistic (median, top-$k$) in expected linear time $T(n) \le T(3n/4) + O(n) = O(n)$.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

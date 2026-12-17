# Merge Sort — Divide-and-Conquer Stability and External Memory Dominance

**Canonical ID:** `alg.merge_sort` | **Maturity Level:** Level 8 (`verified_executed` in `test_11_sorting_suite`)  
**Historical Attribution:** John von Neumann (1945, EDVAC report).

## 1. Intuition & First-Principles Motivation
Imagine sorting a stack of 10,000 railway reservation slips by PNR number. Sorting all 10,000 at once by scanning repeatedly takes ~50 million comparisons. Instead, split the stack in half, hand each half to a colleague, and once both halves return sorted, **merge** them in a single linear pass by repeatedly taking the smaller top slip. Because merging two sorted halves of total size $n$ takes $\Theta(n)$ work and the recursion tree has depth $\lceil \log_2 n \rceil$, total work drops to $\Theta(n \log n)$ **guaranteed on every input**.

## 2. Formal Algorithm & Stability Invariant
```python
def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:   # '<=' preserves stability!
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out
```
- **Stability Invariant:** Using `<=` (not `<`) ensures that when `left[i] == right[j]`, the element from the left subarray—which appeared earlier in the original array—is emitted first. Breaking this single character destroys stability.
- **Verification Status:** `verified_executed` (`test_11_sorting_suite`, 30 randomized arrays including empty, singleton, and heavy-duplicate inputs).

## 3. Recurrence & Complexity Proof
$$T(n) = 2T(n/2) + \Theta(n) \implies T(n) = \Theta(n \log n) \quad \text{(Master Theorem Case 2: } c_{\text{crit}} = \log_2 2 = 1\text{)}.$$
- **Worst / Average / Best Time:** $\Theta(n \log n)$ (for standard top-down Merge Sort; natural merge variants achieve $O(n)$ on already-sorted runs).
- **Auxiliary Space:** $\Theta(n)$ for arrays; $\Theta(\log n)$ recursion stack (and $O(1)$ extra node memory) for linked lists.

## 4. Variants & Engineering Applications
- **Bottom-Up Iterative Merge Sort:** Eliminates recursion stack by merging runs of width $1, 2, 4, 8, \dots$.
- **External $k$-Way Merge Sort:** The backbone of sorting terabytes of data in PostgreSQL, Apache Spark, and Hadoop MapReduce when data exceeds RAM. Sorted chunks ("runs") are written to SSD/disk and merged via a $k$-way min-heap to minimize random disk seeks.
- **Inversion Counting:** During the merge step, whenever `right[j] < left[i]`, `right[j]` forms an inversion with every remaining element `left[i:]` (adding `len(left) - i` inversions in $O(n \log n)$ total time).

## 5. Guided Discovery & Interactive Visualization Spec
- **Visualizer:** Split-and-Merge Tree Animator + Auxiliary Buffer View. Highlight the `<=` stability tie-breaker using `(key, original_index)` colored badges so learners immediately see equal keys preserve relative order.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

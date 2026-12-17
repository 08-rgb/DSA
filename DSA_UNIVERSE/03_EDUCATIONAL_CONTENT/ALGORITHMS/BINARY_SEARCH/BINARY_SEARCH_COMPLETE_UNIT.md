# Binary Search — Complete Educational & Website Specification (`ALG-SEARCH-BINARY-001`)

**Canonical ID:** `ALG-SEARCH-BINARY-001` | **Route:** `/algorithms/binary-search`  
**Prerequisites:** `DS-ARRAY-001`, `MATH-ASYMPTOTIC-001`, `MATH-LOGARITHM-001`  
**Chapter Accent Override:** `--accent-search` (`#7C3AED` light / `#A78BFA` dark — Violet Prism)

---

## PART A: EDUCATIONAL SPECIFICATION

### 1. Mandatory Guided Discovery Journey (Name Revealed Last!)
- **Problem & Constraints:** Given sorted dates/numbers `[4, 12, 19, 25, 36, 48, 59, 72, 84, 96]` ($n=10$), find target `72`.
- **Stage 1 (Naive Linear Scan):** Check left-to-right: 8 comparisons to reach `72`, $n$ comparisons in worst case. On $10^9$ records, linear scan takes $10^9$ probes.
- **Stage 2 (Exploit the Order Invariant):** Ask the learner: *"If you inspect the middle element (`36`) and see `36 < 72`, what can you guarantee about `[4, 12, 19, 25, 36]`?"* Every element to the left is $\le 36 < 72$, so half the search space vanishes in **one comparison**.
- **Stage 3 (Repeat & Count):** Remaining space `[48, 59, 72, 84, 96]` → midpoint is `72` → found in **2 comparisons**!
- **Stage 4 (Generalization & Formal Reveal):** After $k$ comparisons, at most $\lfloor n / 2^k \rfloor$ elements remain. Setting $n / 2^k < 1 \implies k = \lfloor \log_2 n \rfloor + 1 = O(\log n)$. For $n = 10^9$, at most **30 comparisons**. Reveal: **Binary Search**.

### 2. Generalization: Binary Search on Monotonic Predicates (`ALG-SEARCH-BINARY-PREDICATE-001`)
Binary search does not require an array at all — only a **monotonic boolean predicate** $P: [L, R] \to \{\text{False}, \text{True}\}$ where $\text{False} \dots \text{False}, \text{True} \dots \text{True}$. Finding the first `True` (lower bound) powers "Binary Search on the Answer" (minimizing maximum load, shipping capacity, painter's partition).

### 3. Loop Invariant Proof & Classic Bugs
- **Half-Open Invariant `[lo, hi)`:** Maintain `lo < hi` such that `P(x) == False` for all $x < lo$ and `P(x) == True` for all $x \ge hi$. Midpoint `mid = lo + (hi - lo) // 2` (prevents 32-bit signed overflow `(lo + hi) / 2` documented in Joshua Bloch's famous 2006 Google Research blog post on Java's `Arrays.binarySearch`).
- **Termination:** Since `lo < hi`, `lo <= mid < hi`. If `P(mid)` is true, `hi = mid` strictly shrinks `hi - lo`; if false, `lo = mid + 1` strictly shrinks `hi - lo`. Thus termination is guaranteed in $\lceil \log_2(R - L + 1) \rceil$ steps.

### 4. Reference Implementation (Reviewed / Unexecuted)
```python
# Evidence Tier: educational_simplification | Status: reviewed_unexecuted
def lower_bound(arr: list[int], target: int) -> int:
    '''Returns smallest index i in [0, len(arr)] with arr[i] >= target.'''
    lo, hi = 0, len(arr)  # half-open [lo, hi)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
```

### 5. Verified Engineering Applications
- **OpenJDK `Arrays.binarySearch`:** Uses unsigned right shift `(low + high) >>> 1` to avoid signed overflow.
- **`git bisect`:** Applies binary search over commit DAG history to pinpoint the exact regression commit in $O(\log C)$ builds.
- **Database B-Tree Page Search:** PostgreSQL `nbtree` performs binary search inside each 8 KB page to locate child pointers.

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Page Layout:** Discovery Studio hero (`VIZ-BSEARCH-DISCOVERY-001`) placed *above* the formal algorithm title in Discovery Mode (title reads *"The Halving Mystery"* until learner completes Stage 3, then smoothly reveals *"Binary Search"*). Reference Mode shows formal title immediately.
- **Visual Design:** Violet accent (`--accent-search`), discarded halves cross-hatched and dimmed to 25% opacity, active search interval bracketed with `[lo` and `hi)` markers and a glowing `mid` needle.
- **Concrete Interactions:**
  - **Prediction Gate:** Before revealing `mid`, learner clicks which half (`Left` or `Right`) to discard; wrong choice triggers a gentle counterexample trace showing why the target could still hide there.
  - **Failure Lab Toggle:** Switch `mid = lo + (hi - lo) // 2` vs. buggy `lo = mid` (without `+1`) on a 2-element array `[10, 20]` searching for `20` to watch an explicit infinite-loop detector trip after 3 identical states.
  - **Comparison Race:** Linear Scan vs. Binary Search live counter on $n = 1,000,000$.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Binary Search complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

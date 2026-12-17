# Segment Trees — Complete Educational & Website Specification (`DS-TREE-SEGMENT-001`)

**Canonical ID:** `DS-TREE-SEGMENT-001` | **Route:** `/topics/segment-trees`  
**Prerequisites:** `DS-ARRAY-001`, `DS-TREE-BINARY-001`, `PARADIGM-RECURSION-001`  
**Chapter Accent Override:** `--accent-trees` (`#16A34A` light / `#4ADE80` dark — Forest Range)

---

## PART A: EDUCATIONAL SPECIFICATION

### 1. Opening Mystery: The Live Stock-Exchange Range Query Dilemma
Prefix sums answer static range sum queries `sum(L, R)` in $O(1)$ time, but a single point update `A[i] += delta` forces rebuilding $O(n)$ prefix sums. Plain arrays update in $O(1)$, but range queries take $O(n)$. What if an analytics dashboard receives **100,000 interleaved updates and range-minimum/sum queries per second**?

### 2. Guided Discovery: Hierarchical Range Partitioning
Divide `[0, n-1]` recursively in half until each leaf represents a single element `[i, i]`. Each internal node stores the associative aggregate (`sum`, `min`, `max`, `gcd`, or matrix product) of its range.
- **Build:** $O(n)$ time, $4n$ (recursive) or $2n$ (iterative) array storage.
- **Point Update:** Modify 1 leaf and recompute its ancestors up to the root → $O(\log n)$.
- **Range Query `[ql, qr]`:** Visits at most **4 nodes per level** (classic proof: at most 2 boundary nodes split further at each depth) → $O(\log n)$.
- **Lazy Propagation (`DS-TREE-SEGTREE-LAZY-001`):** For range updates (e.g., "add `+5` to all elements in `[L, R]`"), store a deferred tag `lazy[node]` on fully covered segments and push tags down to children only when future queries/updates descend through that node → keeps both range update and range query at $O(\log n)$!

### 3. Algebraic Requirement & Comparisons
- **Monoid Requirement:** Operation $\oplus$ must be **associative** with an identity element $e$. (Unlike Fenwick Trees, Segment Trees do **not** require an inverse — so they support Range Minimum Query!)
- **Segment Tree vs. Fenwick Tree vs. Sparse Table:**
  - Static immutable RMQ → Sparse Table ($O(1)$ query, $O(n \log n)$ build).
  - Point update + invertible prefix query (sum/XOR) → Fenwick Tree (smaller constants, $n$ space, `i & -i`).
  - General associative monoid + range updates → Segment Tree with Lazy Propagation.

### 4. Reference Implementation (Reviewed / Unexecuted)
```python
# Evidence Tier: educational_simplification | Status: reviewed_unexecuted
class IterativeSegmentTree:
    '''Bottom-up Segment Tree for range sum in 2*n space.'''
    def __init__(self, data: list[int]):
        self.n = len(data)
        self.tree = [0] * (2 * self.n)
        for i, v in enumerate(data):
            self.tree[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]

    def update(self, idx: int, val: int) -> None:
        pos = idx + self.n
        self.tree[pos] = val
        while pos > 1:
            pos //= 2
            self.tree[pos] = self.tree[2 * pos] + self.tree[2 * pos + 1]

    def query(self, left: int, right: int) -> int:  # inclusive [left, right]
        res = 0
        l, r = left + self.n, right + self.n + 1
        while l < r:
            if l & 1:
                res += self.tree[l]
                l += 1
            if r & 1:
                r -= 1
                res += self.tree[r]
            l >>= 1
            r >>= 1
        return res
```

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Interactive Range Tree Lab (`VIZ-SEGTREE-001`):** Renders the binary interval tree above the underlying array strip. Each node displays `[l..r] : aggregate` plus an optional amber `lazy` badge when Lazy Propagation mode is active.
- **Concrete Interactions:**
  - **Drag Range Query `[L, R]`:** Nodes decompose in real time into three color+pattern categories: *Disjoint (grey)*, *Partially Overlapping (dashed outline — recurses)*, and *Fully Covered (solid green + checkmark — returns immediately)*. Live counter proves `<= 4 * log2(n)` nodes visited!
  - **Lazy Push Stepper:** Range-add `+5` to `[1..6]` attaches a `lazy: +5` tag without touching leaves; subsequent query on `[2..3]` animates the exact `push_down()` propagation.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Segment Trees complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

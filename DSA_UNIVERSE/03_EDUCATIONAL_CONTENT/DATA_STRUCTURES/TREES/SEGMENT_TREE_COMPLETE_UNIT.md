# Segment Trees — Hierarchical Range Queries with Lazy Propagation (`DS-TREE-SEGMENT-001`)

## Guided Discovery: Hierarchical Range Partitioning

Prefix sums answer static range sum queries `sum(L, R)` in $O(1)$ time, but a single point update `A[i] += delta` forces rebuilding $O(n)$ prefix sums. Plain arrays update in $O(1)$, but range queries take $O(n)$. An analytics dashboard receiving **100,000 interleaved updates and range-minimum/sum queries per second** needs both operations fast — divide `[0, n-1]` recursively in half until each leaf represents a single element `[i, i]`, and let each internal node store the associative aggregate (`sum`, `min`, `max`, `gcd`, or matrix product) of its range.

- **Build:** $O(n)$ time, $4n$ (recursive) or $2n$ (iterative) array storage.
- **Point Update:** Modify 1 leaf and recompute its ancestors up to the root → $O(\log n)$.
- **Range Query `[ql, qr]`:** Visits at most **4 nodes per level** (classic proof: at most 2 boundary nodes split further at each depth) → $O(\log n)$.
- **Lazy Propagation (`DS-TREE-SEGTREE-LAZY-001`):** For range updates (e.g., "add `+5` to all elements in `[L, R]`"), store a deferred tag `lazy[node]` on fully covered segments and push tags down to children only when future queries/updates descend through that node → keeps both range update and range query at $O(\log n)$!

## Algebraic Requirement & Comparisons

- **Monoid Requirement:** Operation $\oplus$ must be **associative** with an identity element $e$. (Unlike Fenwick Trees, Segment Trees do **not** require an inverse — so they support Range Minimum Query!)
- **Segment Tree vs. Fenwick Tree vs. Sparse Table:**
  - Static immutable RMQ → Sparse Table ($O(1)$ query, $O(n \log n)$ build).
  - Point update + invertible prefix query (sum/XOR) → Fenwick Tree (smaller constants, $n$ space, `i & -i`).
  - General associative monoid + range updates → Segment Tree with Lazy Propagation.

## Reference Implementation (Reviewed / Unexecuted)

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

## Interactive Exploration: Range Tree Lab

The lab contract for `VIZ-SEGTREE-001` renders the binary interval tree above the underlying array strip. Each node displays `[l..r] : aggregate` plus an optional `lazy` badge when lazy propagation is active:

- **Drag range query `[L, R]`:** nodes decompose in real time into three categories — *disjoint* (skipped), *partially overlapping* (recedes), and *fully covered* (returns immediately) — with a live counter proving the $\le 4 \log_2 n$ node bound.
- **Lazy push stepper:** range-add `+5` to `[1..6]` attaches a `lazy: +5` tag without touching leaves; a subsequent query on `[2..3]` animates the exact `push_down()` propagation.

---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Segment Trees complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

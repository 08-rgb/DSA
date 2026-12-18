# GIS & Spatial Indexing — When Coordinates Become Keys

## Opening Mystery

**A ride-hailing app answers "nearest available car" in single-digit milliseconds across a
city with a million pickups.** A naïve scan is a million distance computations per query —
at 100 QPS that is a CPU farm for one feature. The rescue is an old idea: *don't ask about
points, ask about regions, and recurse only into the regions that could possibly win.*
Quadtrees (1974) and R-trees (1984) are that idea's two great designs — one cuts space with
a fixed grid, the other hugs the data with bounding boxes [sources: `SRC-PAPER-FINKEL-BENTLEY-1974`,
`src.guttman_1984_rtree`].

> **What this unit builds:** a point quadtree with nearest-neighbor and region queries,
> checked against brute force on deterministic point sets, plus the *when to prefer which
> structure* engineering view. **Maturity: 5/8 · code verification: `verified_executed`.**

## Intuition Before Formalism

Binary search splits a *sorted line* until one candidate remains. A quadtree splits a
*square* into four quadrants — the spatial analog — until cells hold a handful of points.
The recursion is identical; only the key changed: instead of `mid = (lo+hi)/2`, the pivot is
a **point's position**, and the branch factor is $2^d$ (four in 2-D, eight in 3-D).

R-trees flip the question: instead of splitting *space* on fixed lines, they group points
into **minimum bounding rectangles (MBRs)** that grow organically with the data — the B-tree
philosophy applied to geometry [source: `src.guttman_1984_rtree`]. Overlap between MBRs is
the price; containment queries stay exact because every candidate is re-checked.

## Rigorous Core

### Point quadtree (Finkel–Bentley 1974)

Insertion compares against stored points quadrant-by-quadrant:

$$
\text{direction}(P, K) = (\operatorname{sign}(K_x - P_x),\ \operatorname{sign}(K_y - P_y))
\in \{NW, NE, SW, SE\}
$$

- **Expected search:** $\Theta(\log n)$ probes for uniformly random points (empirical
  average $\approx \log_2 n$ in the 1974 study).
- **Worst case:** $\Theta(n)$ — points on a line degenerate the tree into a linked list
  (the same adversarial shape problem as unbalanced BSTs). Finkel & Bentley's leaf-balancing
  heuristic reduces total path length but does **not** change the worst case.
- **Deletion/merging:** documented in the original paper as *inherently difficult*
  ($\Omega(n \log n)$ merge costs) — a great example of a structure optimized for reads
  paying for it on writes.

### Nearest neighbor with pruning — the invariant

Maintain best distance $d^*$ found so far. Recurse only into quadrants whose **minimum
possible distance** to the query $q$ is $< d^*$:

$$
\operatorname{mindist}(\text{quadrant}, q) = \text{axis-aligned gap between } q \text{ and the quadrant's box}
$$

**Invariant:** at every recursion, $d^* \le \operatorname{mindist}(\text{any pruned box})$ —
so a pruned box cannot contain a closer point. This is the exact spatial analog of
binary search discarding the half where the target cannot live.

### R-tree family (Guttman 1984)

- Insert: choose the child MBR needing least enlargement; split overflowing nodes with a
  quadratic-cost heuristic ($O(n \log n + \dots)$ class insert in practice).
- Query: descend into MBRs intersecting the query region, **verify** each record (MBRs
  over-cover).
- Why databases love it: it pages beautifully — an MBR read pulls a whole disk page, so the
  I/O count, not CPU, is the complexity that matters (this is also why B-trees win for
  1-D ranges; see `DS-TREE-BPLUS-001`).

## Complexity (honest table)

| Operation | Quadtree (random pts) | R-tree (practical) | Brute force |
|---|---|---|---|
| Point query | $O(\log n)$ expected, $O(n)$ worst | $O(\log n)$-class + verify | $O(n)$ |
| $k$-NN | $O(\log n + k)$ expected with pruning | $O(\log n + k)$-class | $O(n \log k)$ |
| Insert | $O(\log n)$ expected | $O(\log n)$-class + splits | $O(1)$ |
| Region query | $O(\log n + \text{output})$ expected | $O(\text{overlaps} + \text{output})$ | $O(n)$ |

**When which wins:** uniformly spread points → quadtree/k-d tree; clustered, real-world
geo data with large empty regions → R-tree family (it hugs the data); extremely high
dimension → both degrade (curse of dimensionality) and approximate methods (HNSW — already
in this archive as `SRC-PAPER-HNSW-2018` — take over).

## Engineering Cases (honest evidence tiers)

- **`src.guttman_1984_rtree`** — the original R-tree paper, verified in this archive
  (`verified_executed` fixtures in the V3 suite).
- **PostGIS / SpatiaLite / MongoDB geospatial indexes** implement R-tree and variant
  families — their query planners decide *intersect → verify* orderings exactly as the
  theory prescribes. (Documented-decision tier: behavior is public, but this chapter does
  not claim to have inspected any specific release's source.)
- **This chapter's quadtree** is executed by the V11 suite against brute force on
  deterministic point sets (`verified_executed`).

## Problems

1. **PROB-V11-K02 — Nearest neighbor, verified.** Implement quadtree $k$-NN and prove on
   three deterministic point sets (uniform grid, cluster + outlier, collinear worst case)
   that it matches brute force exactly — including the degenerate case. *(Registry:
   `PROB-V11-K02`.)*
2. Derive $\operatorname{mindist}$ for a query point and a quadrant box. Where would the
   pruning invariant break if you used the box *center's* distance instead?
3. Construct $n$ points that force $\Theta(n)$ insertion depth in a point quadtree. Which
   real-world data distribution looks like this (hint: think roads), and which structure
   handles it better?

## Why You Should Care

Every map pin, every "store near me", every spatial join in a data warehouse is this
question: **how do you search a space you cannot sort?** The answer — invent an ordering
the geometry respects, prune with an invariant — is the same move as binary search, just in
two dimensions.

## Creative and Implementation Freedom

Full creative, visual, pedagogical, and technical freedom applies while preserving technical
accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and
the curiosity-first spirit of DSA Universe. **Never stop asking why.**

---

*Sources: `SRC-PAPER-FINKEL-BENTLEY-1974` (Acta Informatica 4(1):1–9, DOI 10.1007/BF00288933),
`src.guttman_1984_rtree` (R-Trees, ACM PODS 1984), `SRC-BOOK-SAMET-1989` (Samet,
The Design and Analysis of Spatial Data Structures, Addison-Wesley, ISBN 0-201-50255-0).*

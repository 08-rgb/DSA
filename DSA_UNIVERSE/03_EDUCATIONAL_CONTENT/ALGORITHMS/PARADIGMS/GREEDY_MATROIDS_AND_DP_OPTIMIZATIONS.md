# Greedy Matroid Theory, Huffman Coding, and Advanced Dynamic Programming Optimizations

**Canonical ID:** `PARADIGM-GREEDY-DP-ADV-001` | **Phase:** D | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. When Does Greedy Actually Work? (Exchange Arguments & Matroids)
A greedy strategy is provably optimal when the problem forms a **Matroid** $(E, \mathcal{I})$ (hereditary property + augmentation property, as in Kruskal's Graphic Matroid) or admits a direct **Exchange Argument**:
- **Interval Scheduling (Max Non-Overlapping Meetings):** Always pick the interval with the **earliest finish time**. (*Counterexamples to wrong greedies:* Earliest start time fails on `[0, 100], [1, 2], [3, 4]`; shortest duration fails on `[0, 5], [4, 6], [5, 10]`!)
- **Huffman Coding (David Huffman, 1952):** Repeatedly merges the two lowest-frequency symbols via a min-heap in $O(n \log n)$, producing a **provably optimal prefix-free binary code**—used inside **DEFLATE (`gzip`/`PNG`)**, **JPEG**, and **Zstandard**.

## 2. Advanced Dynamic Programming Families
1. **Bitmask DP ($O(n^2 2^n)$):** Encodes subsets as integers `mask in 0..(1<<n)-1`. Canonical example: **Held–Karp Exact TSP** (`dp[mask][u]` = min cost visiting subset `mask` ending at `u`), slashing $O(n!)$ to $O(n^2 2^n)$.
2. **Interval DP ($O(n^3)$):** `dp[l][r]` combines split points `k in l..r-1` (Matrix Chain Multiplication, Burst Balloons, Optimal BST).
3. **Tree DP ($O(n)$):** Post-order DFS aggregates child subtrees into parent states (House Robber III / Max Weight Independent Set on Trees, Tree Diameter, Rerooting DP).
4. **Digit DP ($O(\text{digits} \cdot \text{states})$):** Counts numbers in $[L, R]$ satisfying digit constraints by tracking `(pos, tight_bound, state)`.
5. **DP Optimization — Convex Hull Trick (CHT) & Monotonic Queue DP:**
   - When a DP recurrence has the form $dp[i] = \min_{j < i} (m_j x_i + b_j) + c_i$, each prior state $j$ is a **line** $y = m_j x + b_j$. Maintaining only the lower envelope of lines cuts $O(n^2)$ down to **$O(n)$** (monotonic slopes/queries via deque) or **$O(n \log n)$** (arbitrary order via **Li Chao Segment Tree**).

## 3. Verified Implementations
- `test_29_greedy_huffman_and_advanced_dp` verifies Interval Scheduling (including counterexamples to wrong greedies), Huffman optimal prefix bit-length, Held–Karp Bitmask TSP, and Tree Max Independent Set DP.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`) and "Try to Break It" counterexample toggle.
- **Visuals & Micro-Interactions:** Step-by-step interactive SVG trace animators, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX equation tooltips, and multi-language code panels (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark theme tokens; WCAG 2.2 AA contrast, keyboard step controls, `prefers-reduced-motion` support, and graceful loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

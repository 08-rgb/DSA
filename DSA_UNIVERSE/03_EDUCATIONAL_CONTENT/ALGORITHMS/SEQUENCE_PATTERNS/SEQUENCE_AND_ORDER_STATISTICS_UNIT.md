# Sequence Patterns & Order Statistics — Quickselect, Sliding Window, Prefix/Difference Arrays, Kadane, Boyer–Moore, and Next Permutation

**Canonical ID:** `ALG-SEQUENCE-PATTERNS-001` | **Phase:** C | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Order Statistics: Finding the Median Without Sorting ($O(n)$)
- **Quickselect (Hoare, 1961):** Partitions around a random pivot and recurses into **only the side containing index $k$**. Expected time $T(n) \le T(3n/4) + O(n) = \Theta(n)$ (powering C++ `std::nth_element` and NumPy `np.partition`).
- **Median-of-Medians (BFPRT — Blum, Floyd, Pratt, Rivest, Tarjan, 1973):** Splits into groups of 5, takes the median of medians as pivot—guaranteeing at least $3n/10$ elements on each side:
$$T(n) \le T(n/5) + T(7n/10) + \Theta(n) \implies T(n) = \Theta(n) \text{ deterministic worst-case!}$$

## 2. Six Foundational Linear-Time Sequence Patterns
1. **Prefix Sums & Difference Arrays:** Precompute $P[i+1] = P[i] + A[i]$ in $O(n)$ for $O(1)$ range sums; conversely, apply $q$ range additions `[l, r] += v` in **$O(1)$ each** by updating `D[l] += v; D[r+1] -= v` and taking one final prefix sum ($O(n + q)$ instead of $O(nq)$!).
2. **Two Pointers & Sliding Window:** When a constraint is monotonic (e.g., all numbers positive, or character frequency count), expanding `right` and shrinking `left` visits each index at most twice $\implies \Theta(n)$ (LeetCode 76 Minimum Window Substring).
3. **Coordinate Compression:** Maps huge sparse coordinates (e.g., $[-10^9, 10^9]$) into dense ranks $[0, n-1]$ via sort + deduplicate + binary search in $O(n \log n)$, enabling Fenwick/Segment Trees over billion-wide domains.
4. **Kadane's Maximum Subarray (1984):** Let `best_end[i] = max(A[i], best_end[i-1] + A[i])`. If the running prefix turns negative, carrying it forward strictly hurts every future subarray—reset to 0! Runs in $O(n)$ time, $O(1)$ space (LeetCode 53).
5. **Boyer–Moore Majority Vote (1981):** Finds any element appearing $> n/2$ times in **$O(n)$ time and $O(1)$ space** by pairing distinct elements off so they cancel each other; a true majority always survives cancellation. (Always verify the survivor in a second pass if a majority is not guaranteed!)
6. **Lexicographic Next Permutation:** Find rightmost ascent `a[i] < a[i+1]`, swap `a[i]` with the rightmost element `a[j] > a[i]`, and reverse suffix `a[i+1:]` in $O(n)$ time, $O(1)$ space (C++ `std::next_permutation`).

## 3. Verified Execution
All seven algorithms (Quickselect, Difference Array, Kadane, Boyer–Moore Majority, Coordinate Compression, Next Permutation, and Sliding Window) are differential-tested in `test_26_sequence_patterns_and_order_stats`.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`) and "Try to Break It" counterexample toggle.
- **Visuals & Micro-Interactions:** Step-by-step interactive SVG trace animators, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX equation tooltips, and multi-language code panels (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark theme tokens; WCAG 2.2 AA contrast, keyboard step controls, `prefers-reduced-motion` support, and graceful loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

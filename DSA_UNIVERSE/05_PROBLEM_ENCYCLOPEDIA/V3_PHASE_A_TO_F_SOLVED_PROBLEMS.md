# DSA Universe V3 — Phase A–F Curated Problems & Multi-Approach Solutions

Every problem below includes verified attribution (or explicit `Original DSA Universe Challenge` label), constraints, progressive hints, naive vs. optimal reasoning, counterexamples, edge-case test cases, canonical mappings, and `verified_executed` status in our automated Python harness.

## P-01 (Phase A): Birthday Collision Threshold & Catalan BST Count (`Original: DU-MATH-01`)
- **Canonical Mapping:** `MATH-DISCRETE-001` | **Verified:** `test_19_combinatorics_and_probability`
- **Summary:** Compute exact unique BST shapes for $n$ keys ($n \le 19$) and exact collision probability for $k$ keys in $m$ buckets.
- **Hint 1:** Fix the root $r \in \{1\dots n\}$; left subtree has $r-1$ keys, right has $n-r$.
- **Hint 2:** Compute the complement probability $1 - \prod_{i=0}^{k-1}(m-i)/m$ to avoid enumerating collisions.
- **Naive vs. Optimal:** Naive recursion is $\Omega(4^n/n^{3/2})$; multiplicative Catalan formula is $O(n)$.
- **Edge Cases:** $n=0 \to 1$; $k=23, m=365 \to 0.5073 > 0.50$; $k > m \to 1.0$.

## P-02 (Phase B): Largest Rectangle in Histogram (`LeetCode 84`)
- **Canonical Mapping:** `DS-STACK-QUEUE-MONO-001` | **Verified:** `test_22_monotonic_stack_and_queue`
- **Insight:** Each bar $i$ is the limiting height of a maximal rectangle extending to the first strictly shorter bar on its left and right—found in one pass via an **increasing monotonic stack** ($O(n)$ vs. $O(n^2)$ brute force).
- **Common Mistake:** Forgetting to append a sentinel `0` bar at the end to flush remaining stack bars.

## P-03 (Phase B): Sliding Window Maximum (`LeetCode 239`)
- **Canonical Mapping:** `DS-STACK-QUEUE-MONO-001` | **Verified:** `test_22_monotonic_stack_and_queue`
- **Approaches:** Brute Force $O(nk)$ $\to$ Max-Heap with lazy deletion $O(n \log k)$ $\to$ **Monotonic Decreasing Deque $O(n)$**.
- **Counterexample to Value-Only Deque:** `[5, 5, 1]` with $k=2$ fails expiration if values rather than indices are stored.

## P-04 (Phase B): Reachable Subset Sums via Bitset (`CSES / Classic DP`)
- **Canonical Mapping:** `DS-HEAP-BITSET-001` | **Verified:** `test_23_dary_heap_and_bitset_dp`
- **Insight:** Replace the inner $O(S)$ boolean DP loop with a single word-parallel shift-OR `dp |= (dp << w)` for a $64\times$ speedup ($O(nS/64)$).

## P-05 (Phase C): Factory Machines (`CSES 1620` — Binary Search on Answer)
- **Canonical Mapping:** `ALG-SEARCH-FAMILY-001` | **Verified:** `test_24_search_family_suite`
- **Insight:** The predicate `sum(T // k_i) >= t` is monotonic in $T$. Binary search $[0, \min(k_i)\cdot t)$ in $O(n \log(\min k_i \cdot t))$.
- **Counterexample to Loose Upper Bound:** Setting `hi = max(k_i) * t` risks 64-bit overflow when `k_i = 10^9, t = 10^9`; always bound by `min(k_i) * t`.

## P-06 (Phase C): Longest Palindromic Substring (`LeetCode 5` — Manacher)
- **Canonical Mapping:** `ALG-STRINGS-ADV-001` | **Verified:** `test_27_rabin_karp_z_manacher`
- **Approaches:** Brute force $O(n^3)$ $\to$ Center expansion $O(n^2)$ $\to$ **Manacher's Algorithm $O(n)$**.
- **Adversarial Test Case:** `"a" * 50000` exposes $O(n^2)$ center expansion immediately while Manacher finishes in linear time.

## P-07 (Phase D): Meet in the Middle (`CSES 1628`)
- **Canonical Mapping:** `PARADIGM-SEARCH-MITM-001` | **Verified:** `test_28_backtracking_and_mitm`
- **Insight:** Splitting $n=40$ into two halves of $20$ drops $2^{40} \approx 10^{12}$ work to $2 \cdot 2^{20} \approx 2 \times 10^6$.

## P-08 (Phase D): Exact Traveling Salesperson (`Held–Karp Bitmask DP`)
- **Canonical Mapping:** `PARADIGM-GREEDY-DP-ADV-001` | **Verified:** `test_29_greedy_huffman_and_advanced_dp`
- **Insight:** Order of previously visited cities does not matter once we know `(visited_mask, current_city)`—collapsing $O(n!)$ to $O(n^2 2^n)$.

## P-09 (Phase E): Range $k$-th Smallest Element (`SPOJ MKTHNUM` / Persistent Segment Tree)
- **Canonical Mapping:** `DS-SPARSE-PERSIST-WAVELET-001` | **Verified:** `test_33_sparse_table_and_persistent_segtree`
- **Insight:** Coordinate-compress values and build prefix versions `root[0..n]` via path copying ($O(n \log n)$ space); walk `root[r] - root[l-1]` downward in $O(\log n)$ per query.

## P-10 (Phase E): Distinct Substrings via Suffix Array + Kasai LCP (`CSES 2105` / Library Checker)
- **Canonical Mapping:** `DS-TRIE-SUFFIX-001` | **Verified:** `test_32_trie_and_suffix_array`
- **Insight:** Total substrings $\frac{n(n+1)}{2}$ minus adjacent sorted-suffix overlap $\sum \text{LCP}[i]$ yields exact distinct substring count in $O(n \log n)$.

## P-11 (Phase F): Maximum Flow / Minimum Cut (`CLRS Canonical Network` / CSES 1694)
- **Canonical Mapping:** `ALG-GRAPH-APSP-FLOW-001` | **Verified:** `test_36_floyd_prim_dinic_matching`
- **Insight:** Dinic's level-graph BFS + current-arc DFS blocking flow avoids redundant path searches and matches the exact CLRS max-flow `23`.

## P-12 (Phase F): Lowest Common Ancestor (`CSES 1688` — Binary Lifting)
- **Canonical Mapping:** `ALG-TREE-ADV-001` | **Verified:** `test_38_lca_binary_lifting`
- **Insight:** Jumping in powers of two (`up[k][u]`) reduces worst-case $O(N)$ skewed-tree walks to $O(\log N)$ per query.

## Website Presentation Specification for Problem Cards
- Each problem renders as a collapsible **Discovery Problem Card** with difficulty/phase pill, canonical topic links, spoiler-free progressive hint stepper (`Hint 1` $\to$ `Hint 2` $\to$ `Counterexample` $\to$ `Multi-Approach Code`), and an inline `verified_executed` badge linking to the exact Python test case.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

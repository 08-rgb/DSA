# Interactive "What-If" & Failure Experiments Blueprint

| Experiment ID | Target Unit | Mutation Learner Performs | Expected Deterministic Outcome & Lesson |
| :--- | :--- | :--- | :--- |
| `EXP-ARR-SHIFT-BUG` | `DS-ARRAY-001` | Flip insert loop from right-to-left to left-to-right | Overwrites all trailing elements with `A[index]`, teaching data-dependency order |
| `EXP-BSEARCH-LOOP` | `ALG-SEARCH-BINARY-001` | Change `lo = mid + 1` to `lo = mid` on `[10, 20]` | Triggers infinite-loop guard after 3 identical `[lo, hi]` states |
| `EXP-DIJK-NEG` | `ALG-GRAPH-DIJKSTRA-001` | Inject `-10` edge into settled node | Proves why non-negativity is essential to Dijkstra's greedy invariant |
| `EXP-DP-KNAP-DIR` | `PARADIGM-DP-001` | Reverse 1D 0/1 Knapsack loop to left-to-right | Reuses same item multiple times — visually discovering Unbounded Knapsack |
| `EXP-GROVER-OVER` | `TOP-QUANTUM-001` | Run Grover iterations past $\frac{\pi}{4}\sqrt{N}$ | Target probability *decreases*, proving quantum search is rotational amplitude amplification |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for educational experiments blueprint. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

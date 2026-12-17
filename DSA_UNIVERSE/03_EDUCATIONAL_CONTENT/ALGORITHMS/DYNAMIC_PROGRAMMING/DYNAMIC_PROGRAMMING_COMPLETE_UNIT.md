# Dynamic Programming — Complete Educational & Website Specification (`PARADIGM-DP-001`)

**Canonical ID:** `PARADIGM-DP-001` | **Route:** `/topics/dynamic-programming`  
**Prerequisites:** `PARADIGM-RECURSION-001`, `DS-ARRAY-001`  
**Chapter Accent Override:** `--accent-dp` (`#DB2777` light / `#F472B6` dark — Magenta Matrix)

---

## PART A: EDUCATIONAL SPECIFICATION

### 1. Opening Mystery: Why Greedy Fails on Coin Change
With Indian currency denominations `[1, 2, 5, 10]`, making `6` rupees greedily picks `5 + 1` (2 coins — optimal). Now imagine a fictional transit token machine with denominations `[1, 3, 4]` and target `6`. Greedy picks `4 + 1 + 1` (3 coins), missing `3 + 3` (2 coins)! When local greedy choices cannot be trusted, we must explore choices systematically — without recomputing identical subproblems exponentially many times.

### 2. The Four-Step DP Engineering Framework (Inspired by Jeff Erickson)
1. **Define the State Clearly in English:** What does `dp[x]` *mean*? (e.g., minimum coins needed to form amount `x`).
2. **Write the Recurrence & Base Cases:** $\text{dp}[0] = 0$; $\text{dp}[x] = 1 + \min_{c \in C,\, c \le x} \text{dp}[x - c]$.
3. **Verify DAG Structure (No Cyclic Dependencies):** Every transition must point to a strictly smaller subproblem in a topological order.
4. **Choose Execution & Space Optimization:**
   - **Top-Down (Memoization):** Natural recursion + hash/array cache; computes only reachable states.
   - **Bottom-Up (Tabulation):** Iterative loops in topological order; eliminates recursion overhead and enables **rolling-array space compression** (e.g., $O(nW) \to O(W)$ in 0/1 Knapsack).

### 3. Taxonomy of DP Families
- Linear / Prefix DP (Kadane, House Robber, LIS)
- Grid & String Alignment DP (LCS, Edit Distance / Levenshtein, Myers Diff)
- Knapsack & Subset DP (0/1, Unbounded, Bounded)
- Interval DP (Matrix Chain Multiplication, Burst Balloons)
- Tree DP & Rerooting (Tree Diameter, Independent Set)
- Bitmask DP (Held-Karp TSP in $O(n^2 2^n)$) & Digit DP
- Advanced Optimizations: Convex Hull Trick (CHT), Divide-and-Conquer DP Optimization, Knuth Optimization.

### 4. Verified Engineering Application: Git Diff (`CASE-GIT-MYERS-001`)
- **Evidence Tier:** `verified_implementation` ([`git/xdiff/xdiffi.c`](https://github.com/git/git/blob/master/xdiff/xdiffi.c)).
- Classical LCS DP takes $O(NM)$ time and space — far too slow for 50,000-line source files. Git uses **Myers' $O((N+M)D)$ greedy edit-graph algorithm** (plus Histogram Diff) where $D$ is the edit distance, exploiting the fact that real commits change only a tiny fraction of a file.

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Interactive DP Table & Subproblem DAG Lab (`VIZ-DP-TABLE-001`):** Dual view displaying the 1D/2D DP table alongside its dependency DAG arrows.
- **Concrete Interactions:**
  - **Hover Any Cell `dp[i][j]`:** Highlights the exact predecessor cells (`dp[i-1][j]`, `dp[i][j-1]`, `dp[i-1][j-1]`) that fed into it, plus the winning transition arrow.
  - **Greedy Counterexample Toggle:** Switch coin set from `[1, 2, 5]` to `[1, 3, 4]` and race Greedy vs. DP on target `6`.
  - **Space-Compression Slider:** Visually collapses a 2D Knapsack table down to a single 1D rolling row and animates *why* 0/1 Knapsack must iterate weight **right-to-left** (with a Failure Mode showing left-to-right accidentally turning 0/1 Knapsack into Unbounded Knapsack!).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Dynamic Programming complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

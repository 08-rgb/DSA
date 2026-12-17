# The DSA Universe Mathematical Proof Encyclopedia

**Purpose:** Rather than treating every algorithm's correctness or complexity proof as an isolated trick, DSA Universe organizes proofs into **8 reusable canonical proof engines**. Once a learner masters these 8 patterns, they can prove—and invent—hundreds of algorithms independently.

## 1. Loop Invariants (Correctness of Iterative Algorithms)
A loop invariant $I$ is a predicate proved in three steps: **Initialization** (true before iteration 1), **Maintenance** (if true before iteration $k$, true after iteration $k$), and **Termination** (when the loop exits, $I \land \neg(\text{loop guard})$ implies the desired postcondition).
- **Canonical Example — Half-Open Binary Search (`[lo, hi)`):**
  - *Invariant:* Every index $i < \text{lo}$ satisfies $A[i] < x$, and every index $i \ge \text{hi}$ satisfies $A[i] \ge x$.
  - *Initialization:* $\text{lo}=0, \text{hi}=n$ makes both regions empty (vacuously true).
  - *Maintenance:* Since $\text{lo} < \text{hi}$, $\text{mid} = \text{lo} + \lfloor(\text{hi}-\text{lo})/2\rfloor \in [\text{lo}, \text{hi})$. If $A[\text{mid}] < x$, setting $\text{lo} \leftarrow \text{mid}+1$ preserves the left predicate; otherwise setting $\text{hi} \leftarrow \text{mid}$ preserves the right predicate. Strictly shrinks $\text{hi} - \text{lo}$.
  - *Termination:* Loop stops at $\text{lo} = \text{hi}$, so $\text{lo}$ is the exact lower bound.

## 2. Structural & Strong Induction (Trees, Recursion, and DAGs)
Used when correctness or size bounds depend on all smaller subproblems ($< n$) rather than just $n-1$.
- **Canonical Example — Binary Tree Leaf-Internal Identity:** In any full binary tree (every internal node has 2 children), $L = I + 1$.
  - *Base case:* Single leaf node: $L=1, I=0 \implies 1 = 0 + 1$.
  - *Inductive step:* A root with two full subtrees $(L_1, I_1)$ and $(L_2, I_2)$ satisfies $L = L_1 + L_2 = (I_1 + 1) + (I_2 + 1) = (I_1 + I_2 + 1) + 1 = I + 1$.

## 3. Exchange Arguments (Greedy Optimality)
To prove a greedy solution $G$ is optimal, assume an optimal solution $O \ne G$ exists, locate the first point of disagreement, and **transform $O$ into $O'$** that agrees more with $G$ without worsening objective value. Repeating finitely many times turns $O$ into $G$.
- **Canonical Applications:** Activity Selection (earliest finish time), Huffman Coding (two least-frequent symbols as deepest siblings), Kruskal's and Prim's Minimum Spanning Tree (Cut Property).
- **Cut Property Proof Sketch:** Let $(S, V \setminus S)$ be any cut and $e = (u,v)$ be the strictly lightest edge crossing it. If an MST $T$ omits $e$, adding $e$ creates a cycle containing another crossing edge $e'$ with $w(e') > w(e)$. Replacing $e'$ with $e$ yields a spanning tree $T'$ with strictly smaller weight—contradiction.

## 4. Amortized Analysis: Aggregate, Accounting, and Potential Method
When rare expensive operations occur after many cheap ones, worst-case per-operation bounds are overly pessimistic. Define a potential function $\Phi(D_i) \ge 0$ with $\Phi(D_0) = 0$; the amortized cost of step $i$ is $\hat{c}_i = c_i + \Phi(D_i) - \Phi(D_{i-1})$. Telescoping gives $\sum_{i=1}^m c_i = \sum_{i=1}^m \hat{c}_i - \Phi(D_m) \le \sum_{i=1}^m \hat{c}_i$.
- **Canonical Example — Dynamic Array Doubling:** Set $\Phi(D_i) = 2 \cdot \text{size}_i - \text{cap}_i$ (clamped $\ge 0$).
  - Non-resizing `append`: $c_i = 1$, $\Delta \Phi = 2 \implies \hat{c}_i = 3 = O(1)$.
  - Resizing `append` at $\text{size} = \text{cap} = k$: $c_i = k + 1$ (copy $k$ + write 1), capacity becomes $2k$, size becomes $k+1$. $\Delta \Phi = (2(k+1) - 2k) - (2k - k) = 2 - k$. Thus $\hat{c}_i = (k+1) + (2-k) = 3 = O(1)$.
- **Further Applications:** Splay Trees (Sleator & Tarjan, 1985), Fibonacci Heaps (Fredman & Tarjan, 1987), Two-Stack Queue, Union-Find.

## 5. Information-Theoretic Lower Bounds (Decision Trees)
Every deterministic comparison-based algorithm sorting $n$ distinct elements corresponds to a binary decision tree whose leaves must distinguish all $n!$ permutations. A binary tree of height $h$ has at most $2^h$ leaves, so:
$$2^h \ge n! \implies h \ge \log_2(n!) = n \log_2 n - n \log_2 e + O(\log n) = \Omega(n \log n).$$
This proves **no** comparison sort can beat $\Omega(n \log n)$ in the worst case—and explains why Counting Sort and Radix Sort beat it only by exploiting non-comparison integer bit structure.

## 6. Probabilistic Analysis & Linearity of Expectation
Because $\mathbb{E}[\sum X_i] = \sum \mathbb{E}[X_i]$ holds **even when indicator variables $X_i$ are dependent**, randomized algorithms often have remarkably clean proofs.
- **Canonical Example — Randomized QuickSort:** Let $z_1 < z_2 < \dots < z_n$ be the sorted elements. Elements $z_i$ and $z_j$ ($i < j$) are compared if and only if either $z_i$ or $z_j$ is chosen as the first pivot among the $j - i + 1$ elements $\{z_i, \dots, z_j\}$, which happens with probability $\frac{2}{j - i + 1}$. Therefore:
$$\mathbb{E}[\text{comparisons}] = \sum_{i=1}^{n-1} \sum_{j=i+1}^{n} \frac{2}{j - i + 1} = \sum_{i=1}^{n-1} \sum_{k=1}^{n-i} \frac{2}{k+1} < 2n \sum_{k=1}^{n} \frac{1}{k} = 2n H_n \approx 2n \ln n \approx 1.386\, n \log_2 n.$$

## 7. Polynomial-Time Reductions & NP-Completeness
To prove a decision problem $B$ is NP-hard, exhibit a polynomial-time computable transformation $f$ from a known NP-hard problem $A$ such that $x \in A \iff f(x) \in B$ (written $A \le_p B$). Together with $B \in \text{NP}$ (a polynomial-time verifiable certificate), this establishes $B$ is NP-complete.
- **Canonical Chain:** $\text{Circuit-SAT} \le_p \text{3-SAT} \le_p \text{Independent Set} \le_p \text{Vertex Cover} \le_p \text{Hamiltonian Cycle} \le_p \text{TSP}$.

## 8. Online Softmax Rescaling Invariant (Numerical ML Systems Proof)
In FlashAttention (Dao et al., 2022), given two score blocks $x^{(1)}, x^{(2)}$ with block maxima $m^{(1)}, m^{(2)}$ and unnormalized denominators $\ell^{(1)} = \sum e^{x^{(1)} - m^{(1)}}$, $\ell^{(2)} = \sum e^{x^{(2)} - m^{(2)}}$, let $m^{\text{new}} = \max(m^{(1)}, m^{(2)})$. Then:
$$\ell^{\text{new}} = e^{m^{(1)} - m^{\text{new}}}\ell^{(1)} + e^{m^{(2)} - m^{\text{new}}}\ell^{(2)}, \qquad O^{\text{new}} = \frac{e^{m^{(1)} - m^{\text{new}}}\ell^{(1)} O^{(1)} + e^{m^{(2)} - m^{\text{new}}}\ell^{(2)} O^{(2)}}{\ell^{\text{new}}}.$$
Because $e^{a - c} \cdot e^{b - a} = e^{b - c}$, every term is rescaled to the exact global maximum without ever storing all scores simultaneously—making FlashAttention mathematically exact (up to floating-point associativity).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

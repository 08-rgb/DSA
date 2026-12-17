# DSA Universe V2 — Pedagogical & Interaction Innovation Register

Each innovation below is designed to turn passive reading into active scientific experimentation—going far beyond static textbook diagrams or LeetCode editorial pages.

| ID | Innovation Name | Learning Problem Solved | Core Interaction Mechanism | Accessibility Fallback |
|---|---|---|---|---|
| **INN-01** | **Counterexample Breaker Sandbox** | Learners accept heuristics (greedy coins, Dijkstra with negative edges, inadmissible A*) without seeing *why* they fail. | One-click "Try to Break It" canvas where learners edit a tiny graph or coin set; the engine runs both the naive heuristic and exact solver side-by-side and highlights the exact divergence step. | Full keyboard node/weight editor + ARIA live-region divergence summary table. |
| **INN-02** | **Hardware Hierarchy & Cache-Line X-Ray** | Asymptotic Big-O hides 50x real-world speed gaps between arrays, linked lists, and B+ trees. | Visualizes 64-byte L1 cache lines and 4 KB SSD pages lighting up in real time during traversal of `DynamicArray` vs `LinkedList` vs `B+ Tree`. | Tabular cache-line hit/miss counter with high-contrast colorblind-safe pattern fills. |
| **INN-03** | **Online-Softmax GPU SRAM Tiling Lab** | Learners mistakenly assume FlashAttention is approximate or cannot visualize how tiling avoids $O(N^2)$ HBM memory. | Interactive block-size slider $B_r, B_c$ showing HBM vs SRAM bytes transferred alongside exact residual error ($\le 10^{-10}$) vs standard attention. | Step-by-step equation log showing $m^{\text{new}}, \ell^{\text{new}}, O^{\text{new}}$ updates. |
| **INN-04** | **Proof-Engine Pattern Switcher** | Proofs feel like one-off magic tricks instead of reusable tools. | Clicking any theorem badge (Loop Invariant, Exchange Argument, Potential Method, Linearity of Expectation) highlights all other topics in the universe proven by the exact same engine. | Semantic filterable directory list of theorems grouped by proof engine. |
| **INN-05** | **Workload Regime Flip Explorer** | Engineers struggle to know *when* Strategy A flips to Strategy B (e.g., B+ Tree vs LSM-Tree, Flat ANN vs HNSW). | Sliders for dataset size $N$, read/write ratio, and memory budget dynamically highlight the winning structure and explain the exact crossover threshold. | Accessible numeric input fields + prose recommendation card. |
| **INN-06** | **Algorithm Genealogy Time-Slider** | Students miss *why* algorithms were invented (e.g., how TimSort led to Powersort, or B-Trees to Lehman–Yao B-Link Trees). | Horizontal timeline (1945–2026) showing ancestor $\to$ descendant edges annotated with the exact bottleneck each generation solved. | Chronological structured outline view with jump links. |
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

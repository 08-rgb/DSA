# DSA Universe V7–V9 — 16 Deep Worked Problems & Specialized Domain Challenges (Phases G–J)

All 16 worked problems below carry verified attributions (or explicit `Original DSA Universe Challenge` labels), constraints, progressive hints, naive vs. optimal reasoning, counterexamples, complexity proofs, edge-case test cases, canonical mappings, and `verified_executed` backing in `test_v7_to_v10_expansion.py`.

1. **`P-G01` — Polynomial Multiplication mod $998244353$ (`Library Checker: Convolution` / `MATH-NT-FFT-NTT-001`):** Naive $O(n^2)$ TLEs at $n = 5 \times 10^5$; NTT with primitive root $g=3$ computes exact convolution in $O(n \log n)$ with zero float error (`test_v7_01`).
2. **`P-G02` — System of Congruences (`Original: DU-CRT-01` / `MATH-NT-FFT-NTT-001`):** Combines pairwise coprime congruences via Extended Euclidean modular inverse in $O(k \log M)$ (`test_v7_01`).
3. **`P-G03` — Convex Hull & Point-Set Diameter (`CSES 2195` + Rotating Calipers / `ALG-COMP-GEOM-001`):** Andrew's Monotone Chain ($O(n \log n)$) + Rotating Calipers ($O(n)$) beats $O(n^2)$ pairwise distance checks; exact integer cross products defeat collinear float bugs (`test_v7_02`).
4. **`P-G04` — Closest Pair of Points (`CSES 2194` / `ALG-COMP-GEOM-001`):** Divide-and-conquer strip packing checks $\le 7$ points per vertex $\implies O(n \log n)$ (`test_v7_02`).
5. **`P-G05` — Sparse SPD Linear Solver (`Original: DU-CG-01` / `SCI-NUM-LINALG-OPT-001`):** Conjugate Gradient converges to $10^{-10}$ residual without $O(n^3)$ LU fill-in (`test_v7_03`).
6. **`P-G06` — 2-SAT Satisfiability (`CSES 1684: Giant Pizza` / `MATH-COMPLEXITY-THEORY-001`):** Reduces $(a \lor b)$ to implications $(\neg a \to b, \neg b \to a)$; satisfiable iff no variable shares an SCC with its negation (`test_v7_04`).
7. **`P-H01` — Buddy Memory Allocator Coalescing (`Original: DU-OS-BUDDY-01` / `SYS-HW-ALLOC-IO-001`):** Demonstrates $O(1)$ XOR buddy address recovery and exact memory conservation (`test_v8_01`).
8. **`P-H02` — Belady's Anomaly Verification (`Original: DU-OS-BELADY-01` / `SYS-HW-ALLOC-IO-001`):** Proves FIFO suffers 10 faults on 4 frames vs. 9 faults on 3 frames while LRU is strictly monotonic (`test_v8_01`).
9. **`P-H03` — System R Optimal Join Ordering (`Original: DU-DB-JOIN-01` / `DB-OPT-MVCC-ARIES-001`):** Bitmask DP ($O(n \cdot 2^n)$) finds exact minimum-cost left-deep join plan matching exhaustive $n!$ search (`test_v8_02`).
10. **`P-H04` — Compiler Liveness & Register Graph Coloring (`Original: DU-COMP-REG-01` / `COMP-SSA-REGALLOC-001`):** Backward dataflow fixed-point + Chaitin–Briggs $k$-coloring with zero interference conflicts (`test_v8_03`).
11. **`P-H05` — Distributed Causality & CRDT Convergence (`Original: DU-DIST-CRDT-01` / `DIST-LOCKFREE-CRDT-001`):** Vector clock concurrency detection + G-Counter semilattice convergence under out-of-order delivery (`test_v8_04`).
12. **`P-H06` — Router Longest Prefix Match & Token Bucket (`Original: DU-NET-LPM-01` / `NET-WEB-ALG-001`):** Binary Radix Trie LPM ($O(32)$) + bursty Token Bucket rate limiting (`test_v8_05`).
13. **`P-I01` — RoPE Relative-Position Invariance & Blelloch Parallel Scan (`Original: DU-AI-ROPE-01` / `AI-ROPE-GQA-GPU-VEC-001`):** Proves shift-invariance $\langle R_m q, R_n k \rangle = \langle R_{m+s} q, R_{n+s} k \rangle$ to $10^{-12}$ and exact Blelloch exclusive scan (`test_v8_06`).
14. **`P-J01` — Lossless BWT + LZ77 Pipeline (`Original: DU-COMP-BWT-01` / `FRONTIER-CRYPTO-COMP-001`):** Exact forward & inverse BWT LF-mapping plus LZ77 round-trip verification (`test_v9_01`).
15. **`P-J02` — Local DNA Alignment & FM-Index Backward Search (`Original: DU-BIO-SW-01` / `FRONTIER-GRAPHICS-ROBOTICS-BIO-QUANTUM-001`):** Smith–Waterman local scoring + FM-Index $O(|P|)$ substring count (`test_v9_02`).
16. **`P-J03` — 4-Qubit Grover Search & Ray-Triangle Intersection (`Original: DU-QUANTUM-BVH-01` / `FRONTIER-GRAPHICS-ROBOTICS-BIO-QUANTUM-001`):** Exact 4-qubit statevector Grover amplification ($>95\%$ in 3 steps) + Möller–Trumbore ray-triangle hit test (`test_v9_02`).
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** 3-column desktop reading shell (collapsible outline left, serif prose + domain lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Domain Mystery]` | `[Mathematical Foundations]` | `[Verified Reference Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive hint controls; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, and `prefers-reduced-motion` support.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

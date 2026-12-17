# Mathematical Foundations & Theory of Computation (`MATH-LINALG-001`, `MATH-INDUCTION-001`)

**Canonical IDs:** `MATH-INDUCTION-001`, `MATH-LOGARITHM-001`, `MATH-LINALG-001`, `MATH-FFT-001`, `MATH-COMPLEXITY-NP-001` | **Route:** `/math`  
**Chapter Accent Override:** `--accent-math` (`#B45309` light / `#FBBF24` dark — Ochre Proof)

## Educational Specification
- **Proof Craft:** Mathematical induction, strong induction, loop invariants (initialization, maintenance, termination), proof by contradiction, pigeonhole principle, greedy exchange arguments.
- **Discrete Math & Number Theory:** Recurrences & Master Theorem, Euclid's GCD & Extended Euclidean Algorithm ($ax + by = \gcd(a,b)$), Sieve of Eratosthenes ($O(n \log \log n)$), Modular Arithmetic & Fermat/Euler theorems, Chinese Remainder Theorem, Miller–Rabin primality.
- **Polynomials & Transforms:** Fast Fourier Transform (Cooley–Tukey FFT in $O(n \log n)$) and Number Theoretic Transform (NTT) for exact modular polynomial convolution.
- **Linear Algebra & Optimization:** Matrix multiplication (Strassen $O(n^{2.807})$), Gaussian elimination, LU/QR/SVD decompositions, eigenvalues/PCA, Linear Programming (Simplex & Interior-Point).
- **Computability & Complexity Theory:** Turing machines, Halting Problem undecidability, P, NP, NP-Complete (Cook–Levin, Karp's 21 reductions: 3-SAT → Clique → Vertex Cover → Subset Sum), NP-Hard, PSPACE, Parameterized Complexity (FPT).

## Website Presentation, Visual & Interaction Specification
- **Layout:** Proof Studio (`VIZ-PROOF-001`) with collapsible theorem/lemma cards, KaTeX display math, and interactive Reduction Graph showing NP-completeness reductions.
- **Interactions:** Click any step in an induction or exchange proof to highlight the exact assumption used; hover nodes in the Complexity Class Venn Diagram (P, NP, NP-Complete, NP-Hard, BQP) to inspect canonical representative problems.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Mathematical Foundations. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

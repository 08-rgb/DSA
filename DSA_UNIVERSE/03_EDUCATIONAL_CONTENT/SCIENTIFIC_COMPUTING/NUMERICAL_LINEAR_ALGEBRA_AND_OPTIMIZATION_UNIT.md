# Numerical Linear Algebra, Iterative Solvers (Conjugate Gradient), and Optimization

**Canonical ID:** `SCI-NUM-LINALG-OPT-001` | **Internal Milestone:** V7 (Phase G) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)

## 1. Guided Discovery: Why Exact Algebra Fails in IEEE-754 Floating Point
Solve $\begin{pmatrix} 10^{-16} & 1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$ without pivoting: dividing by $10^{-16}$ swamps `1` with $10^{16}$, destroying all 53 mantissa bits of IEEE-754 `float64` and returning `x = 0` instead of `x = 1`! Swapping rows (**Partial Pivoting**) eliminates the blowup completely. Similarly, summing $10^6$ small floats into a large accumulator loses digits; **Kahan Compensated Summation** tracks a running low-order error term `c` to recover near-quad-precision accuracy in $O(n)$ time.

## 2. Direct Matrix Factorizations: LU, Cholesky, QR, and SVD
- **LU with Partial Pivoting ($PA = LU$, $\frac{2}{3}n^3$):** Standard solver for general dense $Ax = b$ (`LAPACK dgetrf`).
- **Cholesky ($A = LL^\top$, $\frac{1}{3}n^3$):** Half the flops and unconditionally stable for Symmetric Positive Definite (SPD) matrices (covariance matrices, Gaussian Processes, Kalman Filters).
- **Householder QR ($A = QR$, $\frac{4}{3}n^3$):** Orthogonal reflections avoid squaring the condition number $\kappa(A)$ in linear least squares $\min \|Ax - b\|_2$ (unlike normal equations $A^\top A x = A^\top b$, which squares $\kappa(A) \to \kappa(A)^2$!).
- **SVD ($A = U \Sigma V^\top$):** Optimal rank-$k$ low-rank approximation (Eckart–Young theorem), powering PCA, LoRA initialization, and pseudoinverses.

## 3. Conjugate Gradient (Hestenes & Stiefel, 1952) — Solving Million-Variable Sparse SPD Systems
Direct LU on a $10^6 \times 10^6$ finite-element mesh destroys sparsity ("fill-in") and exhausts terabytes of RAM. **Conjugate Gradient (CG)** minimizes $\frac{1}{2}x^\top A x - b^\top x$ using only **matrix-vector products $Ap$** along $A$-orthogonal search directions ($p_i^\top A p_j = 0$):
- In exact arithmetic, CG converges in at most $n$ steps; in practice, error shrinks as $\left(\frac{\sqrt{\kappa}-1}{\sqrt{\kappa}+1}\right)^k$, converging in tens of iterations with a good preconditioner!

## 4. Convex Optimization & Linear Programming (Simplex & Duality)
- **Linear Programming (Dantzig Simplex, 1947; Interior-Point Karmarkar, 1984):** Optimizes $c^\top x$ subject to $Ax \le b, x \ge 0$ by walking vertices of a convex polytope. **Strong Duality** unifies Max-Flow = Min-Cut and Zero-Sum Game Minimax!
- **First-Order ML Optimizers:** SGD with Momentum vs. **Adam** (adaptive per-parameter first/second moment estimates with bias correction).
- **Verified Execution:** `test_v7_03_numerical_linalg_cg_lu_kahan` verifies LU with partial pivoting, Gram–Schmidt QR orthogonality ($Q^\top Q = I$), Conjugate Gradient SPD convergence to $10^{-10}$, and Kahan Summation precision gain over naive summation.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (collapsible outline left, serif prose + interactive labs center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search and breadcrumb bar.
- **Interactive Modules:** Tabs for `[Discovery Mystery]` | `[Proofs & Counterexamples]` | `[Executable Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive spoiler-free hint stepper; light/dark design tokens (`design-tokens.json`); WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, and skeleton/offline states.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

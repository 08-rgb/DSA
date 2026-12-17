# Specialized Domains — Ray Tracing BVH, Robotics RRT* & Kalman Filter, Bioinformatics FM-Index, and Quantum Simulation

**Canonical ID:** `FRONTIER-GRAPHICS-ROBOTICS-BIO-QUANTUM-001` | **Internal Milestone:** V9 (Phase J) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** S. Karaman & E. Frazzoli (2011), *"Sampling-Based Algorithms for Optimal Motion Planning"* (RRT*), *IJRR* (`https://arxiv.org/abs/1105.1186`).

## 1. Computer Graphics: Ray Tracing BVH with Surface Area Heuristic (SAH)
Testing every ray against $10^7$ triangles takes hours per frame. A **Bounding Volume Hierarchy (BVH)** wraps triangle subsets in axis-aligned bounding boxes (AABBs), choosing split planes via the **Surface Area Heuristic**:
$$C_{\text{split}} = C_{\text{trav}} + \frac{SA(L)}{SA(P)} N_L C_{\text{isect}} + \frac{SA(R)}{SA(P)} N_R C_{\text{isect}},$$
cutting ray-triangle intersections from $O(N)$ to $O(\log N)$ via **Möller–Trumbore** barycentric ray-triangle intersection (NVIDIA OptiX, Intel Embree, Pixar RenderMan).

## 2. Robotics: RRT* Motion Planning & Kalman Filter State Estimation
- **RRT vs. RRT* (Karaman & Frazzoli, 2011):** Standard RRT rapidly explores high-dimensional configuration spaces ($C$-space) with probabilistic completeness, but produces jagged suboptimal paths. **RRT*** adds a **local rewiring step** within radius $r_n = \gamma (\frac{\log n}{n})^{1/d}$, guaranteeing **asymptotic optimality** almost surely!
- **Kalman Filter (Rudolf Kalman, 1960):** Optimal recursive Bayesian estimator for linear Gaussian dynamics: alternates **Predict** ($\hat{x}_{k|k-1} = F \hat{x}_{k-1}, P_{k|k-1} = FPF^\top + Q$) and **Update** via the **Kalman Gain** $K_k = P H^\top (H P H^\top + R)^{-1}$, powering Apollo lunar navigation, GPS/IMU sensor fusion, and autonomous vehicles.

## 3. Bioinformatics: Smith–Waterman Local Alignment & FM-Index Backward Search
- **Smith–Waterman (1981):** Local sequence alignment DP clamping negative scores to `0` (`H[i][j] = max(0, H[i-1][j-1]+s, H[i-1][j]-gap, H[i][j-1]-gap)`) with traceback from the maximum cell to recover conserved gene motifs.
- **FM-Index (Ferragina & Manzini, 2000):** Combines **BWT** with $O(1)$ `rank` checkpoints (`Occ(c, i)`) to answer exact substring counts across a 3-billion-base-pair genome in **$O(|P|)$** backward steps!

## 4. Quantum Statevector Simulation: Grover's Amplitude Amplification
An $n$-qubit register is a unit vector $|\psi\rangle \in \mathbb{C}^{2^n}$. Applying Hadamard $H^{\otimes n}$ creates uniform superposition; alternating a phase-flip oracle $O_f$ and diffusion operator $2|s\rangle\langle s| - I$ rotates $|\psi\rangle$ toward the marked state in $\lfloor \frac{\pi}{4}\sqrt{N} \rfloor$ iterations—raising success probability on $N=16$ ($n=4$ qubits) from $1/16 = 6.25\%$ to **$>96\%$ in just 3 iterations**!
- **Verified Execution:** `test_v9_02_bvh_kalman_smith_waterman_fmindex_grover` executes Möller–Trumbore ray-triangle intersection, 1D Kalman Filter variance contraction, Smith–Waterman local alignment + traceback, FM-Index backward search count, and 4-qubit Grover amplitude amplification (`P(target) > 0.95` in 3 iterations)!
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** 3-column desktop reading shell (collapsible outline left, serif prose + domain lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Domain Mystery]` | `[Mathematical Foundations]` | `[Verified Reference Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive hint controls; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, and `prefers-reduced-motion` support.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

# Compiler Algorithms — Dominators, SSA Form, Liveness Dataflow, and Graph-Coloring Register Allocation

**Canonical ID:** `COMP-SSA-REGALLOC-001` | **Internal Milestone:** V8 (Phase H) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** R. Cytron, J. Ferrante, B. K. Rosen, M. N. Wegman, F. K. Zadeck (1991), *"Efficiently Computing Static Single Assignment Form and the Control Dependence Graph,"* *ACM TOPLAS* 13(4):451–490 (`https://www.cs.utexas.edu/~pingali/CS380C/2010/papers/ssaCytron.pdf`).

## 1. Static Single Assignment (SSA) Form — Why LLVM, GCC, V8, and Go All Use It
In imperative source code, a variable `x` is reassigned repeatedly across branches and loops, forcing every optimizer pass to track complex $O(N^2)$ def-use chains. In **SSA Form (Cytron et al., 1991)**, every variable is assigned **exactly once** (`x1`, `x2`, `x3`), and wherever control-flow paths merge, a synthetic **$\phi$-function** (`x3 = phi(x1, x2)`) selects the incoming version.
- **Where to Place $\phi$-Nodes (Minimal SSA):** Compute the **Dominator Tree** of the Control-Flow Graph (CFG) and each block's **Dominance Frontier** $\text{DF}(X)$ (the first join nodes where $X$'s dominance ends). Placing $\phi$-nodes at the iterated dominance frontier $\text{DF}^+$ runs in nearly linear time and unlocks sparse constant propagation, dead-code elimination, and global value numbering.

## 2. Liveness Analysis & Chaitin–Briggs Graph-Coloring Register Allocation
A CPU has only ~16–32 fast architectural registers, while a function may have hundreds of live SSA values.
1. **Backward Dataflow Liveness Fixed-Point:** $\text{out}[B] = \bigcup_{S \in \text{succ}(B)} \text{in}[S]$ and $\text{in}[B] = \text{use}[B] \cup (\text{out}[B] \setminus \text{def}[B])$, iterated to fixed point.
2. **Interference Graph:** Add an edge $(u, v)$ whenever variables $u$ and $v$ are **simultaneously live** (cannot share a register).
3. **Chaitin–Briggs $k$-Coloring Heuristic:** Repeatedly remove any vertex with degree $< k$ onto a stack (trivially colorable!). If all remaining vertices have degree $\ge k$, optimistically push a spill candidate; then pop and greedily assign colors (registers). When a node cannot be colored, spill it to stack RAM.
- **Verified Execution:** `test_v8_03_compiler_liveness_and_regalloc` computes exact liveness fixed-points on a branching CFG, constructs the interference graph, and verifies valid $k$-coloring with zero adjacent register conflicts.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (outline left, prose + systems lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Systems Mystery]` | `[Algorithms & Invariants]` | `[Verified Reference Code]` | `[Production Source Evidence]` | `[Worked Problems]`; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, `prefers-reduced-motion` fallback.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

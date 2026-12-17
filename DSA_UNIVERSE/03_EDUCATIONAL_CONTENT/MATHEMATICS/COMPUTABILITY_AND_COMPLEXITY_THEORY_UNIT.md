# Computability and Computational Complexity Theory — From Turing Machines to P, NP, PSPACE, and PCP

**Canonical ID:** `MATH-COMPLEXITY-THEORY-001` | **Internal Milestone:** V7 (Phase G) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)

## 1. What Computers Cannot Compute: Diagonalization & the Halting Problem (Turing, 1936)
Suppose a decider `H(P, x)` returns `True` iff program `P` halts on input `x`. Construct the diagonal program `D(P)`: run `H(P, P)`; if it returns `True`, enter an infinite loop; otherwise halt immediately. Now ask: **does `D(D)` halt?**
- If `D(D)` halts $\implies$ `H(D, D) == True` $\implies$ `D(D)` loops forever (contradiction).
- If `D(D)` loops $\implies$ `H(D, D) == False` $\implies$ `D(D)` halts (contradiction).
Therefore **no algorithm `H` can exist**. **Rice's Theorem (1953)** generalizes this dramatically: *every* non-trivial semantic property of a program's behavior (e.g., "does this program ever dereference null?", "are these two programs equivalent?") is undecidable!

## 2. The Complexity Landscape
| Class | Formal Definition | Canonical Complete / Representative Problems |
|---|---|---|
| **L / NL** | $O(\log n)$ deterministic / nondeterministic space | Undirected connectivity (Reingold, 2005 in L), Directed $s$-$t$ reachability (NL-complete) |
| **P** | Polynomial time $O(n^k)$ | Shortest paths, Max-Flow, Linear Programming, Primality (AKS, 2002) |
| **NP** | Polynomial-time verifiable certificate | SAT (Cook–Levin, 1971), 3-SAT, Clique, Vertex Cover, TSP, Subset Sum |
| **co-NP** | Complement of NP (short disproof / counterexample) | TAUTOLOGY, Unsatisfiability (UNSAT) |
| **BPP** | Polynomial time with 2-sided bounded error $\le 1/3$ | Polynomial Identity Testing (Schwartz–Zippel) |
| **PSPACE** | Polynomial memory (arbitrary time) | Quantified Boolean Formulas (TQBF), Generalized Chess/Go, Regex Equivalence |
| **EXP** | Exponential time $O(2^{n^k})$ | Proven strictly larger than P by the Time Hierarchy Theorem ($P \subsetneq \text{EXP}$) |

## 3. Karp's Reductions & The PCP Theorem (Hardness of Approximation)
- **Cook–Levin (1971) & Karp (1972):** Established that a polynomial-time solver for *any* single NP-complete problem would solve *all* of NP in polynomial time.
- **PCP Theorem (Arora–Lund–Motwani–Sudan–Szegedy, 1998):** Every NP proof can be rewritten so a verifier checks only **$O(1)$ random bits** of the proof! Shocking corollary: not only is MAX-3SAT NP-hard to solve exactly, even **approximating it beyond $7/8 + \epsilon$** is NP-hard!
- **Verified Execution:** `test_v7_04_sat_reduction_and_2sat_implication` verifies exact polynomial-time 2-SAT via Tarjan SCC on the implication graph ($\neg x \to y, \neg y \to x$) vs. brute-force truth-table solver.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (collapsible outline left, serif prose + interactive labs center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search and breadcrumb bar.
- **Interactive Modules:** Tabs for `[Discovery Mystery]` | `[Proofs & Counterexamples]` | `[Executable Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive spoiler-free hint stepper; light/dark design tokens (`design-tokens.json`); WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, and skeleton/offline states.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

# Splay Trees, Treaps, and Mergeable Heaps (Binomial, Fibonacci, Pairing)

**Canonical ID:** `DS-TREAP-SPLAY-HEAPS-001` | **Phase:** E | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)  
**Primary Sources:**
- D. D. Sleator & R. E. Tarjan (1985), *"Self-Adjusting Binary Search Trees,"* *JACM* 32(3):652–686 (`https://www.cs.cmu.edu/~sleator/papers/self-adjusting.pdf`).
- R. Seidel & C. R. Aragon (1996), *"Randomized Search Trees"* (Treaps) (`https://faculty.washington.edu/aragon/pubs/rst96.pdf`).
- M. L. Fredman & R. E. Tarjan (1987), *"Fibonacci Heaps and Their Uses in Improved Network Optimization Algorithms,"* *JACM* 34(3):596–615 (`https://web.eecs.umich.edu/~pettie/matching/Fredman-Tarjan-Fibonacci-Heaps.pdf`).

## 1. Splay Trees — Self-Adjusting Balance Without Storing Heights or Colors
Every access to node $x$ **splays** $x$ to the root using paired double rotations (**Zig-Zig** and **Zig-Zag**, NOT naive single move-to-root rotations which fail to halve path lengths!).
- **Amortized Theorem (Access Lemma):** Every operation takes $O(\log n)$ amortized time, *plus* Splay Trees satisfy the **Working-Set Property** (recently accessed keys are found in $O(\log t)$ where $t$ is the number of distinct keys accessed since the last lookup—ideal for skewed Zipfian caches and Link-Cut Trees!).

## 2. Treaps (Tree + Heap) — Randomized Balance & Implicit Sequence Splicing
Each node holds a BST `key` and a random `priority` satisfying the heap invariant (`parent.prio > child.prio`). By uniqueness of Cartesian trees, a Treap has the **exact same shape** as a BST formed by inserting keys in random priority order—guaranteeing $O(\log n)$ expected height with **fewer than 2 rotations per update** (Seidel & Aragon, 1996).
- **Two Universal Primitives (`split` and `merge`):** Every operation (insert, delete, range reverse, cut-and-paste text buffer) reduces to `split(T, key)` and `merge(L, R)` in ~15 lines of code!

## 3. Mergeable Heaps: Binomial, Fibonacci, and Pairing Heaps
| Heap | `push` | `pop_min` | `decrease_key` | `merge` | Practical Reality |
|---|---|---|---|---|---|
| Binary / 4-ary Heap | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | $O(n)$ | Fastest in practice for Dijkstra due to contiguous array locality |
| Binomial Heap | $O(1)$ amort. | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | Clean binary-addition forest analogy |
| Fibonacci Heap | $O(1)$ amort. | $O(\log n)$ amort. | **$O(1)$ amort.** | $O(1)$ | Achieves theoretical $O(E + V\log V)$ Dijkstra, but high pointer overhead |
| **Pairing Heap** | $O(1)$ | $O(\log n)$ amort. | $o(\log n)$ | $O(1)$ | Simplest pointer heap; outperforms Fibonacci heaps in almost all real benchmarks |

- **Verified Execution:** `test_31_treap_split_merge` tests Treap `split`, `merge`, `insert`, `erase`, and order-statistic queries across 300 randomized operations against Python `sorted(set)`.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

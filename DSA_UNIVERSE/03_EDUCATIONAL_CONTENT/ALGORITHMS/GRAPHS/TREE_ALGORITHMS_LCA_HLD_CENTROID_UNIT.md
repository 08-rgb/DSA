# Advanced Tree Algorithms — Binary Lifting LCA, Heavy-Light Decomposition, and Centroid Decomposition

**Canonical ID:** `ALG-TREE-ADV-001` | **Phase:** F | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Lowest Common Ancestor (LCA) — Two Gold-Standard Approaches
1. **Binary Lifting ($O(N \log N)$ build, $O(\log N)$ query):** Precomputes `up[k][u]` = the $2^k$-th ancestor of `u` via `up[k][u] = up[k-1][up[k-1][u]]`. To find `LCA(u, v)`, lift the deeper node to equal depth, then jump both upward from $k = \lfloor \log_2 N \rfloor$ down to $0$ whenever `up[k][u] != up[k][v]`. Also computes **path aggregates** (max edge weight on path $u \to v$) in $O(\log N)$!
2. **Euler Tour + Sparse Table ($O(N \log N)$ build, $O(1)$ query):** Records vertices in DFS Euler tour order; `LCA(u, v)` is simply the minimum-depth vertex between the first appearances of `u` and `v`!

## 2. Heavy-Light Decomposition (HLD — Sleator & Tarjan, 1983)
How do you support **path updates and path queries** on a tree of $2 \times 10^5$ nodes? For every node $u$, mark the edge to its **largest subtree child** as a **heavy edge** and all other child edges as **light edges**.
- **Key Structural Theorem:** Every time a path crosses a light edge moving toward the root, the subtree size **at least doubles**! Therefore any root-to-leaf path crosses **at most $\lfloor \log_2 N \rfloor$ light edges**, decomposing the tree into contiguous heavy chains laid flat in a single array!
- Coupling HLD with a **Segment Tree** answers arbitrary path queries/updates in **$O(\log^2 N)$** time (and $O(\log N)$ for subtree queries).

## 3. Centroid Decomposition (Divide-and-Conquer on Trees)
Every tree of size $N$ has a **Centroid** vertex $c$ whose removal leaves every remaining component of size $\le N / 2$. Recursively decomposing components builds a **Centroid Tree of height $\le \log_2 N$**—turning $O(N^2)$ all-pairs tree path counting ("count paths of exact length $K$") into **$O(N \log N)$**!
- **Verified Execution:** `test_38_lca_binary_lifting` verifies Binary Lifting LCA and tree path distance queries against naive parent-walk LCA across random trees.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

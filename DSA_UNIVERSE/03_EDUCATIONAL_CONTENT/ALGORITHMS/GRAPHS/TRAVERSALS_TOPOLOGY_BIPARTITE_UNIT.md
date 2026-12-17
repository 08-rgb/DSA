# Graph Representations, BFS, DFS, Topological Sort, Cycle Detection, and Bipartite Graphs

**Canonical ID:** `ALG-GRAPH-CORE-001` | **Phase:** F | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Representation Trade-Offs
- **Adjacency List:** $O(V + E)$ space; default for sparse graphs ($E \ll V^2$).
- **Compressed Sparse Row (CSR):** Static flat arrays `offsets[V+1]` + `edges[E]` — eliminates pointer chasing and powers GPU graph libraries (`cuGraph`) and routing engines.
- **Adjacency Matrix:** $O(V^2)$ space, $O(1)$ edge check; best only for dense small graphs ($V \le 2000$) or bitset-accelerated transitive closure.

## 2. BFS vs. DFS — Two Fundamental Search Orders
- **Breadth-First Search (Queue, $O(V+E)$):** Explores layer-by-layer; guarantees **shortest path in unweighted graphs** and supports **0-1 BFS** (using a Deque: push weight-0 edges to front, weight-1 edges to back for $O(V+E)$ shortest paths!).
- **Depth-First Search (Stack/Recursion, $O(V+E)$):** Classifies directed edges into **Tree, Back, Forward, and Cross** edges. A directed graph has a **cycle if and only if DFS encounters a Back Edge** to a currently active (`GRAY`) ancestor!

## 3. Topological Sort & Bipartite 2-Coloring
- **Kahn's Algorithm (In-Degree Queue, $O(V+E)$):** Repeatedly pops vertices with `in_degree == 0`. If fewer than $V$ vertices are emitted, the graph **contains a directed cycle** (powers `Make`, `Bazel`, `npm`, and spreadsheet formula recalculation).
- **Bipartite Check:** A graph is bipartite (2-colorable) **if and only if it contains no odd-length cycle**—tested in one $O(V+E)$ BFS/DFS coloring pass.
- **Verified Execution:** `test_35_graph_core_topo_bipartite` verifies BFS shortest paths, Kahn's topological sort + cycle detection, and bipartite odd-cycle detection.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

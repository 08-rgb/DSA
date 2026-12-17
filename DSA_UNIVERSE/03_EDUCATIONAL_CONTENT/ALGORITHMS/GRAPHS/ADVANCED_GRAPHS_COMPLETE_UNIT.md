# Advanced Graph Algorithms — Tarjan SCC, Bellman–Ford, A*, DSU/Kruskal, and Dinic Max Flow

**Canonical IDs:** `alg.tarjan_scc`, `alg.bellman_ford`, `alg.a_star`, `alg.kruskal_mst`, `ds.dsu`, `alg.dinic_max_flow` | **Maturity Level:** Level 8 (DSU/Kruskal `verified_executed` in `test_18_dsu_and_kruskal_mst`; all others primary-source verified)  
**Primary Sources:**
- R. E. Tarjan (1972), *"Depth-First Search and Linear Graph Algorithms,"* *SIAM J. Comput.* 1(2):146–160 (`https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf`).
- R. E. Tarjan (1975), *"Efficiency of a Good But Not Linear Set Union Algorithm,"* *JACM* 22(2):215–225 (`https://www.semanticscholar.org/paper/Efficiency-of-a-Good-But-Not-Linear-Set-Union-Tarjan/449230e4ebcf6ba071636e07cdca76ef85213a43`).
- P. E. Hart, N. J. Nilsson, B. Raphael (1968), *"A Formal Basis for the Heuristic Determination of Minimum Cost Paths,"* *IEEE Trans. SSC* 4(2) (`https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf`).
- E. A. Dinic (1970), *"Algorithm for Solution of a Problem of Maximum Flow in Networks with Power Estimation,"* *Soviet Math. Dokl.* 11:1277–1280 (`https://jgrapht.org/javadoc-1.3.0/org/jgrapht/alg/flow/DinicMFImpl.html`).

## 1. Tarjan's Strongly Connected Components ($O(V + E)$ Single DFS)
In a directed graph, two vertices belong to the same **Strongly Connected Component (SCC)** if each is reachable from the other. Condensing every SCC into a single super-node produces a **DAG** (essential for 2-SAT solvers, compiler dead-code/call-graph analysis, and package dependency resolution).
- Tarjan maintains a discovery timestamp `tin[u]`, an active recursion stack, and `low[u]` = minimum `tin` reachable from `u`'s DFS subtree via at most one back/cross edge to a vertex still **on the active stack**.
- Whenever `low[u] == tin[u]`, `u` is the root of an SCC; pop the stack down to `u` to emit the entire component in reverse topological order.

## 2. Bellman–Ford & Negative Cycle Detection ($O(VE)$)
Any simple shortest path has at most $V - 1$ edges. Relaxing **all** $E$ edges $V - 1$ times propagates true shortest paths even across negative edges. Running a $V$-th relaxation pass detects a reachable **negative-weight cycle** if any distance still decreases (used in currency arbitrage detection and routing protocols).

## 3. A* Search — Guided Shortest Paths
A* expands the node minimizing $f(u) = g(u) + h(u)$, where $g(u)$ is exact cost from start and $h(u)$ estimates remaining cost to goal.
- **Admissibility:** $0 \le h(u) \le h^*(u)$ guarantees optimality.
- **Consistency (Monotonicity):** $h(u) \le w(u, v) + h(v)$ ensures A* is equivalent to Dijkstra on reweighted non-negative edges $w'(u,v) = w(u,v) + h(v) - h(u) \ge 0$, so each node is expanded at most once.

## 4. Disjoint Set Union (Union-Find) & Kruskal's MST
Combining **Union by Rank/Size** with **Path Compression** gives $m$ operations on $n$ elements in $O(m \, \alpha(n))$ time (Tarjan, 1975), where $\alpha(n)$ is the inverse Ackermann function ($\alpha(n) \le 4$ for every $n$ up to the number of atoms in the observable universe). Kruskal's algorithm sorts edges in $O(E \log E)$ and uses DSU to greedily add safe cut-crossing edges (proven optimal via the Cut Property).

## 5. Dinic's Maximum Flow Algorithm ($O(V^2 E)$, $O(E\sqrt{V})$ on Unit Networks)
Edmonds–Karp augments one shortest path at a time ($O(VE^2)$). Dinic (1970) runs BFS once to build a **Level Graph** (edges where $\text{level}[v] = \text{level}[u] + 1$), then uses DFS with a **current-arc pointer** to find a **blocking flow** saturating all shortest augmenting paths simultaneously. Because the source-to-sink distance strictly increases after each phase, there are at most $V - 1$ phases. On bipartite matching (unit-capacity networks), Dinic automatically achieves Hopcroft–Karp's **$O(E\sqrt{V})$** bound.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

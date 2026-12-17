# All-Pairs Shortest Paths, MST Family (Prim/Borůvka), Network Flow, and Bipartite Matching

**Canonical ID:** `ALG-GRAPH-APSP-FLOW-001` | **Phase:** F | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)  
**Primary Sources:**
- A. V. Goldberg & R. E. Tarjan (1988), *"A New Approach to the Maximum-Flow Problem"* (Push-Relabel), *JACM* (`https://scholar.archive.org/work/b2b14ee3-c422-44ec-b6e8-75808fb33dd6`).
- J. E. Hopcroft & R. M. Karp (1973), *"An $n^{5/2}$ Algorithm for Maximum Matchings in Bipartite Graphs,"* *SIAM J. Comput.* 2(4):225–231 (`https://dblp.org/rec/journals/siamcomp/HopcroftK73`).

## 1. All-Pairs Shortest Paths & Bidirectional Search
- **Floyd–Warshall ($O(V^3)$):** DP over intermediate vertex set $\{1\dots k\}$: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`. Crucially, the outer loop **must** iterate over `k` first!
- **Johnson's Algorithm ($O(V^2 \log V + VE)$):** Runs Bellman–Ford once from a super-source to compute potentials $h(v)$, reweights every edge to non-negative $w'(u,v) = w(u,v) + h(u) - h(v) \ge 0$, then runs Dijkstra from every vertex—beating Floyd–Warshall dramatically on sparse graphs with negative edges!
- **Bidirectional BFS / Dijkstra:** Expanding simultaneously from source $s$ and target $t$ reduces explored nodes from $O(b^d)$ to **$O(b^{d/2})$** (a $1000\times$ reduction at $b=10, d=6$!).

## 2. MST Family Beyond Kruskal: Prim & Borůvka
- **Prim's Algorithm ($O((V+E)\log V)$):** Grows a single connected tree from one root via a min-heap (faster than Kruskal on dense graphs).
- **Borůvka's Algorithm (1926 — Oldest MST Algorithm!):** In each round, *every* component simultaneously selects its lightest outgoing edge and merges—halving the number of components per round ($\le \lceil \log_2 V \rceil$ rounds, $O(E \log V)$). **Why it is back in fashion:** Naturally **massively parallel** on GPUs and distributed Spark/Pregel clusters!

## 3. Max-Flow / Min-Cut & Bipartite Matching
By the **Max-Flow Min-Cut Theorem (Ford & Fulkerson, 1956)**, the maximum flow from $s$ to $t$ equals the minimum capacity of any $s$-$t$ cut:
- **Edmonds–Karp:** Shortest-augmenting-path BFS, $O(VE^2)$.
- **Dinic (1970):** Level graph + blocking flow, $O(V^2 E)$ (and $O(E\sqrt{V})$ on unit capacities).
- **Push–Relabel (Goldberg & Tarjan, 1988):** Maintains a preflow and vertex heights, pushing excess locally from higher to lower vertices; $O(V^2\sqrt{E})$ with highest-label selection—fastest on dense flow networks.
- **Hopcroft–Karp (1973):** Finds a maximal set of vertex-disjoint shortest augmenting paths per BFS phase for maximum bipartite matching in **$O(E\sqrt{V})$**.
- **Verified Execution:** `test_36_floyd_prim_dinic_matching` verifies Floyd–Warshall, Prim's MST (matching Kruskal), and Dinic's Max Flow / Bipartite Matching.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

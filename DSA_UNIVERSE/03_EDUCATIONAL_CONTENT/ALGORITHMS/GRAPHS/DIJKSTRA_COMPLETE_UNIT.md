# Dijkstra's Algorithm — Complete Educational & Website Specification (`ALG-GRAPH-DIJKSTRA-001`)

**Canonical ID:** `ALG-GRAPH-DIJKSTRA-001` | **Route:** `/algorithms/dijkstra`  
**Prerequisites:** `DS-GRAPH-001`, `DS-HEAP-BINARY-001`  
**Chapter Accent Override:** `--accent-graphs` (`#059669` light / `#34D399` dark — Emerald Route)

---

## PART A: EDUCATIONAL SPECIFICATION

### 1. Opening Mystery: The Fastest Railway Route Across Indian Cities
Imagine routing an express train from Delhi to Bengaluru across a weighted rail network where every track segment takes a positive number of hours. BFS finds the fewest *stops*, not the fastest *time* — a 1-stop route might take 38 hours while a 3-stop route takes 24 hours. How do we expand outward in order of **total elapsed time** rather than hop count?

### 2. Guided Discovery & Exchange-Argument Proof
- **Core Idea:** Maintain a set $S$ of **settled** vertices whose shortest distances from source $s$ are permanently finalized. Repeatedly pick the unsettled vertex $u \notin S$ with minimum tentative distance $d[u]$, settle $u$, and **relax** all outgoing edges $(u, v, w)$: if $d[u] + w < d[v]$, set $d[v] = d[u] + w$.
- **Proof of Correctness (Contradiction + Non-Negativity):** Suppose $u$ is the *first* vertex settled with $d[u] > \delta(s, u)$ (true shortest distance). Consider a true shortest path $s \leadsto x \to y \leadsto u$ where $x \in S$ and $y \notin S$ is the first unsettled vertex on that path. Because $x$ was settled correctly, $d[y] \le d[x] + w(x,y) = \delta(s, y)$. Because **all edge weights are non-negative**, $\delta(s, y) \le \delta(s, u) < d[u]$, so $d[y] < d[u]$. Contradiction — the priority queue would have extracted $y$ before $u$!

### 3. Complexity Across Priority Queue Implementations
| Priority Queue | Time Complexity | Practical Verdict |
| :--- | :--- | :--- |
| Unsorted Array (Dijkstra 1959 original) | $O(V^2 + E)$ | Optimal for dense graphs ($E = \Theta(V^2)$) |
| Binary Min-Heap (lazy deletion) | $O((V + E) \log V)$ | Best general-purpose choice; cache-friendly |
| $d$-ary Heap ($d = 4$) | $O((V + E) \log_d V)$ | Frequently beats binary & Fibonacci heaps in practice |
| Fibonacci Heap (Fredman & Tarjan 1987) | $O(E + V \log V)$ | Theoretically optimal for sparse graphs; high pointer overhead |

### 4. Failure Mode: Negative Edge Weights
Construct 3-node graph: $A \to B$ (weight `2`), $A \to C$ (weight `5`), $C \to B$ (weight `-10`). Dijkstra settles $B$ at distance `2` first, missing the path $A \to C \to B$ of cost `-5`. Leads directly to **Bellman–Ford** (`ALG-GRAPH-BELLMAN-001`) and **A*** (`ALG-GRAPH-ASTAR-001`).

### 5. Reference Implementation (Reviewed / Unexecuted)
```python
# Evidence Tier: educational_simplification | Status: reviewed_unexecuted
import heapq

def dijkstra(adj: dict[int, list[tuple[int, int]]], src: int) -> dict[int, int]:
    dist = {src: 0}
    pq = [(0, src)]  # (distance, node)
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")):
            continue  # lazy deletion of stale heap entry
        for v, w in adj.get(u, []):
            if w < 0:
                raise ValueError("Dijkstra requires non-negative edge weights")
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist
```

### 6. Verified Historical Source
- **Primary Paper:** E. W. Dijkstra, *"A Note on Two Problems in Connexion with Graphs,"* *Numerische Mathematik* 1, pp. 269–271 (1959) (`SRC-PAPER-DIJKSTRA-1959`).

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Interactive Graph Lab (`VIZ-GRAPH-DIJKSTRA-001`):** Interactive node-edge canvas paired with a live **Min-Heap Priority Queue** drawer and a `dist[]` table.
- **Concrete Interactions:**
  - **Wavefront Visualization:** Settled nodes turn solid emerald (`★` badge); frontier nodes in the heap pulse amber with their current tentative `dist[v]`.
  - **Negative Edge Failure Injector:** One-click button adds edge `C -> B (-10)` and lets learner run Dijkstra vs. Bellman-Ford side-by-side to witness the exact moment the greedy invariant breaks.
  - **Editable Graph:** Drag nodes, click edges to edit weights, or switch preset graphs (`Indian Rail Network`, `Dense Grid`, `Negative Trap`).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Dijkstra's Algorithm complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

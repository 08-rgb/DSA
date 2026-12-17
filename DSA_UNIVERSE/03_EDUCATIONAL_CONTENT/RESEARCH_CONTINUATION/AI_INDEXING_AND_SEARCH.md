# The route that looks shorter

**Units:** AI-SEARCH-ASTAR-001 and AI-VEC-EXACT-TOPK-001. **Display:** [Search and Retrieval laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

## A wheelchair-accessible museum route

Two corridors look shorter than a ramp but include a locked door. Exploring paths in order of current distance is sound with nonnegative costs. Can a floor plan guide the search? Let $g(v)$ be the best discovered cost and $h(v)$ a lower bound on the remaining cost. The heap orders by $g+h$. An optimal path always has an open prefix with $g+h$ no greater than optimal cost until it is found. If a goal is removed with a greater cost, that open prefix contradicts heap order. This argument allows reopening vertices when $h$ is admissible but inconsistent. Consistency $h(u)\le w(u,v)+h(v)$ gives nonnegative reweighted edges and permits settling each vertex once. A Euclidean heuristic can fail if the map uses different distance units or permits a jump shortcut. With zero heuristic, the algorithm is Dijkstra.

```{.python #PY-ASTAR-001}
from heapq import heappop, heappush
from itertools import count


def astar_distance(adj, start, goal, heuristic):
    sequence = count()
    best = {start: 0}
    queue = [(heuristic(start), next(sequence), 0, start)]
    while queue:
        _, _, distance, node = heappop(queue)
        if best[node] != distance:
            continue
        if node == goal:
            return distance
        for target, weight in adj.get(node, ()):
            candidate = distance + weight
            if candidate < best.get(target, float("inf")):
                best[target] = candidate
                priority = candidate + heuristic(target)
                heappush(queue, (priority, next(sequence), candidate, target))
    return None
```

The contract is a finite directed adjacency map, hashable vertices, nonnegative finite edge weights and an admissible finite heuristic with $h(goal)=0$. The serial key keeps tied priorities independent of vertex comparability. Missing vertices have no outgoing arcs. The function returns a numeric distance or `None` for unreachable. Store predecessors to recover a route. With consistent $h$, each vertex expands once, each edge can enqueue at most once and the lazy binary heap bound is $O((V+E)\log(2+E))$ time with up to $O(V+E)$ working memory. Reopening can increase work substantially. On grids with uniform four-axis costs, Manhattan distance often gives useful bounds. IDA* trades the heap for repeated thresholded depth-first passes and requires explicit cycle control.

Minimax asks a different question. Every depth alternates between players with opposing payoffs. Alpha–beta discards a branch when an ancestor already has a line at least as good; move ordering affects savings while fixed-depth minimax value remains unchanged. MCTS samples continuations, balances exploration and exploitation and estimates values under its chosen rollout policy. HMM forward inference sums over predecessor state probabilities while Viterbi takes a max and stores backpointers. The latter returns one most probable path; per-time marginal modes can form a different path, potentially impossible under the transition matrix.

## A relevant neighbor can be far away

A semantic search system stores document vectors. Exact squared Euclidean search scans all $N$ vectors of dimension $d$, retains $k$ best items and breaks ties by original index. No square roots are needed for the order. Cosine relevance on unit vectors gives the same order since $\|x-y\|^2=2-2x^Ty$. Without unit normalization the substitution is wrong. With `q=(1,0)`, vectors `(3,0)` and `(1,1)` produce opposite rankings under cosine similarity and Euclidean distance.

A bounded max-heap keeps the worst retained pair at its root. If a new pair is better, replace the worst; induction over the scan proves the heap contains the $k$ smallest seen. Complexity is $O(Nd+N\log(1+k)+k\log(1+k))$ time and $O(k)$ extra memory, assuming fixed-width coordinates and one row accessible at a time. Faiss v1.9.0 `faiss/IndexFlat.cpp`, `IndexFlat::search`, dispatches by metric, including squared L2 and inner product. Batch kernels can change rounding and tie behavior, so compare IDs under a documented tie policy.

An approximate approach spends less work on distant candidates. IVF narrows probes to selected coarse centroids, HNSW traverses a hierarchical proximity graph, and PQ stores quantized subvector codes for table lookup of approximate distances. DiskANN architects searches around a graph and storage access pattern. Filtering after approximate search can discard all retrieved candidates even when matching records exist. Compare filtered exact search with filtered ANN under the same relevance definition, query distribution and selectivity. Recall@$k$ measures overlap with an exact target set under a tie policy. Use latency percentiles, query batch size, memory and index build/update cost. No particular implementation winner follows from these mechanisms alone.

The route heuristic supplies a lower-bound proof, while most ANN exploration policies offer empirical recall tradeoffs. Both benefit from a simple oracle. See the [original A* reopening problem](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

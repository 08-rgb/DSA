# Reconstructing a match and skipping a scene

A conservator compares two hand-copied catalog numbers. One page omits several consecutive symbols. Penalizing each gap the same way can prefer a string of substitutions over a single missing run. A graphics engineer faces a related question about groups, trying to skip an entire cluster of objects through one bounding-box test.

## A local alignment with affine gaps

Use three states per cell. $M$ ends in a symbol pair, $X$ ends in a symbol from the first sequence aligned with a gap, and $Y$ ends in a gap aligned with a symbol from the second sequence. For this lab, a length-$\ell$ gap costs $g_o+(\ell-1)g_e$ with positive penalties. Adjacent opposite-direction gaps are excluded by the model, since the exercise only permits transitions from a paired state into a gap and between gaps of the same type. A different scoring model can allow them and needs different transitions. The pair state can start a new local alignment at any position. A pair extends the best state at the diagonal cell. A gap is opened from $M$ or extended from its own previous neighbor. With positive penalties a gap cannot improve the score of its immediately preceding state. For this reason the reported maximum can be taken in the pair state. With no positive alignment, return score zero with empty spans.

```{.python #PY-AFFINE-LOCAL-TRACE-001}
def affine_local_trace(first, second, match=2, mismatch=-1, open_cost=2, extend_cost=1):
    if open_cost <= 0 or extend_cost <= 0:
        raise ValueError("gap penalties must be positive")
    n, m = len(first), len(second)
    score = {}
    previous = {}
    best = (0, 0, 0, 0)
    absent = float("-inf")
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            paired = match if first[i-1] == second[j-1] else mismatch
            diagonal = [(0, None)]
            diagonal.extend((score.get((state, i-1, j-1), absent), (state, i-1, j-1))
                            for state in range(3))
            prefix_score, prefix_key = max(diagonal, key=lambda option: option[0])
            pair_key = (0, i, j)
            score[pair_key] = prefix_score + paired
            previous[pair_key] = prefix_key
            for state, di, dj in ((1, 1, 0), (2, 0, 1)):
                start = (0, i-di, j-dj)
                extend = (state, i-di, j-dj)
                start_value = score.get(start, absent) - open_cost
                extend_value = score.get(extend, absent) - extend_cost
                key = (state, i, j)
                if start_value >= extend_value:
                    score[key], previous[key] = start_value, start
                else:
                    score[key], previous[key] = extend_value, extend
            if score[pair_key] > best[0]:
                best = (score[pair_key], *pair_key)
    best_score, state, i, j = best
    if best_score == 0:
        return 0, (0, 0), (0, 0), ""
    end_i, end_j = i, j
    operations = []
    key = (state, i, j)
    while key is not None:
        state, i, j = key
        operations.append(("M", "D", "I")[state])
        key = previous[key]
    return best_score, (i-1, end_i), (j-1, end_j), "".join(reversed(operations))
```

The result returns half-open source spans and operation codes, with `M` for a pair including a mismatch, `D` for consuming only the first, and `I` only the second. The route takes the first row-major maximum and resolves predecessor ties by the recorded ordering. This makes regression inputs reproducible without promising unique optimal alignments. Inputs are finite sequences of comparable symbols and integer scores/penalties. Because every state decreases at least one index on traceback, no trace can cycle. Charging the open penalty on a state switch and the extension penalty on a same-state step gives exactly the recurrence's score. Time and storage are $O(nm)$, plus traceback length. A score-only routine can keep $O(m)$ state. For global alignment, initialize free-start states differently and select the final cell, not the best anywhere. For identical strings, no gap should improve a positive match score. Try `AAAXXXBBB` versus `AAABBB` at match 3, mismatch $-4$, open 4, extend 1. A three-symbol gap costs 6 and preserves six matches for score 12.

Generic sequence alignment applies to source documents and symbolic streams. Treat biological inference accuracy separately from scoring and implementation correctness. Biopython's pairwise tutorial documents global/local choices and distinct open/extend configuration; compare effective gap conventions before comparing outputs. For compressed search, a text index over a reversible transform uses symbol counts and occurrence ranks. If a pattern suffix occupies interval $[l,r)$, prepending $c$ produces $[C(c)+\operatorname{rank}_c(l),C(c)+\operatorname{rank}_c(r))$. The FM-index counts matches by interval length, while locating matches requires sampled suffix positions or another locating structure. Frequency codes such as Huffman compress by symbol distributions, while LZ families exploit repeated substrings. Arithmetic coding's interval update must keep finite-precision details separate from its ideal probability interpretation.

## A bounding union is a safe rejection test

A bounding volume hierarchy (BVH) encloses descendant primitives in a parent box. If a ray misses that box, it cannot hit a descendant. For a single axis a box defines an interval of allowed ray parameters. Intersect those intervals and keep nonnegative parameters. A parallel ray inside the slab imposes no bound; outside it, the result is empty. A tangent counts as a hit when entry equals exit. Initialize entry to zero. A line crossing entirely behind the origin then correctly misses. To teach this algorithm without a separate primitive intersector, the primitives themselves are axis-aligned closed boxes. A production BVH can wrap triangles, and a leaf still needs the exact primitive test.

```{.python #PY-BOX-BVH-001}
def box_union(boxes):
    return tuple((min(box[i][0] for box in boxes), max(box[i][1] for box in boxes))
                 for i in range(3))

def ray_box_entry(origin, direction, box):
    entry, exit_time = 0.0, float("inf")
    for coordinate, speed, (lo, hi) in zip(origin, direction, box):
        if speed == 0:
            if coordinate < lo or coordinate > hi:
                return None
            continue
        a, b = (lo - coordinate) / speed, (hi - coordinate) / speed
        entry = max(entry, min(a, b))
        exit_time = min(exit_time, max(a, b))
        if entry > exit_time:
            return None
    return entry

def build_box_bvh(boxes):
    def build(items):
        bounds = box_union([box for _, box in items])
        if len(items) == 1:
            return bounds, items[0][0], None
        axis = max(range(3), key=lambda i: bounds[i][1] - bounds[i][0])
        ordered = sorted(items, key=lambda item: sum(item[1][axis]))
        split = len(ordered) // 2
        return bounds, None, (build(ordered[:split]), build(ordered[split:]))
    return build(list(enumerate(boxes))) if boxes else None

def nearest_box_hit(origin, direction, root):
    best = None
    todo = [root] if root else []
    while todo:
        bounds, index, children = todo.pop()
        entry = ray_box_entry(origin, direction, bounds)
        if entry is None or (best is not None and entry > best[0]):
            continue
        if children is not None:
            todo.extend(children)
        else:
            candidate = (entry, index)
            if best is None or candidate < best:
                best = candidate
    return best
```

Inputs are finite 3D boxes with ordered endpoints and finite rays with nonzero direction and representable intermediate ratios. The directed parameter is not a physical distance unless direction has unit length. Build uses a sorted median split, covering every primitive exactly once in disjoint leaf sets, and takes worst-case $O(n\log^2 n)$ due to re-sorting at each depth. The result stores $O(n)$ nodes. Worst-case traversal visits every leaf, as when boxes heavily overlap. To trim traversal, visit the nearer-entry child first or apply the surface area heuristic (SAH) discussed in [the companion chapter](SPECIALIZED_ALGORITHMS.md). A tie uses the smaller original primitive index, hence a node bound equal to the best hit cannot be pruned. Floating-point near tangencies need robust treatment in an application with extreme coordinates. PBRT's production traversal documents build costs, bucketed SAH, flattened storage and ray-box considerations, and does not use this simple teaching arrangement as its only build strategy.

The same hierarchy idea appears in spatial queries and N-body aggregation, but an error-controlled force approximation cannot use a ray's exact rejection logic. For robot planning, a shortest path in a grid is only optimal within its discretization. Random geometric trees can offer asymptotic guarantees under particular clearance, sampling and neighborhood conditions. Collision checking still dominates in some practical configurations. In quantum phase estimation, controlled powers encode phases into amplitudes and an inverse QFT converts them into a distribution over estimates. Additional precision bits increase resolution and controlled evolution cost. Distinguish the cost of an oracle from the number of queries in Grover's algorithm. In security engineering, standardized ML-KEM separates encapsulation and decapsulation and states mandatory parameter sets. Implementation verification and resistance to side channels are distinct from the mathematical correctness of the underlying lattice model.

See the [alignment and ray labs](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md), [worked problems](../../05_PROBLEM_ENCYCLOPEDIA/V6_WORKED_PROBLEMS.md), and [pinned source evidence](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

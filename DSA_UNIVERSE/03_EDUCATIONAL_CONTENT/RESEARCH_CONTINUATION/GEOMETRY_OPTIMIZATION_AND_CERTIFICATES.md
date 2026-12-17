# Crossing boundaries, and proving no better choice exists

Two farm irrigation lines are plotted on a grid. A pump can supply two crops within water and labor limits. In both examples a drawing helps suggest an answer, but a signed predicate or certificate permits deciding a boundary case exactly.

## Segment intersection using integer predicates

For points $a,b,c$, the determinant in [the orientation lesson](POLYNOMIALS_AND_GEOMETRY.md) compares directions without division. To decide whether closed segments $ab$ and $cd$ intersect, first detect collinear endpoints within both coordinate ranges of the opposite segment. This handles shared endpoints, overlapping collinear segments and zero-length segments. If none of those cases occurs, each segment must have its endpoints on strictly opposite sides of the other segment's supporting line. Then the two intersections with the lines occur at parameters strictly between 0 and 1. In the proper-crossing case the supporting lines cannot be parallel and share a unique point. If either opposite-side test fails, at least one line intersection cannot lie on both segments.

```{.python #PY-SEGMENT-INTERSECTION-001}
def closed_segments_intersect(a, b, c, d):
    def side(p, q, r):
        value = ((q[0] - p[0]) * (r[1] - p[1])
                 - (q[1] - p[1]) * (r[0] - p[0]))
        return (value > 0) - (value < 0)

    def in_box(p, q, r):
        return all(min(x, y) <= z <= max(x, y) for x, y, z in zip(p, q, r))

    ac, ad = side(a, b, c), side(a, b, d)
    ca, cb = side(c, d, a), side(c, d, b)
    touches = ((ac == 0 and in_box(a, b, c)) or (ad == 0 and in_box(a, b, d))
               or (ca == 0 and in_box(c, d, a)) or (cb == 0 and in_box(c, d, b)))
    return touches or (ac * ad < 0 and ca * cb < 0)
```

Accept pairs of Python integers and return a boolean. The arithmetic-operation count and number of stored integers are constant; the bit complexity depends on coordinate length. Truncating to fixed-width products without proving a range can reverse a sign. With signed binary64 coordinates the determinant may cancel, and a blanket tolerance can classify nearby but topologically distinct configurations as the same. Robust predicates use error bounds or exact arithmetic for the uncertain case. An exact sign alone does not construct an exact intersection coordinate. Contrast two lines on the same infinite diagonal with disjoint bounding boxes and one overlap of the form $[(0,0),(2,2)]$ and $[(1,1),(3,3)]$.

An all-pairs report costs $O(n^2)$ pair tests. A sweep maintains the order of active segments at the current x-coordinate. In general position, a future crossing that changes the order must first occur between neighbors, so event scheduling is local. Updating neighboring pairs and ordering events gives an output-sensitive strategy. Vertical segments, equal x-coordinates, endpoint touches and collinear overlap need a stated tie policy. The closest-pair divide-and-conquer proof has a different local bound: each side of a partition contains no pair closer than current $\delta$, so a packing argument bounds the neighbors in a width-$2\delta$ strip when sorted by height. Convex-hull rotating calipers uses monotone support directions around the polygon. A Voronoi cell is an intersection of perpendicular-bisector half-planes, and its dual Delaunay graph corresponds to cells sharing boundary edges under the usual nondegeneracy assumptions. Cocircular inputs need a convention for triangulation.

## Optimization by a checkable upper bound

Choose crop areas $x,y\ge0$ to maximize $3x+2y$, with $x+y\le4$, $x\le2$ and $y\le3$. Drawing all constraint lines gives a feasible polygon, but testing a sketch cannot prove optimality. Multiply the first inequality by 2 and the second by 1. Then $3x+2y\le10$ for every feasible point. The feasible point $(2,2)$ achieves 10, so the two inequalities are a dual certificate. Rewriting $\max c^Tx$ subject to $Ax\le b$, $x\ge0$ as the dual $\min b^Ty$ subject to $A^Ty\ge c$, $y\ge0$ exposes the componentwise reasoning: $c^Tx\le y^TAx\le y^Tb$. Equality for both sides implies complementary slackness. Weak duality only establishes bounds. Strong duality requires the applicable feasibility and boundedness conditions.

Simplex traverses feasible bases, so choose and prove a pivot rule and handle degeneracy, where different bases can correspond to the same point. Convex interior-point methods move through feasible or near-feasible continuous iterates under their convergence assumptions. A smooth unconstrained Newton step solves a Hessian system, but outside a region with suitable curvature an undamped step can increase the objective. Gradient descent lowers a smooth convex objective under a suitable step bound. For discrete crops in bundles, a continuous optimum can be fractional. Branch-and-bound partitions discrete choices and prunes a branch using a relaxation upper bound when a feasible incumbent is at least as good. A cutting plane removes fractional solutions while preserving every feasible integer solution. The integrality gap controls how informative the relaxation is. SAT encodes Boolean feasibility. SMT combines Boolean structure with theory solvers for constraints such as arithmetic or bit vectors.

A practical approximation example is weighted set cover. Repeatedly pick the set with minimum cost per newly covered element. Charge each newly covered item its share of that cost. Fix an optimum set of size $k$. When there are $r$ items of that set remaining, the greedy charge to the next item is at most its optimum set cost divided by $r$, since that set itself is an option. Summing charges over all its items gives a harmonic bound. Summing across an optimum cover (possibly overcounting some items) yields the standard $H_n$ approximation guarantee. In an online version where sets or elements arrive without full knowledge, this proof's candidate comparison may fail. A certificate should record feasibility and bound as separate objects.

In the lab start with the two line segments crossing at a point strictly inside both. Drag a point to an endpoint and compare the result of switching strict inequalities to inclusive comparisons without checking collinearity boxes. In the optimization pane allow adjusting the $x\le2$ bound by one and require the learner to explain whether the old certificate remains valid. See [the lab contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

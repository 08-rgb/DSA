# Worked problems from the continuation

Use the [shared design](../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md) in problem mode. Show statements and constraints by default, reveal hints separately, and keep implementation, proof, tests and comparison independently navigable. Code panels resolve canonical snippet IDs to displayed source.

## Oversleeping — PROB-ATCODER-ABC193-E

**Source:** [AtCoder ABC193 E](https://atcoder.jp/contests/abc193/tasks/abc193_e?lang=en). **Prerequisites:** MATH-CONGRUENCE-001. A train stops during offsets $[X,X+Y)$ on period $2(X+Y)$; the rider is awake during $[P,P+Q)$ on period $P+Q$. Find their earliest overlapping integer minute or print `infinity`. The source gives $T\le10$, $Y,Q\le500$ and $X,P\le10^9$, all positive.

Hints: (1) Can an entire period be skipped symbolically? (2) Choose offsets within both active windows. (3) At the first overlap, one active interval has just started.

A direct time scan through one LCM period is correct but too expensive. Enumerating all $YQ$ offset pairs and using CRT reduces the dependency on large periods. A sharper implementation tests the boundary offset $X$ against all awake offsets, and the boundary $P$ against all train offsets. If both intervals were active one minute earlier, the claimed earliest overlap would not be earliest. Time 0 is inactive because both starts are positive. Each compatible pair returns its first occurrence, and the minimum among candidates is the answer. The test inputs include unreachable $(X,Y,P,Q)=(1,1,2,2)$, earliest 1 when all inputs equal 1, and earliest 5 for $(5,1,1,2)$ because $5\bmod12=5$ and $5\bmod3=2$. A submitted prediction of 20 fails the first congruence. Use half-open bounds and compare time 0 explicitly if relaxing source constraints. Time $O((Y+Q)\log\min(2(X+Y),P+Q))$ division steps, constant many integers excluding I/O.

```{.python #PY-OVERSLEEP-001}
def first_overlap(x, y, p, q):
    train_period, awake_period = 2 * (x + y), p + q
    best = None
    boundaries = ((x, b) for b in range(p, p + q))
    starts = ((a, p) for a in range(x, x + y))
    from itertools import chain
    for a, b in chain(boundaries, starts):
        merged = merge_congruences(a, train_period, b, awake_period)
        if merged is not None and (best is None or merged[0] < best):
            best = merged[0]
    return best
```

Pseudocode: enumerate boundary pairs, merge congruences, keep the least residue, print its integer or infinity. The implementation is the solver core with PY-CRT-001 as a dependency. Explore how the boundary argument changes for three schedules.

## Point Location Test — PROB-CSES-2189

**Source:** [CSES 2189](https://cses.fi/problemset/task/2189). **Prerequisite:** MATH-ORIENTATION-001. Determine on which side of the directed line through two distinct points a third point lies, or whether it lies on the line. Up to $10^5$ cases, integer coordinates within $[-10^9,10^9]$.

Hints: (1) What goes wrong with a slope for a vertical line? (2) Translate the first point to the origin. (3) The signed area grows with perpendicular displacement.

A slope comparison requires special handling for vertical lines and exact rational signs. Use a determinant after translation. The determinant's sign matches the orientation of the ordered displacement vectors, including area zero for a point outside the segment but on the same infinite line. Alternative: rotate the directed displacement by $90^\circ$ and dot it with the test displacement. Per query $O(1)$ fixed-width operations. The differences fit in 64 bits, and the bound of $8\cdot10^{18}$ for the determinant fits in signed 64 bits under these constraints. Promote before multiplication. Testing a vertical line, a line endpoint, a co-linear point beyond the endpoint, an extreme-coordinate triangle and a reversed line distinguishes implementation errors.

```{.cpp #CPP-TURN-001}
#include <cstdint>
#include <iostream>

int main() {
    int tests;
    if (!(std::cin >> tests)) return 0;
    while (tests--) {
        std::int64_t ax, ay, bx, by, cx, cy;
        if (!(std::cin >> ax >> ay >> bx >> by >> cx >> cy)) return 1;
        const auto cross = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        std::cout << (cross > 0 ? "LEFT" : cross < 0 ? "RIGHT" : "TOUCH") << '\n';
    }
}
```

Pseudocode: subtract $a$ from the two other points, compute two products and subtract, choose the label by sign. Explore an arbitrary-precision predicate for unbounded coordinates.

## A frequently read file — PROB-ORIG-CLOCK-001

**Original systems challenge.** Input is a finite sequence of 1–100,000 hashable page labels and a cache size $1\le C\le 1000$. Count CLOCK faults under the unit's deterministic hand rule. Compare with FIFO.

Hints: (1) Hits should leave the hand alone. (2) Each bit clearance pays for a previous set. (3) Count misses separately from time spent sweeping. A list lookup and direct frame simulation are easy to reason about and can require $O(nC)$ scanning. Use a map for membership plus PY-CLOCK-001's transition. Its frame bijection and amortized proof are in [the article](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/SYSTEMS_STATE.md). Pseudocode: on hit set bit; on miss clear and advance over marked slots, replace the first unmarked slot, set bit and advance. Reference implementation PY-CLOCK-001. Alternative FIFO has a simpler victim rule and can make different choices.

Tests: capacity 1 on `A A B B` gives 2. Capacity 3 on `A B C D B E B` gives 5 for CLOCK and 6 for FIFO. Incorrectly moving the hand on every hit can change both trace and count. Explore dirty pages by recording write-back count separately. Use a per-slot table with hand pointer, separate hit/miss history and a sticky comparison control.

## When a heuristic reopens a node — PROB-ORIG-ASTAR-001

**Original AI challenge.** Finite directed graph, nonnegative integer edge costs. Find the shortest cost when an admissible heuristic might be inconsistent. Diagnose a solver that permanently closes vertices. Use $s\to a=3$, $s\to b=1$, $b\to a=1$, $a\to g=2$. Assign $h(a)=h(s)=h(g)=0$, $h(b)=3$.

Hints: (1) Which node is popped after the start? (2) Check $h(b)\le 1+h(a)$. (3) Does the improved cost to $a$ require reinsertion? Permanent closure gives 5. The corrected heap method first visits $a$ at distance 3, then $b$ at distance 1, reopens $a$ at 2, and settles the goal at 4. Dijkstra is an alternative baseline with zero heuristic. Pseudocode: push start; pop minimum; skip stale entries; for each improved neighbor, update and push; return first goal removed. Use PY-ASTAR-001 and its [optimal-prefix proof and complexity assumptions](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/AI_INDEXING_AND_SEARCH.md). Test no path, start equals goal, and zero-cost edges. Show $f$ beside $g$ in the queue table. Explore replacing $h(b)$ by 1 and compare expansions.

## Split the power meter — PROB-ORIG-REDUCE-001

**Original GPU challenge.** Given up to $10^6$ integer readings and input order fixed, produce the sum and model dependency depth under pairwise reduction. Count only addition rounds and handle zero-length lists as sum zero.

Hints: (1) Assign disjoint intervals. (2) Which reading remains when the count is odd? (3) Compare work and depth under unlimited processors. A serial fold uses $n-1$ additions and linear depth for $n>0$. Pair adjacent values, carry an odd tail and repeat until one remains. Each stage halves the active count with ceiling, preserves the sum, and reduces the count once per addition, yielding $n-1$ additions. Reference implementation PY-REDUCE-001. A blocked implementation can lower launch overhead at the cost of more local dependency. Test `[] → 0`, `[7] → 7`, `[3,-4,5] → 4` with depth 2. Dropping the unpaired value changes the answer. Display the tree, interval labels and an optional floating-point comparison. Compare with `math.fsum` for floating-point accuracy.

## The shared label — PROB-ORIG-ALIGN-001

**Original string challenge.** Given two symbol strings of length at most 2000, match $+2$, mismatch $-1$, gap $-2$, return the best local linear-gap alignment score. Hint ladder: (1) Where may an alignment start? (2) Which action ends an alignment? (3) Where is the maximum stored? Exhaustive enumeration of substrings and alignments multiplies endpoint and path explorations. Instead fill local DP rows with max of restart, vertical, horizontal and diagonal candidates. Track the best cell. Use PY-LOCAL-ALIGN-001. [The article](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/SPECIALIZED_ALGORITHMS.md) gives the induction and $O(mn)$ time, $O(\min(m,n)+1)$ space. Full table plus predecessor arrows supports traceback, unlike two rows. Tests include empty input (0), `XA/YA` (2), `GATT/GATT` (8). Returning only the lower-right cell fails for `ACCCCC/AGGGGG` (2). Present a table with separate restart and score labels. Explore how two kinds of gap transition affect an extended alignment.

[Creative and Implementation Freedom](../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

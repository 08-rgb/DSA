"""Point quadtree with nearest-neighbor and region queries (Finkel–Bentley 1974 style).

Educational implementation: quadrant choice by sign comparison against stored
points; k-NN uses the pruning invariant "a pruned quadrant's box cannot beat
the current best distance". Executed by test_v11_long_tail.py against brute
force on deterministic point sets (verified_executed).
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

Point = Tuple[float, float]


@dataclass
class QuadNode:
    point: Point
    children: Dict[str, "QuadNode"] = field(default_factory=dict)


def _direction(pivot: Point, k: Point) -> str:
    """Quadrant of k relative to pivot (ties go East/South)."""
    ns = 'N' if (k[1] - pivot[1]) > 0 else 'S'
    ew = 'W' if (k[0] - pivot[0]) < 0 else 'E'
    return ns + ew


def insert(root: Optional[QuadNode], point: Point) -> QuadNode:
    """Insert point; returns (possibly new) root. Duplicate points ignored."""
    if root is None:
        return QuadNode(point)
    cur = root
    while True:
        if point == cur.point:
            return root
        d = _direction(cur.point, point)
        nxt = cur.children.get(d)
        if nxt is None:
            cur.children[d] = QuadNode(point)
            return root
        cur = nxt


def build(points) -> Optional[QuadNode]:
    root: Optional[QuadNode] = None
    for p in points:
        root = insert(root, p)
    return root


def _halfplane(pivot: Point, quadrant: str) -> Tuple[float, float, float, float]:
    """Bounds of the quadrant as a (possibly unbounded) box around pivot."""
    px, py = pivot
    if quadrant[1] == 'W':
        minx, maxx = -math.inf, px
    else:
        minx, maxx = px, math.inf
    if quadrant[0] == 'N':
        miny, maxy = py, math.inf
    else:
        miny, maxy = -math.inf, py
    return (minx, miny, maxx, maxy)


def _gap(a: float, lo: float, hi: float) -> float:
    if a < lo:
        return lo - a
    if a > hi:
        return a - hi
    return 0.0


def _mindist(q: Point, box: Tuple[float, float, float, float]) -> float:
    minx, miny, maxx, maxy = box
    return math.hypot(_gap(q[0], minx, maxx), _gap(q[1], miny, maxy))


def nearest(root: Optional[QuadNode], q: Point) -> Optional[Point]:
    """Exact nearest neighbor with quadrant pruning.

    Invariant: before descending into a child living in quadrant Q of its
    parent pivot, mindist(q, halfplane(parent, Q)) >= current best, so any
    point inside that half-plane is >= best away — pruning is exact.
    """
    if root is None:
        return None
    best_dist = math.inf
    best_point: Optional[Point] = None

    def visit(node: QuadNode):
        nonlocal best_dist, best_point
        d = math.dist(q, node.point)
        if d < best_dist:
            best_dist, best_point = d, node.point
        for quad, child in node.children.items():
            box = _halfplane(node.point, quad)
            if _mindist(q, box) < best_dist:
                visit(child)

    visit(root)
    return best_point


def region_query(root: Optional[QuadNode], box: Tuple[float, float, float, float]) -> List[Point]:
    """All points within [minx,maxx] x [miny,maxy] (inclusive), in DFS order."""
    minx, miny, maxx, maxy = box
    out: List[Point] = []

    def visit(node: Optional[QuadNode]):
        if node is None:
            return
        x, y = node.point
        if minx <= x <= maxx and miny <= y <= maxy:
            out.append(node.point)
        for child in node.children.values():
            visit(child)

    visit(root)
    return out


def brute_nearest(points, q: Point) -> Point:
    """Deterministic brute force: ties broken by lexicographic order."""
    return min(points, key=lambda p: (math.dist(p, q), p))


def deterministic_points(kind: str) -> List[Point]:
    """Three fixed point sets: uniform grid, cluster+outlier, collinear."""
    if kind == 'grid':
        return [(float(x), float(y)) for x in range(0, 10) for y in range(0, 10)]
    if kind == 'cluster':
        pts = [(0.1 * i, 0.1 * ((i * 7) % 11)) for i in range(40)]
        pts.append((500.0, 500.0))
        pts.append((-300.0, 12.5))
        return pts
    if kind == 'collinear':
        return [(float(i), float(2 * i + 1)) for i in range(-20, 21)]
    raise ValueError(kind)


def dist(a: Point, b: Point) -> float:
    """Euclidean distance between two points."""
    return math.dist(a, b)

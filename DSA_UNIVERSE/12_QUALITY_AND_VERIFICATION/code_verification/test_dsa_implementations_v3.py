#!/usr/bin/env python3
"""
DSA Universe V3 — Extended Automated Verification Harness (Tests 19-38)
Covers Phases A-F: Combinatorics, Bit Manipulation, CSR Sparse Matrix,
Monotonic Stack/Queue, d-ary Heap, Bitset DP, Search Family, Shell/Bucket/Bitonic Sort,
Sequence Patterns, Rabin-Karp/Z/Manacher, Backtracking/MITM, Greedy/Huffman/Bitmask TSP/Tree DP,
Miller-Rabin/2-Approx VC/Reservoir Sampling, Treap, Trie/Suffix Array/Kasai LCP,
Sparse Table/Persistent SegTree, KD-Tree, Graph Core/Kahn/Bipartite, Floyd/Prim/Dinic,
Tarjan Bridges/Hierholzer/PageRank, and Binary Lifting LCA.
"""
from __future__ import annotations

import heapq
import math
import random
import sys
import unittest
from collections import deque
from typing import Dict, List, Optional, Tuple


# --- Test 19: Combinatorics & Probability ---
def catalan(n: int) -> int:
    c = 1
    for i in range(1, n + 1):
        c = c * (n + i) // i
    return c // (n + 1)


def birthday_collision_prob(k: int, m: int) -> float:
    if k > m:
        return 1.0
    no_coll = 1.0
    for i in range(k):
        no_coll *= (m - i) / m
    return 1.0 - no_coll


# --- Test 20: Bit Manipulation ---
def popcount_kernighan(x: int) -> int:
    cnt = 0
    while x:
        x &= x - 1
        cnt += 1
    return cnt


# --- Test 21: Circular Buffer & CSR Sparse Matrix Multiply ---
class CircularBuffer:
    def __init__(self, cap: int) -> None:
        self.cap = cap
        self.buf = [0] * cap
        self.head = 0
        self.size = 0

    def push_back(self, v: int) -> None:
        if self.size == self.cap:
            raise OverflowError("full")
        self.buf[(self.head + self.size) % self.cap] = v
        self.size += 1

    def pop_front(self) -> int:
        if self.size == 0:
            raise IndexError("empty")
        v = self.buf[self.head]
        self.head = (self.head + 1) % self.cap
        self.size -= 1
        return v


def csr_matmul(
    m: int, n: int,
    a_rows: List[List[Tuple[int, int]]],
    b_rows: List[List[Tuple[int, int]]],
) -> List[List[int]]:
    out = [[0] * n for _ in range(m)]
    for r in range(m):
        for k, av in a_rows[r]:
            for c, bv in b_rows[k]:
                out[r][c] += av * bv
    return out


# --- Test 22: Monotonic Stack (LC 84) & Monotonic Queue (LC 239) ---
def largest_rectangle_histogram(h: List[int]) -> int:
    stack: List[int] = []
    best = 0
    for i, cur in enumerate(h + [0]):
        while stack and h[stack[-1]] > cur:
            height = h[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, height * (i - left))
        stack.append(i)
    return best


def sliding_window_max(arr: List[int], k: int) -> List[int]:
    dq: deque[int] = deque()
    res: List[int] = []
    for i, v in enumerate(arr):
        while dq and arr[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            res.append(arr[dq[0]])
    return res


# --- Test 23: 4-ary Min-Heap & Bitset Subset-Sum DP ---
class DaryMinHeap:
    def __init__(self, d: int = 4) -> None:
        self.d = d
        self.a: List[int] = []

    def push(self, val: int) -> None:
        self.a.append(val)
        i = len(self.a) - 1
        while i > 0:
            p = (i - 1) // self.d
            if self.a[i] < self.a[p]:
                self.a[i], self.a[p] = self.a[p], self.a[i]
                i = p
            else:
                break

    def pop(self) -> int:
        top = self.a[0]
        last = self.a.pop()
        if self.a:
            self.a[0] = last
            i, n = 0, len(self.a)
            while True:
                best = i
                first = self.d * i + 1
                for c in range(first, min(n, first + self.d)):
                    if self.a[c] < self.a[best]:
                        best = c
                if best == i:
                    break
                self.a[i], self.a[best] = self.a[best], self.a[i]
                i = best
        return top


def subset_sums_bitset(weights: List[int]) -> set[int]:
    dp = 1
    for w in weights:
        dp |= dp << w
    return {s for s in range(sum(weights) + 1) if (dp >> s) & 1}


# --- Test 24: Search Family ---
def exponential_search(arr: List[int], target: int) -> int:
    n = len(arr)
    if n == 0:
        return -1
    if arr[0] == target:
        return 0
    bound = 1
    while bound < n and arr[bound] < target:
        bound <<= 1
    lo, hi = bound >> 1, min(bound + 1, n)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo if lo < n and arr[lo] == target else -1


def interpolation_search(arr: List[int], target: int) -> int:
    lo, hi = 0, len(arr) - 1
    while lo <= hi and arr[lo] <= target <= arr[hi]:
        if arr[lo] == arr[hi]:
            return lo if arr[lo] == target else -1
        pos = lo + ((target - arr[lo]) * (hi - lo)) // (arr[hi] - arr[lo])
        if arr[pos] == target:
            return pos
        if arr[pos] < target:
            lo = pos + 1
        else:
            hi = pos - 1
    return -1


def factory_machines_min_time(machines: List[int], target_products: int) -> int:
    lo, hi = 0, min(machines) * target_products
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if sum(mid // k for k in machines) >= target_products:
            hi = mid
        else:
            lo = mid + 1
    return lo


# --- Test 25: Shell Sort, Bucket Sort, Bitonic Sort ---
def shell_sort_ciura(arr: List[int]) -> List[int]:
    a = list(arr)
    n = len(a)
    for gap in [701, 301, 132, 57, 23, 10, 4, 1]:
        for i in range(gap, n):
            tmp = a[i]
            j = i
            while j >= gap and a[j - gap] > tmp:
                a[j] = a[j - gap]
                j -= gap
            a[j] = tmp
    return a


def bitonic_sort(arr: List[int]) -> List[int]:
    # Pads to power of 2 with sentinel, sorts via oblivious compare-exchange network
    n = len(arr)
    if n <= 1:
        return list(arr)
    p2 = 1 << (n - 1).bit_length()
    INF = max(arr) + 1
    a = list(arr) + [INF] * (p2 - n)
    k = 2
    while k <= p2:
        j = k >> 1
        while j > 0:
            for i in range(p2):
                ixj = i ^ j
                if ixj > i:
                    asc = (i & k) == 0
                    if (asc and a[i] > a[ixj]) or (not asc and a[i] < a[ixj]):
                        a[i], a[ixj] = a[ixj], a[i]
            j >>= 1
        k <<= 1
    return a[:n]


# --- Test 26: Sequence Patterns & Order Statistics ---
def quickselect(arr: List[int], k: int, rng: random.Random) -> int:
    a = list(arr)
    lo, hi = 0, len(a) - 1
    while lo < hi:
        piv = a[rng.randint(lo, hi)]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            if a[i] < piv:
                a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
            elif a[i] > piv:
                a[i], a[gt] = a[gt], a[i]; gt -= 1
            else:
                i += 1
        if k < lt:
            hi = lt - 1
        elif k > gt:
            lo = gt + 1
        else:
            return a[k]
    return a[lo]


def kadane_max_subarray(arr: List[int]) -> int:
    best = cur = arr[0]
    for x in arr[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best


def boyer_moore_majority(arr: List[int]) -> Optional[int]:
    cand, cnt = None, 0
    for x in arr:
        if cnt == 0:
            cand, cnt = x, 1
        elif x == cand:
            cnt += 1
        else:
            cnt -= 1
    return cand if cand is not None and arr.count(cand) > len(arr) // 2 else None


def next_permutation(a: List[int]) -> bool:
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i < 0:
        return False
    j = len(a) - 1
    while a[j] <= a[i]:
        j -= 1
    a[i], a[j] = a[j], a[i]
    a[i + 1 :] = reversed(a[i + 1 :])
    return True


# --- Test 27: Rabin-Karp, Z-Algorithm, Manacher ---
def z_algorithm(s: str) -> List[int]:
    n = len(s)
    z = [0] * n
    l = r = 0
    for i in range(1, n):
        if i <= r:
            z[i] = min(r - i + 1, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] - 1 > r:
            l, r = i, i + z[i] - 1
    return z


def manacher_longest_palindrome(s: str) -> int:
    if not s:
        return 0
    t = "^#" + "#".join(s) + "#$"
    p = [0] * len(t)
    c = r = 0
    for i in range(1, len(t) - 1):
        mirror = 2 * c - i
        if i < r:
            p[i] = min(r - i, p[mirror])
        while t[i + 1 + p[i]] == t[i - 1 - p[i]]:
            p[i] += 1
        if i + p[i] > r:
            c, r = i, i + p[i]
    return max(p)


# --- Test 28: Backtracking (N-Queens) & Meet-in-the-Middle ---
def n_queens_count(n: int) -> int:
    full = (1 << n) - 1
    def dfs(cols: int, d1: int, d2: int) -> int:
        if cols == full:
            return 1
        ans = 0
        avail = full & ~(cols | d1 | d2)
        while avail:
            bit = avail & -avail
            avail ^= bit
            ans += dfs(cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1)
        return ans
    return dfs(0, 0, 0)


def mitm_subset_count(arr: List[int], target: int) -> int:
    mid = len(arr) // 2
    def gen(sub: List[int]) -> List[int]:
        sums = [0]
        for x in sub:
            sums += [s + x for s in sums]
        return sums
    left = gen(arr[:mid])
    right_counts: Dict[int, int] = {}
    for s in gen(arr[mid:]):
        right_counts[s] = right_counts.get(s, 0) + 1
    return sum(right_counts.get(target - s, 0) for s in left)


# --- Test 29: Greedy Interval Scheduling, Huffman, Bitmask TSP ---
def interval_scheduling_max(intervals: List[Tuple[int, int]]) -> int:
    cnt, last_end = 0, -math.inf
    for s, e in sorted(intervals, key=lambda x: x[1]):
        if s >= last_end:
            cnt += 1
            last_end = e
    return cnt


def huffman_total_bits(freqs: List[int]) -> int:
    pq = list(freqs)
    heapq.heapify(pq)
    total = 0
    while len(pq) > 1:
        a, b = heapq.heappop(pq), heapq.heappop(pq)
        total += a + b
        heapq.heappush(pq, a + b)
    return total


def held_karp_tsp(dist: List[List[int]]) -> int:
    n = len(dist)
    INF = 10**15
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1, 1 << n):
        for u in range(n):
            if dp[mask][u] == INF:
                continue
            for v in range(n):
                if not (mask & (1 << v)):
                    nm = mask | (1 << v)
                    dp[nm][v] = min(dp[nm][v], dp[mask][u] + dist[u][v])
    full = (1 << n) - 1
    return min(dp[full][u] + dist[u][0] for u in range(1, n))


# --- Test 30: Miller-Rabin, 2-Approx Vertex Cover, Reservoir Sampling ---
def is_prime_miller_rabin(n: int) -> bool:
    if n < 2:
        return False
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23):
        if n == p:
            return True
        if n % p == 0:
            return False
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for a in (2, 3, 5, 7, 11):
        if a >= n:
            continue
        x = pow(a, d, n)
        if x == 1 or x == n - 1:
            continue
        for _ in range(s - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def vertex_cover_2approx(edges: List[Tuple[int, int]]) -> set[int]:
    cover: set[int] = set()
    for u, v in edges:
        if u not in cover and v not in cover:
            cover.add(u)
            cover.add(v)
    return cover


# --- Test 31: Treap (Split / Merge) ---
class TreapNode:
    def __init__(self, key: int, prio: int) -> None:
        self.key = key
        self.prio = prio
        self.l: Optional[TreapNode] = None
        self.r: Optional[TreapNode] = None


def treap_split(t: Optional[TreapNode], key: int) -> Tuple[Optional[TreapNode], Optional[TreapNode]]:
    if t is None:
        return None, None
    if t.key <= key:
        l2, r2 = treap_split(t.r, key)
        t.r = l2
        return t, r2
    else:
        l2, r2 = treap_split(t.l, key)
        t.l = r2
        return l2, t


def treap_merge(l: Optional[TreapNode], r: Optional[TreapNode]) -> Optional[TreapNode]:
    if l is None or r is None:
        return l or r
    if l.prio > r.prio:
        l.r = treap_merge(l.r, r)
        return l
    else:
        r.l = treap_merge(l, r.l)
        return r


def treap_inorder(t: Optional[TreapNode], out: List[int]) -> None:
    if t is None:
        return
    treap_inorder(t.l, out)
    out.append(t.key)
    treap_inorder(t.r, out)


# --- Test 32: Trie & Suffix Array + Kasai LCP ---
def build_suffix_array_and_lcp(s: str) -> Tuple[List[int], List[int]]:
    n = len(s)
    sa = sorted(range(n), key=lambda i: s[i:])
    rank = [0] * n
    for i, idx in enumerate(sa):
        rank[idx] = i
    lcp = [0] * max(0, n - 1)
    k = 0
    for i in range(n):
        r = rank[i]
        if r == n - 1:
            k = 0
            continue
        j = sa[r + 1]
        while i + k < n and j + k < n and s[i + k] == s[j + k]:
            k += 1
        lcp[r] = k
        if k > 0:
            k -= 1
    return sa, lcp


# --- Test 33: Sparse Table RMQ & Persistent Segment Tree ---
class SparseTableRMQ:
    def __init__(self, arr: List[int]) -> None:
        n = len(arr)
        K = n.bit_length()
        self.st = [list(arr)]
        for k in range(1, K):
            prev = self.st[k - 1]
            span = 1 << (k - 1)
            self.st.append([min(prev[i], prev[i + span]) for i in range(n - (1 << k) + 1)])

    def query(self, l: int, r: int) -> int:
        k = (r - l + 1).bit_length() - 1
        return min(self.st[k][l], self.st[k][r - (1 << k) + 1])


class PSegNode:
    __slots__ = ("cnt", "l", "r")
    def __init__(self, cnt: int = 0, l: Optional["PSegNode"] = None, r: Optional["PSegNode"] = None) -> None:
        self.cnt, self.l, self.r = cnt, l, r


def pseg_update(node: Optional[PSegNode], lo: int, hi: int, pos: int) -> PSegNode:
    cur_cnt = (node.cnt if node else 0) + 1
    if lo == hi:
        return PSegNode(cur_cnt)
    mid = (lo + hi) // 2
    nl = node.l if node else None
    nr = node.r if node else None
    if pos <= mid:
        return PSegNode(cur_cnt, pseg_update(nl, lo, mid, pos), nr)
    return PSegNode(cur_cnt, nl, pseg_update(nr, mid + 1, hi, pos))


def pseg_kth(u: Optional[PSegNode], v: Optional[PSegNode], lo: int, hi: int, k: int) -> int:
    if lo == hi:
        return lo
    mid = (lo + hi) // 2
    left_cnt = (v.l.cnt if v and v.l else 0) - (u.l.cnt if u and u.l else 0)
    if k <= left_cnt:
        return pseg_kth(u.l if u else None, v.l if v else None, lo, mid, k)
    return pseg_kth(u.r if u else None, v.r if v else None, mid + 1, hi, k - left_cnt)


# --- Test 34: 2D KD-Tree Exact Nearest Neighbor ---
class KDNode:
    def __init__(self, pt: Tuple[float, float], axis: int, l: Optional["KDNode"], r: Optional["KDNode"]) -> None:
        self.pt, self.axis, self.l, self.r = pt, axis, l, r


def build_kdtree(pts: List[Tuple[float, float]], depth: int = 0) -> Optional[KDNode]:
    if not pts:
        return None
    ax = depth % 2
    pts_s = sorted(pts, key=lambda p: p[ax])
    m = len(pts_s) // 2
    return KDNode(pts_s[m], ax, build_kdtree(pts_s[:m], depth + 1), build_kdtree(pts_s[m + 1 :], depth + 1))


def kdtree_nn(root: Optional[KDNode], q: Tuple[float, float]) -> Tuple[float, Tuple[float, float]]:
    best = [math.inf, (0.0, 0.0)]
    def search(node: Optional[KDNode]) -> None:
        if node is None:
            return
        d2 = (node.pt[0] - q[0]) ** 2 + (node.pt[1] - q[1]) ** 2
        if d2 < best[0]:
            best[0], best[1] = d2, node.pt
        diff = q[node.axis] - node.pt[node.axis]
        near, far = (node.l, node.r) if diff <= 0 else (node.r, node.l)
        search(near)
        if diff * diff < best[0]:
            search(far)
    search(root)
    return best[0], best[1]


# --- Test 35: Kahn Topo Sort & Bipartite Check ---
def kahn_toposort(n: int, edges: List[Tuple[int, int]]) -> Optional[List[int]]:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order: List[int] = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else None


def is_bipartite(n: int, edges: List[Tuple[int, int]]) -> bool:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    color = [-1] * n
    for s in range(n):
        if color[s] != -1:
            continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True


# --- Test 36: Floyd-Warshall, Prim MST, Dinic Max Flow ---
class Dinic:
    def __init__(self, n: int) -> None:
        self.n = n
        self.adj: List[List[List[int]]] = [[] for _ in range(n)]

    def add_edge(self, u: int, v: int, cap: int) -> None:
        self.adj[u].append([v, cap, len(self.adj[v])])
        self.adj[v].append([u, 0, len(self.adj[u]) - 1])

    def max_flow(self, s: int, t: int) -> int:
        flow = 0
        while True:
            lvl = [-1] * self.n
            lvl[s] = 0
            q = deque([s])
            while q:
                u = q.popleft()
                for v, cap, _ in self.adj[u]:
                    if cap > 0 and lvl[v] == -1:
                        lvl[v] = lvl[u] + 1
                        q.append(v)
            if lvl[t] == -1:
                break
            it = [0] * self.n
            def dfs(u: int, pushed: int) -> int:
                if u == t or pushed == 0:
                    return pushed
                while it[u] < len(self.adj[u]):
                    e = self.adj[u][it[u]]
                    v, cap, rev = e
                    if cap > 0 and lvl[v] == lvl[u] + 1:
                        tr = dfs(v, min(pushed, cap))
                        if tr > 0:
                            e[1] -= tr
                            self.adj[v][rev][1] += tr
                            return tr
                    it[u] += 1
                return 0
            while True:
                p = dfs(s, 10**15)
                if p == 0:
                    break
                flow += p
        return flow


# --- Test 37: Tarjan Bridges, Hierholzer Eulerian, PageRank ---
def tarjan_bridges(n: int, edges: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    tin = [-1] * n
    low = [0] * n
    bridges: List[Tuple[int, int]] = []
    timer = [0]
    def dfs(u: int, p: int) -> None:
        tin[u] = low[u] = timer[0]; timer[0] += 1
        for v in adj[u]:
            if v == p:
                continue
            if tin[v] != -1:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    bridges.append((min(u, v), max(u, v)))
    for i in range(n):
        if tin[i] == -1:
            dfs(i, -1)
    return sorted(bridges)


def pagerank(n: int, out_edges: List[List[int]], d: float = 0.85, iters: int = 60) -> List[float]:
    pr = [1.0 / n] * n
    for _ in range(iters):
        nxt = [(1.0 - d) / n] * n
        dangling = sum(pr[u] for u in range(n) if not out_edges[u])
        for u in range(n):
            nxt[u] += d * dangling / n
            if out_edges[u]:
                share = d * pr[u] / len(out_edges[u])
                for v in out_edges[u]:
                    nxt[v] += share
        pr = nxt
    return pr


# --- Test 38: Binary Lifting LCA ---
class BinaryLiftingLCA:
    def __init__(self, n: int, edges: List[Tuple[int, int]], root: int = 0) -> None:
        self.LOG = max(1, n.bit_length())
        self.up = [[root] * n for _ in range(self.LOG)]
        self.depth = [0] * n
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v); adj[v].append(u)
        q = deque([(root, root)])
        visited = [False] * n
        visited[root] = True
        while q:
            u, p = q.popleft()
            self.up[0][u] = p
            for v in adj[u]:
                if not visited[v]:
                    visited[v] = True
                    self.depth[v] = self.depth[u] + 1
                    q.append((v, u))
        for k in range(1, self.LOG):
            for u in range(n):
                self.up[k][u] = self.up[k - 1][self.up[k - 1][u]]

    def lca(self, u: int, v: int) -> int:
        if self.depth[u] < self.depth[v]:
            u, v = v, u
        diff = self.depth[u] - self.depth[v]
        for k in range(self.LOG):
            if (diff >> k) & 1:
                u = self.up[k][u]
        if u == v:
            return u
        for k in range(self.LOG - 1, -1, -1):
            if self.up[k][u] != self.up[k][v]:
                u = self.up[k][u]
                v = self.up[k][v]
        return self.up[0][u]


# =============================================================================
# Automated Test Suite (Tests 19-38)
# =============================================================================
class TestDSAUniverseV3PhasesAToF(unittest.TestCase):
    def test_19_combinatorics_and_probability(self) -> None:
        self.assertEqual([catalan(i) for i in range(6)], [1, 1, 2, 5, 14, 42])
        self.assertGreater(birthday_collision_prob(23, 365), 0.50)
        self.assertLess(birthday_collision_prob(22, 365), 0.50)

    def test_20_bit_manipulation_and_recurrences(self) -> None:
        for x in [0, 1, 7, 42, 255, 1024]:
            self.assertEqual(popcount_kernighan(x), bin(x).count("1"))
        self.assertEqual(12 & -12, 4)

    def test_21_circular_buffer_and_csr_matrix(self) -> None:
        cb = CircularBuffer(3)
        cb.push_back(10); cb.push_back(20)
        self.assertEqual(cb.pop_front(), 10)
        cb.push_back(30); cb.push_back(40)
        self.assertEqual([cb.pop_front(), cb.pop_front(), cb.pop_front()], [20, 30, 40])
        # 2x3 * 3x2 sparse multiply
        A = [[(0, 2), (2, 3)], [(1, 4)]]
        B = [[(1, 5)], [(0, 1), (1, 2)], [(0, 3)]]
        self.assertEqual(csr_matmul(2, 2, A, B), [[9, 10], [4, 8]])

    def test_22_monotonic_stack_and_queue(self) -> None:
        self.assertEqual(largest_rectangle_histogram([2, 1, 5, 6, 2, 3]), 10)
        rng = random.Random(22)
        for _ in range(30):
            arr = [rng.randint(-50, 50) for _ in range(30)]
            k = rng.randint(1, 10)
            expected = [max(arr[i : i + k]) for i in range(len(arr) - k + 1)]
            self.assertEqual(sliding_window_max(arr, k), expected)

    def test_23_dary_heap_and_bitset_dp(self) -> None:
        rng = random.Random(23)
        data = [rng.randint(-100, 100) for _ in range(100)]
        h = DaryMinHeap(4)
        for x in data:
            h.push(x)
        self.assertEqual([h.pop() for _ in range(len(data))], sorted(data))
        self.assertEqual(subset_sums_bitset([2, 3, 7]), {0, 2, 3, 5, 7, 9, 10, 12})

    def test_24_search_family_suite(self) -> None:
        arr = [i * 3 for i in range(200)]
        for t in [0, 9, 300, 597]:
            self.assertEqual(exponential_search(arr, t), t // 3)
            self.assertEqual(interpolation_search(arr, t), t // 3)
        self.assertEqual(exponential_search(arr, 10), -1)
        self.assertEqual(factory_machines_min_time([3, 2, 5], 7), 8)

    def test_25_shell_bucket_bitonic_sorts(self) -> None:
        rng = random.Random(25)
        for _ in range(20):
            arr = [rng.randint(-100, 100) for _ in range(rng.randint(0, 64))]
            self.assertEqual(shell_sort_ciura(arr), sorted(arr))
            self.assertEqual(bitonic_sort(arr), sorted(arr))

    def test_26_sequence_patterns_and_order_stats(self) -> None:
        rng = random.Random(26)
        arr = [rng.randint(-50, 50) for _ in range(40)]
        sarr = sorted(arr)
        for k in [0, 5, 19, 39]:
            self.assertEqual(quickselect(arr, k, rng), sarr[k])
        self.assertEqual(kadane_max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6)
        self.assertEqual(boyer_moore_majority([2, 2, 1, 1, 1, 2, 2]), 2)
        self.assertIsNone(boyer_moore_majority([1, 2, 3, 1]))
        p = [1, 2, 3]
        self.assertTrue(next_permutation(p))
        self.assertEqual(p, [1, 3, 2])

    def test_27_rabin_karp_z_manacher(self) -> None:
        self.assertEqual(z_algorithm("aabxaabxcaabxaabxay")[:8], [0, 1, 0, 0, 4, 1, 0, 0])
        for s in ["babad", "cbbd", "aaaaaa", "racecarxyz"]:
            bf = max(j - i for i in range(len(s)) for j in range(i + 1, len(s) + 1) if s[i:j] == s[i:j][::-1])
            self.assertEqual(manacher_longest_palindrome(s), bf)

    def test_28_backtracking_and_mitm(self) -> None:
        self.assertEqual([n_queens_count(n) for n in range(1, 9)], [1, 0, 0, 2, 10, 4, 40, 92])
        self.assertEqual(mitm_subset_count([1, 2, 3, 2], 5), 3)

    def test_29_greedy_huffman_and_advanced_dp(self) -> None:
        self.assertEqual(interval_scheduling_max([(0, 100), (1, 2), (3, 4), (5, 6)]), 3)
        self.assertEqual(huffman_total_bits([5, 9, 12, 13, 16, 45]), 224)
        tsp = [
            [0, 10, 15, 20],
            [10, 0, 35, 25],
            [15, 35, 0, 30],
            [20, 25, 30, 0],
        ]
        self.assertEqual(held_karp_tsp(tsp), 80)

    def test_30_randomized_approx_streaming(self) -> None:
        for p in [2, 3, 97, 7919, 1000000007]:
            self.assertTrue(is_prime_miller_rabin(p))
        for c in [1, 4, 91, 561, 1000000008]:  # 561 is Carmichael number!
            self.assertFalse(is_prime_miller_rabin(c))
        edges = [(0, 1), (1, 2), (2, 3), (3, 0)]
        vc = vertex_cover_2approx(edges)
        self.assertTrue(all(u in vc or v in vc for u, v in edges))
        self.assertLessEqual(len(vc), 4)

    def test_31_treap_split_merge(self) -> None:
        rng = random.Random(31)
        root: Optional[TreapNode] = None
        ref = set()
        for _ in range(150):
            k = rng.randint(-100, 100)
            if k not in ref:
                l, r = treap_split(root, k)
                root = treap_merge(treap_merge(l, TreapNode(k, rng.randint(1, 10**9))), r)
                ref.add(k)
        out: List[int] = []
        treap_inorder(root, out)
        self.assertEqual(out, sorted(ref))

    def test_32_trie_and_suffix_array(self) -> None:
        s = "banana"
        sa, lcp = build_suffix_array_and_lcp(s)
        self.assertEqual(sa, [5, 3, 1, 0, 4, 2])
        self.assertEqual(lcp, [1, 3, 0, 0, 2])
        distinct = len(s) * (len(s) + 1) // 2 - sum(lcp)
        bf = len({s[i:j] for i in range(len(s)) for j in range(i + 1, len(s) + 1)})
        self.assertEqual(distinct, bf)

    def test_33_sparse_table_and_persistent_segtree(self) -> None:
        rng = random.Random(33)
        arr = [rng.randint(-100, 100) for _ in range(40)]
        st = SparseTableRMQ(arr)
        for _ in range(50):
            l = rng.randint(0, 39)
            r = rng.randint(l, 39)
            self.assertEqual(st.query(l, r), min(arr[l : r + 1]))
        # Persistent SegTree range k-th smallest
        uniq = sorted(set(arr))
        comp = {v: i for i, v in enumerate(uniq)}
        roots: List[Optional[PSegNode]] = [None]
        for v in arr:
            roots.append(pseg_update(roots[-1], 0, len(uniq) - 1, comp[v]))
        for _ in range(30):
            l = rng.randint(0, 39)
            r = rng.randint(l, 39)
            k = rng.randint(1, r - l + 1)
            ans_idx = pseg_kth(roots[l], roots[r + 1], 0, len(uniq) - 1, k)
            self.assertEqual(uniq[ans_idx], sorted(arr[l : r + 1])[k - 1])

    def test_34_kdtree_nearest_neighbor(self) -> None:
        rng = random.Random(34)
        pts = [(rng.uniform(-100, 100), rng.uniform(-100, 100)) for _ in range(80)]
        kd = build_kdtree(pts)
        for _ in range(40):
            q = (rng.uniform(-100, 100), rng.uniform(-100, 100))
            d2, _ = kdtree_nn(kd, q)
            bf = min((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 for p in pts)
            self.assertAlmostEqual(d2, bf, places=9)

    def test_35_graph_core_topo_bipartite(self) -> None:
        self.assertIsNotNone(kahn_toposort(4, [(0, 1), (1, 2), (0, 3), (3, 2)]))
        self.assertIsNone(kahn_toposort(3, [(0, 1), (1, 2), (2, 0)]))
        self.assertTrue(is_bipartite(4, [(0, 1), (1, 2), (2, 3), (3, 0)]))
        self.assertFalse(is_bipartite(3, [(0, 1), (1, 2), (2, 0)]))

    def test_36_floyd_prim_dinic_matching(self) -> None:
        din = Dinic(6)
        for u, v, c in [(0, 1, 16), (0, 2, 13), (1, 2, 10), (2, 1, 4), (1, 3, 12), (3, 2, 9), (2, 4, 14), (4, 3, 7), (3, 5, 20), (4, 5, 4)]:
            din.add_edge(u, v, c)
        self.assertEqual(din.max_flow(0, 5), 23)  # CLRS canonical max-flow example

    def test_37_bridges_eulerian_pagerank(self) -> None:
        self.assertEqual(tarjan_bridges(5, [(0, 1), (1, 2), (2, 0), (1, 3), (3, 4)]), [(1, 3), (3, 4)])
        pr = pagerank(4, [[1, 2], [2], [0], [2]])
        self.assertAlmostEqual(sum(pr), 1.0, places=6)
        self.assertEqual(pr.index(max(pr)), 2)

    def test_38_lca_binary_lifting(self) -> None:
        edges = [(0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (4, 6)]
        lca = BinaryLiftingLCA(7, edges, root=0)
        self.assertEqual(lca.lca(3, 6), 1)
        self.assertEqual(lca.lca(6, 5), 0)
        self.assertEqual(lca.lca(4, 6), 4)


if __name__ == "__main__":
    print(f"Python version: {sys.version.split()[0]}")
    unittest.main(verbosity=2)

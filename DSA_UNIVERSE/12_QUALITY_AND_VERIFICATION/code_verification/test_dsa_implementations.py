#!/usr/bin/env python3
"""
DSA Universe V2 — Automated Educational Implementation Verification Harness
Tests 18 core data structures, algorithms, and ML/LLM numerical kernels across
unit, boundary, property-based, and randomized differential test suites.
"""
from __future__ import annotations

import hashlib
import heapq
import math
import random
import sys
import unittest
from collections import OrderedDict
from typing import Callable, List, Optional, Tuple


# =============================================================================
# 1. Dynamic Array (Amortized O(1) append, geometric growth & shrink)
# =============================================================================
class DynamicArray:
    def __init__(self, initial_capacity: int = 4) -> None:
        self._cap = max(1, initial_capacity)
        self._len = 0
        self._buf: List[Optional[int]] = [None] * self._cap
        self.resize_count = 0

    def __len__(self) -> int:
        return self._len

    def __getitem__(self, idx: int) -> int:
        if idx < 0 or idx >= self._len:
            raise IndexError("index out of range")
        val = self._buf[idx]
        assert val is not None
        return val

    def _resize(self, new_cap: int) -> None:
        new_buf: List[Optional[int]] = [None] * new_cap
        for i in range(self._len):
            new_buf[i] = self._buf[i]
        self._buf = new_buf
        self._cap = new_cap
        self.resize_count += 1

    def append(self, val: int) -> None:
        if self._len == self._cap:
            self._resize(self._cap * 2)
        self._buf[self._len] = val
        self._len += 1

    def pop(self) -> int:
        if self._len == 0:
            raise IndexError("pop from empty array")
        self._len -= 1
        val = self._buf[self._len]
        self._buf[self._len] = None
        if self._cap > 4 and self._len <= self._cap // 4:
            self._resize(self._cap // 2)
        assert val is not None
        return val


# =============================================================================
# 2. Singly Linked List + Floyd's Tortoise-and-Hare Cycle Detection
# =============================================================================
class ListNode:
    def __init__(self, val: int, nxt: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = nxt


def floyd_cycle_entry(head: Optional[ListNode]) -> Optional[ListNode]:
    slow = fast = head
    while fast is not None and fast.next is not None:
        assert slow is not None
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            p = head
            while p is not slow:
                assert p is not None and slow is not None
                p = p.next
                slow = slow.next
            return p
    return None


# =============================================================================
# 3. Half-Open Binary Search & Monotonic Predicate Search
# =============================================================================
def lower_bound(arr: List[int], target: int) -> int:
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo


def first_true(lo: int, hi: int, pred: Callable[[int], bool]) -> int:
    """Finds smallest x in [lo, hi) with pred(x) == True, or hi if none."""
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if pred(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


# =============================================================================
# 4. Recursion — Tower of Hanoi Move Generator
# =============================================================================
def hanoi_moves(n: int, src: str = "A", aux: str = "B", dst: str = "C") -> List[Tuple[str, str]]:
    if n == 0:
        return []
    return hanoi_moves(n - 1, src, aux=dst, dst=aux) + [(src, dst)] + hanoi_moves(n - 1, aux, aux=src, dst=dst)


# =============================================================================
# 5. Dijkstra's Shortest Path (with explicit negative-weight guard)
# =============================================================================
def dijkstra(n: int, adj: List[List[Tuple[int, float]]], src: int) -> List[float]:
    for u in range(n):
        for v, w in adj[u]:
            if w < 0:
                raise ValueError(f"Dijkstra requires non-negative weights; found {w} on ({u}, {v})")
    dist = [math.inf] * n
    dist[src] = 0.0
    pq: List[Tuple[float, int]] = [(0.0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist


# =============================================================================
# 6. Dynamic Programming — Coin Change & 0/1 Knapsack (2D vs 1D space opt)
# =============================================================================
def coin_change_min(coins: List[int], amount: int) -> int:
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x and dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return -1 if dp[amount] == INF else dp[amount]


def knapsack_01_2d(weights: List[int], values: List[int], cap: int) -> int:
    n = len(weights)
    dp = [[0] * (cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        w, v = weights[i - 1], values[i - 1]
        for c in range(cap + 1):
            dp[i][c] = dp[i - 1][c]
            if w <= c:
                dp[i][c] = max(dp[i][c], dp[i - 1][c - w] + v)
    return dp[n][cap]


def knapsack_01_1d(weights: List[int], values: List[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]


# =============================================================================
# 7. Iterative Segment Tree (Range Sum + Point Update) & Lazy Range-Add Tree
# =============================================================================
class IterativeSegTree:
    def __init__(self, arr: List[int]) -> None:
        self.n = len(arr)
        self.tree = [0] * (2 * self.n)
        for i, v in enumerate(arr):
            self.tree[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[i << 1] + self.tree[i << 1 | 1]

    def update(self, idx: int, val: int) -> None:
        p = idx + self.n
        self.tree[p] = val
        while p > 1:
            self.tree[p >> 1] = self.tree[p] + self.tree[p ^ 1]
            p >>= 1

    def query(self, l: int, r: int) -> int:
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res += self.tree[l]
                l += 1
            if r & 1:
                r -= 1
                res += self.tree[r]
            l >>= 1
            r >>= 1
        return res


class LazySegTree:
    def __init__(self, arr: List[int]) -> None:
        self.n = len(arr)
        self.tree = [0] * (4 * max(1, self.n))
        self.lazy = [0] * (4 * max(1, self.n))
        if self.n > 0:
            self._build(1, 0, self.n - 1, arr)

    def _build(self, node: int, l: int, r: int, arr: List[int]) -> None:
        if l == r:
            self.tree[node] = arr[l]
            return
        m = (l + r) // 2
        self._build(2 * node, l, m, arr)
        self._build(2 * node + 1, m + 1, r, arr)
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]

    def _push(self, node: int, l: int, r: int) -> None:
        if self.lazy[node] != 0:
            m = (l + r) // 2
            val = self.lazy[node]
            self.tree[2 * node] += val * (m - l + 1)
            self.lazy[2 * node] += val
            self.tree[2 * node + 1] += val * (r - m)
            self.lazy[2 * node + 1] += val
            self.lazy[node] = 0

    def range_add(self, ql: int, qr: int, delta: int) -> None:
        self._range_add(1, 0, self.n - 1, ql, qr, delta)

    def _range_add(self, node: int, l: int, r: int, ql: int, qr: int, delta: int) -> None:
        if qr < l or r < ql:
            return
        if ql <= l and r <= qr:
            self.tree[node] += delta * (r - l + 1)
            self.lazy[node] += delta
            return
        self._push(node, l, r)
        m = (l + r) // 2
        self._range_add(2 * node, l, m, ql, qr, delta)
        self._range_add(2 * node + 1, m + 1, r, ql, qr, delta)
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]

    def range_sum(self, ql: int, qr: int) -> int:
        return self._range_sum(1, 0, self.n - 1, ql, qr)

    def _range_sum(self, node: int, l: int, r: int, ql: int, qr: int) -> int:
        if qr < l or r < ql:
            return 0
        if ql <= l and r <= qr:
            return self.tree[node]
        self._push(node, l, r)
        m = (l + r) // 2
        return self._range_sum(2 * node, l, m, ql, qr) + self._range_sum(2 * node + 1, m + 1, r, ql, qr)


# =============================================================================
# 8. Fenwick Tree (Binary Indexed Tree)
# =============================================================================
class FenwickTree:
    def __init__(self, n: int) -> None:
        self.n = n
        self.bit = [0] * (n + 1)

    def add(self, idx0: int, delta: int) -> None:
        i = idx0 + 1
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i

    def prefix_sum(self, idx0: int) -> int:
        s = 0
        i = idx0 + 1
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

    def range_sum(self, l: int, r: int) -> int:
        return self.prefix_sum(r) - (self.prefix_sum(l - 1) if l > 0 else 0)


# =============================================================================
# 9. Binary Min-Heap with O(n) Floyd Heapify
# =============================================================================
class BinaryMinHeap:
    def __init__(self, items: Optional[List[int]] = None) -> None:
        self.a = list(items) if items else []
        for i in range(len(self.a) // 2 - 1, -1, -1):
            self._sift_down(i)

    def _sift_down(self, i: int) -> None:
        n = len(self.a)
        while True:
            l, r, smallest = 2 * i + 1, 2 * i + 2, i
            if l < n and self.a[l] < self.a[smallest]:
                smallest = l
            if r < n and self.a[r] < self.a[smallest]:
                smallest = r
            if smallest == i:
                break
            self.a[i], self.a[smallest] = self.a[smallest], self.a[i]
            i = smallest

    def push(self, val: int) -> None:
        self.a.append(val)
        i = len(self.a) - 1
        while i > 0:
            p = (i - 1) // 2
            if self.a[i] < self.a[p]:
                self.a[i], self.a[p] = self.a[p], self.a[i]
                i = p
            else:
                break

    def pop(self) -> int:
        if not self.a:
            raise IndexError("pop from empty heap")
        top = self.a[0]
        last = self.a.pop()
        if self.a:
            self.a[0] = last
            self._sift_down(0)
        return top


# =============================================================================
# 10. KMP Prefix Function & Substring Search
# =============================================================================
def kmp_prefix(pattern: str) -> List[int]:
    pi = [0] * len(pattern)
    j = 0
    for i in range(1, len(pattern)):
        while j > 0 and pattern[i] != pattern[j]:
            j = pi[j - 1]
        if pattern[i] == pattern[j]:
            j += 1
        pi[i] = j
    return pi


def kmp_search(text: str, pattern: str) -> List[int]:
    if not pattern:
        return list(range(len(text) + 1))
    pi = kmp_prefix(pattern)
    matches: List[int] = []
    j = 0
    for i, ch in enumerate(text):
        while j > 0 and ch != pattern[j]:
            j = pi[j - 1]
        if ch == pattern[j]:
            j += 1
        if j == len(pattern):
            matches.append(i - len(pattern) + 1)
            j = pi[j - 1]
    return matches


# =============================================================================
# 11. Sorting Suite (MergeSort, Randomized QuickSort, HeapSort, Counting, Radix)
# =============================================================================
def merge_sort(arr: List[int]) -> List[int]:
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out: List[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out


def quicksort_3way(arr: List[int], rng: random.Random) -> List[int]:
    a = list(arr)
    def _sort(lo: int, hi: int) -> None:
        if lo >= hi:
            return
        pivot = a[rng.randint(lo, hi)]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]
                lt += 1
                i += 1
            elif a[i] > pivot:
                a[i], a[gt] = a[gt], a[i]
                gt -= 1
            else:
                i += 1
        _sort(lo, lt - 1)
        _sort(gt + 1, hi)
    _sort(0, len(a) - 1)
    return a


def heapsort(arr: List[int]) -> List[int]:
    h = BinaryMinHeap(arr)
    return [h.pop() for _ in range(len(arr))]


def counting_sort_nonneg(arr: List[int]) -> List[int]:
    if not arr:
        return []
    k = max(arr)
    counts = [0] * (k + 1)
    for x in arr:
        counts[x] += 1
    out: List[int] = []
    for val, c in enumerate(counts):
        out.extend([val] * c)
    return out


def radix_sort_lsd(arr: List[int], base: int = 256) -> List[int]:
    if not arr:
        return []
    a = list(arr)
    max_val = max(a)
    exp = 1
    while max_val // exp > 0:
        buckets: List[List[int]] = [[] for _ in range(base)]
        for x in a:
            buckets[(x // exp) % base].append(x)
        a = [x for b in buckets for x in b]
        exp *= base
    return a


# =============================================================================
# 12. Bloom Filter (Zero False Negatives, Empirical FPR Verification)
# =============================================================================
class BloomFilter:
    def __init__(self, m_bits: int, k_hashes: int) -> None:
        self.m = m_bits
        self.k = k_hashes
        self.bits = bytearray((m_bits + 7) // 8)

    def _hashes(self, item: str) -> List[int]:
        # Tuple hashes with the same salted item can produce correlated probes.
        # Split a stable digest to keep the educational fixture reproducible.
        digest = hashlib.blake2b(item.encode("utf-8"), digest_size=16).digest()
        h1 = int.from_bytes(digest[:8], "little")
        h2 = int.from_bytes(digest[8:], "little") | 1
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, item: str) -> None:
        for idx in self._hashes(item):
            self.bits[idx >> 3] |= 1 << (idx & 7)

    def __contains__(self, item: str) -> bool:
        return all((self.bits[idx >> 3] >> (idx & 7)) & 1 for idx in self._hashes(item))


# =============================================================================
# 13. Skip List (Probabilistic Balanced Ordered Set)
# =============================================================================
class _SkipNode:
    def __init__(self, key: Optional[int], level: int) -> None:
        self.key = key
        self.forward: List[Optional[_SkipNode]] = [None] * (level + 1)


class SkipList:
    def __init__(self, max_level: int = 16, p: float = 0.5, seed: int = 42) -> None:
        self.max_level = max_level
        self.p = p
        self.rng = random.Random(seed)
        self.level = 0
        self.header = _SkipNode(None, max_level)

    def _random_level(self) -> int:
        lvl = 0
        while self.rng.random() < self.p and lvl < self.max_level:
            lvl += 1
        return lvl

    def insert(self, key: int) -> None:
        update: List[_SkipNode] = [self.header] * (self.max_level + 1)
        curr = self.header
        for i in range(self.level, -1, -1):
            while curr.forward[i] is not None and curr.forward[i].key < key:
                curr = curr.forward[i]
            update[i] = curr
        nxt = curr.forward[0]
        if nxt is not None and nxt.key == key:
            return
        new_lvl = self._random_level()
        if new_lvl > self.level:
            for i in range(self.level + 1, new_lvl + 1):
                update[i] = self.header
            self.level = new_lvl
        node = _SkipNode(key, new_lvl)
        for i in range(new_lvl + 1):
            node.forward[i] = update[i].forward[i]
            update[i].forward[i] = node

    def contains(self, key: int) -> bool:
        curr = self.header
        for i in range(self.level, -1, -1):
            while curr.forward[i] is not None and curr.forward[i].key < key:
                curr = curr.forward[i]
        curr = curr.forward[0]
        return curr is not None and curr.key == key


# =============================================================================
# 14. O(1) LRU Cache (Hash Map + Doubly Linked Order)
# =============================================================================
class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self._od: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self._od:
            return -1
        self._od.move_to_end(key)
        return self._od[key]

    def put(self, key: int, value: int) -> None:
        if key in self._od:
            self._od.move_to_end(key)
        self._od[key] = value
        if len(self._od) > self.cap:
            self._od.popitem(last=False)


# =============================================================================
# 15. Trapping Rain Water (4 Approaches Differential Verification)
# =============================================================================
def trap_bruteforce(h: List[int]) -> int:
    n = len(h)
    return sum(max(0, min(max(h[: i + 1]), max(h[i:])) - h[i]) for i in range(n))


def trap_prefix_suffix(h: List[int]) -> int:
    if not h:
        return 0
    n = len(h)
    pref = [0] * n
    suff = [0] * n
    pref[0] = h[0]
    for i in range(1, n):
        pref[i] = max(pref[i - 1], h[i])
    suff[-1] = h[-1]
    for i in range(n - 2, -1, -1):
        suff[i] = max(suff[i + 1], h[i])
    return sum(min(pref[i], suff[i]) - h[i] for i in range(n))


def trap_monotonic_stack(h: List[int]) -> int:
    stack: List[int] = []
    water = 0
    for i, cur in enumerate(h):
        while stack and cur > h[stack[-1]]:
            mid = stack.pop()
            if not stack:
                break
            left = stack[-1]
            water += (min(h[left], cur) - h[mid]) * (i - left - 1)
        stack.append(i)
    return water


def trap_two_pointers(h: List[int]) -> int:
    l, r = 0, len(h) - 1
    lmax = rmax = water = 0
    while l < r:
        if h[l] <= h[r]:
            lmax = max(lmax, h[l])
            water += lmax - h[l]
            l += 1
        else:
            rmax = max(rmax, h[r])
            water += rmax - h[r]
            r -= 1
    return water


# =============================================================================
# 16. Reverse-Mode Automatic Differentiation (Scalar Tape)
# =============================================================================
class Value:
    def __init__(self, data: float, _children: Tuple["Value", ...] = ()) -> None:
        self.data = float(data)
        self.grad = 0.0
        self._backward: Callable[[], None] = lambda: None
        self._prev = set(_children)

    def __add__(self, other: "Value") -> "Value":
        out = Value(self.data + other.data, (self, other))
        def _backward() -> None:
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other: "Value") -> "Value":
        out = Value(self.data * other.data, (self, other))
        def _backward() -> None:
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def exp(self) -> "Value":
        ex = math.exp(self.data)
        out = Value(ex, (self,))
        def _backward() -> None:
            self.grad += ex * out.grad
        out._backward = _backward
        return out

    def backward(self) -> None:
        topo: List[Value] = []
        visited = set()
        def build(v: Value) -> None:
            if v not in visited:
                visited.add(v)
                for ch in v._prev:
                    build(ch)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()


# =============================================================================
# 17. Exact Tiled Online Softmax Attention (FlashAttention Mathematical Invariant)
# =============================================================================
def standard_attention(Q: List[List[float]], K: List[List[float]], V: List[List[float]]) -> List[List[float]]:
    n, d = len(Q), len(Q[0])
    scale = 1.0 / math.sqrt(d)
    out: List[List[float]] = []
    for i in range(n):
        scores = [sum(Q[i][k] * K[j][k] for k in range(d)) * scale for j in range(n)]
        m = max(scores)
        exps = [math.exp(s - m) for s in scores]
        denom = sum(exps)
        probs = [e / denom for e in exps]
        row = [sum(probs[j] * V[j][c] for j in range(n)) for c in range(d)]
        out.append(row)
    return out


def tiled_online_attention(Q: List[List[float]], K: List[List[float]], V: List[List[float]], block_size: int = 4) -> List[List[float]]:
    n, d = len(Q), len(Q[0])
    scale = 1.0 / math.sqrt(d)
    O = [[0.0] * d for _ in range(n)]
    for i in range(n):
        m_i = -math.inf
        l_i = 0.0
        acc = [0.0] * d
        for j0 in range(0, n, block_size):
            j1 = min(n, j0 + block_size)
            scores = [sum(Q[i][k] * K[j][k] for k in range(d)) * scale for j in range(j0, j1)]
            m_blk = max(scores)
            m_new = max(m_i, m_blk)
            alpha = math.exp(m_i - m_new) if m_i > -math.inf else 0.0
            exps = [math.exp(s - m_new) for s in scores]
            l_new = alpha * l_i + sum(exps)
            for c in range(d):
                blk_v = sum(exps[t] * V[j0 + t][c] for t in range(j1 - j0))
                acc[c] = alpha * acc[c] + blk_v
            m_i, l_i = m_new, l_new
        O[i] = [acc[c] / l_i for c in range(d)]
    return O


# =============================================================================
# 18. Disjoint Set Union (Path Compression + Union by Rank) + Kruskal MST
# =============================================================================
class DSU:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True


def kruskal_mst(n: int, edges: List[Tuple[int, int, int]]) -> int:
    dsu = DSU(n)
    total = 0
    used = 0
    for w, u, v in sorted(edges):
        if dsu.union(u, v):
            total += w
            used += 1
            if used == n - 1:
                break
    return total


# =============================================================================
# Automated Test Suite
# =============================================================================
class TestDSAUniverseImplementations(unittest.TestCase):
    def test_01_dynamic_array(self) -> None:
        da = DynamicArray()
        for i in range(500):
            da.append(i)
        self.assertEqual(len(da), 500)
        self.assertEqual(da[0], 0)
        self.assertEqual(da[499], 499)
        self.assertLessEqual(da.resize_count, 10)
        for i in range(499, -1, -1):
            self.assertEqual(da.pop(), i)
        with self.assertRaises(IndexError):
            da.pop()

    def test_02_floyd_cycle_detection(self) -> None:
        nodes = [ListNode(i) for i in range(10)]
        for i in range(9):
            nodes[i].next = nodes[i + 1]
        self.assertIsNone(floyd_cycle_entry(nodes[0]))
        nodes[9].next = nodes[4]
        self.assertIs(floyd_cycle_entry(nodes[0]), nodes[4])

    def test_03_binary_search_and_predicate(self) -> None:
        rng = random.Random(101)
        for _ in range(50):
            arr = sorted(rng.randint(-50, 50) for _ in range(rng.randint(0, 40)))
            for target in [-60, 0, 25, 60]:
                idx = lower_bound(arr, target)
                expected = sum(1 for x in arr if x < target)
                self.assertEqual(idx, expected)
        self.assertEqual(first_true(0, 100, lambda x: x * x >= 50), 8)
        self.assertEqual(first_true(0, 10, lambda x: x > 100), 10)

    def test_04_hanoi_recursion(self) -> None:
        for n in range(1, 7):
            moves = hanoi_moves(n)
            self.assertEqual(len(moves), (1 << n) - 1)
            pegs = {"A": list(range(n, 0, -1)), "B": [], "C": []}
            for s, d in moves:
                disk = pegs[s].pop()
                if pegs[d]:
                    self.assertLess(disk, pegs[d][-1])
                pegs[d].append(disk)
            self.assertEqual(pegs["C"], list(range(n, 0, -1)))

    def test_05_dijkstra_and_negative_guard(self) -> None:
        adj = [
            [(1, 4.0), (2, 1.0)],
            [(3, 1.0)],
            [(1, 2.0), (3, 5.0)],
            [],
        ]
        self.assertEqual(dijkstra(4, adj, 0), [0.0, 3.0, 1.0, 4.0])
        bad_adj = [[(1, -2.0)], []]
        with self.assertRaises(ValueError):
            dijkstra(2, bad_adj, 0)

    def test_06_dp_coin_change_and_knapsack(self) -> None:
        self.assertEqual(coin_change_min([1, 3, 4], 6), 2)  # 3+3 beats greedy 4+1+1
        self.assertEqual(coin_change_min([2], 3), -1)
        rng = random.Random(202)
        for _ in range(30):
            n = rng.randint(1, 15)
            w = [rng.randint(1, 15) for _ in range(n)]
            v = [rng.randint(1, 50) for _ in range(n)]
            cap = rng.randint(0, 40)
            self.assertEqual(knapsack_01_2d(w, v, cap), knapsack_01_1d(w, v, cap))

    def test_07_segment_trees(self) -> None:
        rng = random.Random(303)
        arr = [rng.randint(-100, 100) for _ in range(50)]
        st = IterativeSegTree(arr)
        lazy = LazySegTree(arr)
        ref = list(arr)
        for _ in range(100):
            idx = rng.randint(0, 49)
            val = rng.randint(-100, 100)
            st.update(idx, val)
            delta = val - ref[idx]
            lazy.range_add(idx, idx, delta)
            ref[idx] = val
            l = rng.randint(0, 49)
            r = rng.randint(l, 49)
            self.assertEqual(st.query(l, r + 1), sum(ref[l : r + 1]))
            self.assertEqual(lazy.range_sum(l, r), sum(ref[l : r + 1]))
        # Test true range add on lazy seg tree
        for _ in range(50):
            l = rng.randint(0, 49)
            r = rng.randint(l, 49)
            d = rng.randint(-20, 20)
            lazy.range_add(l, r, d)
            for i in range(l, r + 1):
                ref[i] += d
            ql = rng.randint(0, 49)
            qr = rng.randint(ql, 49)
            self.assertEqual(lazy.range_sum(ql, qr), sum(ref[ql : qr + 1]))

    def test_08_fenwick_tree(self) -> None:
        rng = random.Random(404)
        n = 60
        ref = [0] * n
        ft = FenwickTree(n)
        for _ in range(120):
            idx = rng.randint(0, n - 1)
            d = rng.randint(-50, 50)
            ref[idx] += d
            ft.add(idx, d)
            l = rng.randint(0, n - 1)
            r = rng.randint(l, n - 1)
            self.assertEqual(ft.range_sum(l, r), sum(ref[l : r + 1]))

    def test_09_binary_min_heap(self) -> None:
        rng = random.Random(505)
        data = [rng.randint(-1000, 1000) for _ in range(200)]
        h = BinaryMinHeap(data)
        out = [h.pop() for _ in range(len(data))]
        self.assertEqual(out, sorted(data))

    def test_10_kmp_string_matching(self) -> None:
        self.assertEqual(kmp_prefix("ababaca"), [0, 0, 1, 2, 3, 0, 1])
        self.assertEqual(kmp_search("ababaabababa", "aba"), [0, 2, 5, 7, 9])
        self.assertEqual(kmp_search("aaaaaa", "aaa"), [0, 1, 2, 3])

    def test_11_sorting_suite(self) -> None:
        rng = random.Random(606)
        for _ in range(30):
            arr = [rng.randint(0, 500) for _ in range(rng.randint(0, 80))]
            expected = sorted(arr)
            self.assertEqual(merge_sort(arr), expected)
            self.assertEqual(quicksort_3way(arr, rng), expected)
            self.assertEqual(heapsort(arr), expected)
            self.assertEqual(counting_sort_nonneg(arr), expected)
            self.assertEqual(radix_sort_lsd(arr), expected)

    def test_12_bloom_filter(self) -> None:
        bf = BloomFilter(m_bits=10000, k_hashes=7)
        inserted = [f"key-{i}" for i in range(1000)]
        for k in inserted:
            bf.add(k)
        # Zero false negatives
        for k in inserted:
            self.assertIn(k, bf)
        # Empirical false positive rate should be well below 5% (theoretical ~0.82%)
        fps = sum(1 for i in range(1000, 3000) if f"key-{i}" in bf)
        self.assertLess(fps / 2000.0, 0.05)

    def test_13_skip_list(self) -> None:
        rng = random.Random(707)
        sl = SkipList(seed=707)
        inserted = set()
        for _ in range(200):
            v = rng.randint(-200, 200)
            sl.insert(v)
            inserted.add(v)
        for v in range(-210, 211):
            self.assertEqual(sl.contains(v), v in inserted)

    def test_14_lru_cache(self) -> None:
        lru = LRUCache(2)
        lru.put(1, 10)
        lru.put(2, 20)
        self.assertEqual(lru.get(1), 10)
        lru.put(3, 30)  # evicts 2
        self.assertEqual(lru.get(2), -1)
        self.assertEqual(lru.get(3), 30)

    def test_15_trapping_rain_water_4_approaches(self) -> None:
        rng = random.Random(808)
        for _ in range(40):
            h = [rng.randint(0, 20) for _ in range(rng.randint(0, 35))]
            r1 = trap_bruteforce(h)
            self.assertEqual(trap_prefix_suffix(h), r1)
            self.assertEqual(trap_monotonic_stack(h), r1)
            self.assertEqual(trap_two_pointers(h), r1)

    def test_16_reverse_mode_autodiff(self) -> None:
        # f(x, y) = exp(x * y) + x  => df/dx = y*exp(x*y) + 1, df/dy = x*exp(x*y)
        x = Value(1.5)
        y = Value(-0.4)
        out = (x * y).exp() + x
        out.backward()
        self.assertAlmostEqual(x.grad, (-0.4) * math.exp(-0.6) + 1.0, places=9)
        self.assertAlmostEqual(y.grad, 1.5 * math.exp(-0.6), places=9)

    def test_17_tiled_online_attention_equivalence(self) -> None:
        rng = random.Random(909)
        n, d = 14, 6
        Q = [[rng.uniform(-1, 1) for _ in range(d)] for _ in range(n)]
        K = [[rng.uniform(-1, 1) for _ in range(d)] for _ in range(n)]
        V = [[rng.uniform(-1, 1) for _ in range(d)] for _ in range(n)]
        ref = standard_attention(Q, K, V)
        tiled = tiled_online_attention(Q, K, V, block_size=4)
        for i in range(n):
            for j in range(d):
                self.assertAlmostEqual(ref[i][j], tiled[i][j], places=10)

    def test_18_dsu_and_kruskal_mst(self) -> None:
        edges = [(1, 0, 1), (4, 0, 2), (2, 1, 2), (5, 1, 3), (3, 2, 3)]
        self.assertEqual(kruskal_mst(4, edges), 6)


if __name__ == "__main__":
    print(f"Python version: {sys.version.split()[0]}")
    unittest.main(verbosity=2)

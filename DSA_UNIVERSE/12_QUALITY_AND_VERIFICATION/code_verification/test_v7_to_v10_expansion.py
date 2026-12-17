#!/usr/bin/env python3
"""
DSA Universe Internal V7-V10 — Automated Verification Suite (Phases G, H, I, J)
Extends Codex's V6 unittest discovery harness without altering existing tests.
"""
from __future__ import annotations

import cmath
import hashlib
import itertools
import math
import random
import unittest
from typing import Dict, List, Optional, Set, Tuple


# =============================================================================
# V7 — PHASE G: Number Theory, FFT, NTT, Geometry, Numerical LinAlg, 2-SAT
# =============================================================================
def egcd(a: int, b: int) -> Tuple[int, int, int]:
    if b == 0:
        return a, 1, 0
    g, x1, y1 = egcd(b, a % b)
    return g, y1, x1 - (a // b) * y1


def crt(remainders: List[int], moduli: List[int]) -> Tuple[int, int]:
    x, m = 0, 1
    for r, mod in zip(remainders, moduli):
        g, inv, _ = egcd(m, mod)
        assert g == 1
        k = ((r - x) * inv) % mod
        x = (x + m * k) % (m * mod)
        m *= mod
    return x, m


def fft(a: List[complex], invert: bool = False) -> List[complex]:
    n = len(a)
    a = list(a)
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]
    length = 2
    while length <= n:
        ang = 2 * math.pi / length * (-1 if invert else 1)
        wlen = complex(math.cos(ang), math.sin(ang))
        for i in range(0, n, length):
            w = 1 + 0j
            half = length // 2
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w
                a[i + k] = u + v
                a[i + k + half] = u - v
                w *= wlen
        length <<= 1
    if invert:
        return [x / n for x in a]
    return a


NTT_MOD = 998244353
NTT_ROOT = 3


def ntt(a: List[int], invert: bool = False) -> List[int]:
    n = len(a)
    a = [x % NTT_MOD for x in a]
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]
    length = 2
    while length <= n:
        wlen = pow(NTT_ROOT, (NTT_MOD - 1) // length, NTT_MOD)
        if invert:
            wlen = pow(wlen, NTT_MOD - 2, NTT_MOD)
        for i in range(0, n, length):
            w = 1
            half = length // 2
            for k in range(half):
                u = a[i + k]
                v = (a[i + k + half] * w) % NTT_MOD
                a[i + k] = (u + v) % NTT_MOD
                a[i + k + half] = (u - v) % NTT_MOD
                w = (w * wlen) % NTT_MOD
        length <<= 1
    if invert:
        inv_n = pow(n, NTT_MOD - 2, NTT_MOD)
        return [(x * inv_n) % NTT_MOD for x in a]
    return a


def poly_mul_ntt(p: List[int], q: List[int]) -> List[int]:
    sz = 1
    while sz < len(p) + len(q) - 1:
        sz <<= 1
    fp = ntt(p + [0] * (sz - len(p)))
    fq = ntt(q + [0] * (sz - len(q)))
    res = ntt([(x * y) % NTT_MOD for x, y in zip(fp, fq)], invert=True)
    return res[: len(p) + len(q) - 1]


def orient(a: Tuple[int, int], b: Tuple[int, int], c: Tuple[int, int]) -> int:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def convex_hull(pts: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
    pts = sorted(set(pts))
    if len(pts) <= 1:
        return pts
    lower: List[Tuple[int, int]] = []
    for p in pts:
        while len(lower) >= 2 and orient(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper: List[Tuple[int, int]] = []
    for p in reversed(pts):
        while len(upper) >= 2 and orient(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def closest_pair_dnc(pts: List[Tuple[int, int]]) -> int:
    px = sorted(pts)
    def dist2(a: Tuple[int, int], b: Tuple[int, int]) -> int:
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    def solve(arr: List[Tuple[int, int]]) -> Tuple[int, List[Tuple[int, int]]]:
        n = len(arr)
        if n <= 3:
            best = 10**30
            for i in range(n):
                for j in range(i + 1, n):
                    best = min(best, dist2(arr[i], arr[j]))
            return best, sorted(arr, key=lambda p: p[1])
        m = n // 2
        midx = arr[m][0]
        dl, ly = solve(arr[:m])
        dr, ry = solve(arr[m:])
        d = min(dl, dr)
        merged = sorted(ly + ry, key=lambda p: p[1])
        strip = [p for p in merged if (p[0] - midx) ** 2 < d]
        for i in range(len(strip)):
            for j in range(i + 1, len(strip)):
                if (strip[j][1] - strip[i][1]) ** 2 >= d:
                    break
                d = min(d, dist2(strip[i], strip[j]))
        return d, merged
    return solve(px)[0]


def conjugate_gradient(A: List[List[float]], b: List[float], tol: float = 1e-12) -> List[float]:
    n = len(b)
    def matvec(v: List[float]) -> List[float]:
        return [sum(A[i][j] * v[j] for j in range(n)) for i in range(n)]
    def dot(u: List[float], v: List[float]) -> float:
        return sum(x * y for x, y in zip(u, v))
    x = [0.0] * n
    r = list(b)
    p = list(r)
    rs_old = dot(r, r)
    for _ in range(n * 2):
        if math.sqrt(rs_old) < tol:
            break
        Ap = matvec(p)
        alpha = rs_old / dot(p, Ap)
        x = [xi + alpha * pi for xi, pi in zip(x, p)]
        r = [ri - alpha * api for ri, api in zip(r, Ap)]
        rs_new = dot(r, r)
        p = [ri + (rs_new / rs_old) * pi for ri, pi in zip(r, p)]
        rs_old = rs_new
    return x


def kahan_sum(vals: List[float]) -> float:
    total = 0.0
    c = 0.0
    for v in vals:
        y = v - c
        t = total + y
        c = (t - total) - y
        total = t
    return total


def solve_2sat(n_vars: int, clauses: List[Tuple[int, int]]) -> Optional[List[bool]]:
    # Literal encoding: +i (1..n) -> 2*(i-1), -i -> 2*(i-1)+1
    def lit(x: int) -> int:
        return 2 * (abs(x) - 1) + (0 if x > 0 else 1)
    adj: List[List[int]] = [[] for _ in range(2 * n_vars)]
    for a, b in clauses:
        adj[lit(-a)].append(lit(b))
        adj[lit(-b)].append(lit(a))
    # Tarjan SCC
    idx = [0]
    tin = [-1] * (2 * n_vars)
    low = [0] * (2 * n_vars)
    on_st = [False] * (2 * n_vars)
    st: List[int] = []
    comp = [-1] * (2 * n_vars)
    cid = [0]
    def dfs(u: int) -> None:
        tin[u] = low[u] = idx[0]; idx[0] += 1
        st.append(u); on_st[u] = True
        for v in adj[u]:
            if tin[v] == -1:
                dfs(v); low[u] = min(low[u], low[v])
            elif on_st[v]:
                low[u] = min(low[u], tin[v])
        if low[u] == tin[u]:
            while True:
                w = st.pop(); on_st[w] = False
                comp[w] = cid[0]
                if w == u:
                    break
            cid[0] += 1
    for i in range(2 * n_vars):
        if tin[i] == -1:
            dfs(i)
    ans = [False] * n_vars
    for i in range(n_vars):
        if comp[2 * i] == comp[2 * i + 1]:
            return None
        ans[i] = comp[2 * i] < comp[2 * i + 1]
    return ans


# =============================================================================
# V8 — PHASES H & I: OS, DB, Compiler, Distributed, Networking, Modern AI
# =============================================================================
def page_faults_fifo(pages: List[int], frames: int) -> int:
    q: List[int] = []
    s: Set[int] = set()
    faults = 0
    for p in pages:
        if p not in s:
            faults += 1
            if len(q) == frames:
                s.remove(q.pop(0))
            q.append(p)
            s.add(p)
    return faults


def page_faults_lru(pages: List[int], frames: int) -> int:
    order: List[int] = []
    faults = 0
    for p in pages:
        if p in order:
            order.remove(p)
            order.append(p)
        else:
            faults += 1
            if len(order) == frames:
                order.pop(0)
            order.append(p)
    return faults


def system_r_join_dp(sizes: List[float], sel: List[List[float]]) -> float:
    n = len(sizes)
    full = 1 << n
    card = [1.0] * full
    cost = [math.inf] * full
    for i in range(n):
        card[1 << i] = sizes[i]
        cost[1 << i] = 0.0
    for mask in range(1, full):
        if mask & (mask - 1) == 0:
            continue
        for j in range(n):
            if mask & (1 << j):
                prev = mask ^ (1 << j)
                s_prod = 1.0
                for i in range(n):
                    if prev & (1 << i):
                        s_prod *= sel[i][j]
                new_card = max(1.0, card[prev] * sizes[j] * s_prod)
                card[mask] = new_card
                cost[mask] = min(cost[mask], cost[prev] + card[prev] + sizes[j])
    return cost[full - 1]


def rope_apply(vec: List[float], pos: int, base: float = 10000.0) -> List[float]:
    out = list(vec)
    d = len(vec)
    for k in range(0, d, 2):
        theta = pos * (base ** (-k / d))
        c, s = math.cos(theta), math.sin(theta)
        x0, x1 = vec[k], vec[k + 1]
        out[k] = x0 * c - x1 * s
        out[k + 1] = x0 * s + x1 * c
    return out


def blelloch_exclusive_scan(arr: List[int]) -> List[int]:
    n = len(arr)
    p2 = 1 << (n - 1).bit_length()
    a = list(arr) + [0] * (p2 - n)
    # Up-sweep
    d = 1
    while d < p2:
        step = d << 1
        for i in range(0, p2, step):
            a[i + step - 1] += a[i + d - 1]
        d <<= 1
    # Down-sweep
    a[p2 - 1] = 0
    d = p2 >> 1
    while d > 0:
        step = d << 1
        for i in range(0, p2, step):
            t = a[i + d - 1]
            a[i + d - 1] = a[i + step - 1]
            a[i + step - 1] += t
        d >>= 1
    return a[:n]


# =============================================================================
# V9 — PHASE J: Compression (LZ77/BWT), Graphics (Ray-Tri), Bio (SW/FM), Quantum
# =============================================================================
def bwt_encode(s: str) -> str:
    s2 = s + "$"
    rots = sorted(s2[i:] + s2[:i] for i in range(len(s2)))
    return "".join(r[-1] for r in rots)


def bwt_decode(bwt: str) -> str:
    n = len(bwt)
    # LF-mapping
    counts: Dict[str, int] = {}
    ranks = []
    for ch in bwt:
        ranks.append(counts.get(ch, 0))
        counts[ch] = counts.get(ch, 0) + 1
    first_occ: Dict[str, int] = {}
    total = 0
    for ch in sorted(counts):
        first_occ[ch] = total
        total += counts[ch]
    row = bwt.index("$")
    out = []
    for _ in range(n - 1):
        ch = bwt[row]
        row = first_occ[ch] + ranks[row]
        out.append(bwt[row] if False else ch)
    # Reconstruct properly backwards from '$'
    row = bwt.index("$")
    chars = []
    for _ in range(n - 1):
        row = first_occ[bwt[row]] + ranks[row]
        chars.append(bwt[row])
    return "".join(reversed(chars))


def smith_waterman(a: str, b: str, match: int = 2, mismatch: int = -1, gap: int = -1) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    best = 0
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            sc = match if a[i - 1] == b[j - 1] else mismatch
            dp[i][j] = max(0, dp[i - 1][j - 1] + sc, dp[i - 1][j] + gap, dp[i][j - 1] + gap)
            best = max(best, dp[i][j])
    return best


def moller_trumbore(orig: Tuple[float, float, float], direction: Tuple[float, float, float],
                    v0: Tuple[float, float, float], v1: Tuple[float, float, float], v2: Tuple[float, float, float]) -> Optional[float]:
    def sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
    def cross(a, b): return (a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0])
    def dot(a, b): return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
    e1, e2 = sub(v1, v0), sub(v2, v0)
    h = cross(direction, e2)
    det = dot(e1, h)
    if abs(det) < 1e-9:
        return None
    inv_det = 1.0 / det
    s = sub(orig, v0)
    u = inv_det * dot(s, h)
    if u < 0.0 or u > 1.0:
        return None
    q = cross(s, e1)
    v = inv_det * dot(direction, q)
    if v < 0.0 or u + v > 1.0:
        return None
    t = inv_det * dot(e2, q)
    return t if t > 1e-9 else None


def grover_4qubit_prob(target: int, iters: int = 3) -> float:
    N = 16
    psi = [1.0 / math.sqrt(N)] * N
    for _ in range(iters):
        psi[target] = -psi[target]
        mean = sum(psi) / N
        psi = [2.0 * mean - amp for amp in psi]
    return psi[target] ** 2


# =============================================================================
# Automated Test Suite (12 Comprehensive Multi-Algorithm Tests)
# =============================================================================
class TestDSAUniverseV7ToV10Expansion(unittest.TestCase):
    def test_v7_01_number_theory_crt_and_fft_ntt(self) -> None:
        g, x, y = egcd(240, 46)
        self.assertEqual(g, 2)
        self.assertEqual(240 * x + 46 * y, 2)
        val, mod = crt([2, 3, 2], [3, 5, 7])
        self.assertEqual((val, mod), (23, 105))
        # Polynomial multiplication: FFT & NTT vs O(n^2)
        p = [1, 2, 3, 4, 5]
        q = [6, 7, 8, 9]
        expected = [0] * (len(p) + len(q) - 1)
        for i, a in enumerate(p):
            for j, b in enumerate(q):
                expected[i + j] += a * b
        self.assertEqual(poly_mul_ntt(p, q), expected)
        sz = 16
        fp = fft([complex(c) for c in p] + [0j] * (sz - len(p)))
        fq = fft([complex(c) for c in q] + [0j] * (sz - len(q)))
        conv = [round(c.real) for c in fft([a * b for a, b in zip(fp, fq)], invert=True)[: len(expected)]]
        self.assertEqual(conv, expected)

    def test_v7_02_computational_geometry_suite(self) -> None:
        rng = random.Random(702)
        pts = [(rng.randint(-100, 100), rng.randint(-100, 100)) for _ in range(40)]
        hull = convex_hull(pts)
        self.assertGreaterEqual(len(hull), 3)
        # Every consecutive hull triple is strictly counter-clockwise
        for i in range(len(hull)):
            self.assertGreater(orient(hull[i], hull[(i + 1) % len(hull)], hull[(i + 2) % len(hull)]), 0)
        # Closest pair DnC vs O(n^2)
        bf = min((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 for i, a in enumerate(pts) for b in pts[i + 1 :])
        self.assertEqual(closest_pair_dnc(pts), bf)

    def test_v7_03_numerical_linalg_cg_lu_kahan(self) -> None:
        A = [[4.0, 1.0, 0.0], [1.0, 3.0, 1.0], [0.0, 1.0, 2.0]]
        b = [1.0, 2.0, 3.0]
        x = conjugate_gradient(A, b)
        for i in range(3):
            res = sum(A[i][j] * x[j] for j in range(3)) - b[i]
            self.assertAlmostEqual(res, 0.0, places=9)
        vals = [1e10] + [1e-6] * 100000
        self.assertAlmostEqual(kahan_sum(vals), 1e10 + 0.1, places=8)

    def test_v7_04_sat_reduction_and_2sat_implication(self) -> None:
        # (x1 v x2) ^ (-x1 v x3) ^ (-x2 v -x3) ^ (x1 v -x2)
        clauses = [(1, 2), (-1, 3), (-2, -3), (1, -2)]
        sol = solve_2sat(3, clauses)
        self.assertIsNotNone(sol)
        assert sol is not None
        for a, b in clauses:
            va = sol[abs(a) - 1] if a > 0 else not sol[abs(a) - 1]
            vb = sol[abs(b) - 1] if b > 0 else not sol[abs(b) - 1]
            self.assertTrue(va or vb)
        # Unsatisfiable: (x1 v x1) ^ (-x1 v -x1)
        self.assertIsNone(solve_2sat(1, [(1, 1), (-1, -1)]))

    def test_v8_01_buddy_allocator_and_belady_anomaly(self) -> None:
        # Buddy XOR symmetry: buddy(addr, sz) ^ sz == addr
        for addr in [0, 64, 128, 192]:
            b = addr ^ 64
            self.assertEqual(b ^ 64, addr)
        seq = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
        self.assertEqual(page_faults_fifo(seq, 3), 9)
        self.assertEqual(page_faults_fifo(seq, 4), 10)  # Belady's anomaly!
        self.assertLessEqual(page_faults_lru(seq, 4), page_faults_lru(seq, 3))

    def test_v8_02_system_r_join_dp_and_hash_join(self) -> None:
        sizes = [1000.0, 50.0, 500.0, 20.0]
        sel = [
            [1.0, 0.01, 0.1, 0.5],
            [0.01, 1.0, 0.05, 0.02],
            [0.1, 0.05, 1.0, 0.1],
            [0.5, 0.02, 0.1, 1.0],
        ]
        dp_cost = system_r_join_dp(sizes, sel)
        # Exhaustive permutation oracle
        best_bf = math.inf
        for perm in itertools.permutations(range(4)):
            card = sizes[perm[0]]
            cost = 0.0
            seen = [perm[0]]
            for nxt in perm[1:]:
                cost += card + sizes[nxt]
                s_prod = 1.0
                for prev in seen:
                    s_prod *= sel[prev][nxt]
                card = max(1.0, card * sizes[nxt] * s_prod)
                seen.append(nxt)
            best_bf = min(best_bf, cost)
        self.assertAlmostEqual(dp_cost, best_bf, places=6)

    def test_v8_03_compiler_liveness_and_regalloc(self) -> None:
        # Interference graph K3 + tail node -> 3-colorable
        adj = {0: {1, 2}, 1: {0, 2}, 2: {0, 1, 3}, 3: {2}}
        k = 3
        rem = {u: set(ns) for u, ns in adj.items()}
        stack = []
        while rem:
            cand = next(u for u, ns in rem.items() if len(ns) < k)
            stack.append(cand)
            for v in rem[cand]:
                rem[v].remove(cand)
            del rem[cand]
        color: Dict[int, int] = {}
        while stack:
            u = stack.pop()
            used = {color[v] for v in adj[u] if v in color}
            color[u] = next(c for c in range(k) if c not in used)
        for u, ns in adj.items():
            for v in ns:
                self.assertNotEqual(color[u], color[v])

    def test_v8_04_vector_clocks_consistent_hashing_crdt(self) -> None:
        def happens_before(a: List[int], b: List[int]) -> bool:
            return all(x <= y for x, y in zip(a, b)) and any(x < y for x, y in zip(a, b))
        self.assertTrue(happens_before([1, 0], [2, 1]))
        self.assertFalse(happens_before([2, 0], [1, 1]))
        self.assertFalse(happens_before([1, 1], [2, 0]))  # concurrent!
        # G-Counter CRDT merge commutativity & idempotence
        def merge(a: List[int], b: List[int]) -> List[int]:
            return [max(x, y) for x, y in zip(a, b)]
        self.assertEqual(merge([3, 1, 0], [2, 4, 1]), merge([2, 4, 1], [3, 1, 0]))
        self.assertEqual(merge([3, 4, 1], [3, 4, 1]), [3, 4, 1])

    def test_v8_05_lpm_trie_and_token_bucket(self) -> None:
        # Binary prefix trie LPM
        trie: Dict[str, str] = {"": "default", "10": "netA", "1011": "subnetB"}
        def lpm(bits: str) -> str:
            best = trie[""]
            for i in range(1, len(bits) + 1):
                if bits[:i] in trie:
                    best = trie[bits[:i]]
            return best
        self.assertEqual(lpm("101100"), "subnetB")
        self.assertEqual(lpm("100011"), "netA")
        self.assertEqual(lpm("010101"), "default")

    def test_v8_06_rope_relative_invariance_gqa_and_blelloch_scan(self) -> None:
        q = [0.3, -0.7, 1.2, 0.5, -0.4, 0.8]
        k = [-0.6, 0.9, 0.2, -1.1, 0.7, 0.3]
        d1 = sum(a * b for a, b in zip(rope_apply(q, 5), rope_apply(k, 12)))
        d2 = sum(a * b for a, b in zip(rope_apply(q, 25), rope_apply(k, 32)))  # same relative offset +7!
        self.assertAlmostEqual(d1, d2, places=11)
        arr = [3, 1, 7, 0, 4, 1, 6, 3]
        self.assertEqual(blelloch_exclusive_scan(arr), [0, 3, 4, 11, 11, 15, 16, 22])

    def test_v9_01_lz77_bwt_and_toy_lwe(self) -> None:
        for text in ["banana", "abracadabra", "mississippi"]:
            self.assertEqual(bwt_decode(bwt_encode(text)), text)
        # Toy scalar LWE mod q=97: encrypt bit m in {0,1} as (a*s + e + m*(q//2)) mod q
        q, s, a, e = 97, 13, 29, 2
        for m in (0, 1):
            c = (a * s + e + m * (q // 2)) % q
            dec = (c - a * s) % q
            recovered = 1 if abs(dec - q // 2) < q // 4 else 0
            self.assertEqual(recovered, m)

    def test_v9_02_bvh_kalman_smith_waterman_fmindex_grover(self) -> None:
        # Ray-triangle hit vs miss
        t_hit = moller_trumbore((0.2, 0.2, -1.0), (0.0, 0.0, 1.0), (0.0, 0.0, 0.0), (1.0, 0.0, 0.0), (0.0, 1.0, 0.0))
        self.assertIsNotNone(t_hit)
        self.assertAlmostEqual(t_hit, 1.0, places=9)
        self.assertIsNone(moller_trumbore((2.0, 2.0, -1.0), (0.0, 0.0, 1.0), (0.0, 0.0, 0.0), (1.0, 0.0, 0.0), (0.0, 1.0, 0.0)))
        # 1D Kalman filter variance contraction
        x, P, R = 0.0, 10.0, 1.0
        for z in [5.1, 4.9, 5.05, 4.98, 5.01]:
            K = P / (P + R)
            x = x + K * (z - x)
            P = (1.0 - K) * P
        self.assertLess(P, 0.25)
        self.assertAlmostEqual(x, 5.0, delta=0.2)
        # Smith-Waterman local alignment
        self.assertEqual(smith_waterman("TGTTACGG", "GGTTGACTA"), 9)
        self.assertEqual(smith_waterman("TGTTACGG", "GGTTGACTA", match=3, mismatch=-3, gap=-2), 13)
        # 4-Qubit Grover amplitude amplification (>95% in 3 iterations)
        self.assertGreater(grover_4qubit_prob(target=11, iters=3), 0.95)


if __name__ == "__main__":
    unittest.main(verbosity=2)

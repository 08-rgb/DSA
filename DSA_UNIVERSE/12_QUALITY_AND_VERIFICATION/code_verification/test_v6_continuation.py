"""Independent oracles and native compilation for the V6-pass examples."""

import cmath
import itertools
import math
import os
import random
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from test_research_snippets import FUNCTIONS as F, SNIPPETS


class TestContinuation(unittest.TestCase):
    def test_sieve_factors_against_trial_division(self):
        factors = F["smallest_prime_factors"](3000)
        self.assertEqual(factors[:2], [0, 0])
        for n in range(2, len(factors)):
            self.assertEqual(factors[n], next((d for d in range(2, math.isqrt(n)+1)
                                               if n % d == 0), n))

    def test_segmented_sieve_edges_and_random_windows(self):
        is_prime = lambda n: n > 1 and all(n % d for d in range(2, math.isqrt(n)+1))
        windows = [(0, 1), (2, 2), (3, 3), (47, 53), (10**8, 10**8+40)]
        rng = random.Random(2026)
        windows.extend((lo, lo+rng.randrange(150)) for lo in (rng.randrange(20000) for _ in range(40)))
        for lo, hi in windows:
            self.assertEqual(F["primes_in_window"](lo, hi), [x for x in range(lo, hi+1) if is_prime(x)])

    def test_miller_rabin_u64_scope(self):
        is_prime = F["is_prime_u64"]
        for n in range(12000):
            self.assertEqual(is_prime(n), n > 1 and all(n % d for d in range(2, math.isqrt(n)+1)))
        for n in (2047, 561, 3215031751, 341550071728321, 3825123056546413051, 2**64-1):
            self.assertFalse(is_prime(n))
        self.assertTrue(is_prime(2**64-59))
        for n in (-1, 2**64):
            with self.assertRaises(ValueError):
                is_prime(n)

    def test_modular_roots_against_enumeration(self):
        for p in (3, 5, 7, 13, 17, 41, 97, 193, 257):
            roots = {}
            for r in reversed(range(p)):
                roots[r*r % p] = r
            for a in range(-p, p):
                self.assertEqual(F["sqrt_mod_prime"](a, p), roots.get(a % p))
        with self.assertRaises(ValueError):
            F["sqrt_mod_prime"](1, 21)

    def test_fft_direct_dft_and_round_trip(self):
        rng = random.Random(4)
        for size in (1, 2, 4, 8, 16, 32):
            x = [complex(rng.uniform(-3, 3), rng.uniform(-3, 3)) for _ in range(size)]
            expected = [sum(v*cmath.exp(-2j*math.pi*k*j/size) for j, v in enumerate(x))
                        for k in range(size)]
            actual = F["fft_radix2"](x)
            for got, want in zip(actual, expected):
                self.assertLess(abs(got-want), 1e-10)
            for got, want in zip(F["fft_radix2"](actual, inverse=True), x):
                self.assertLess(abs(got-want), 1e-12)
        with self.assertRaises(ValueError):
            F["fft_radix2"]([0, 1, 2])

    def test_subset_zeta_against_submask_enumeration(self):
        rng = random.Random(24)
        for bits in range(7):
            values = [rng.randrange(-5, 6) for _ in range(1 << bits)]
            expected = [sum(x for j, x in enumerate(values) if j & mask == j)
                        for mask in range(len(values))]
            self.assertEqual(F["subset_zeta"](values), expected)
            self.assertEqual(F["subset_zeta"](expected, inverse=True), values)

    def test_join_enumerates_same_optimum_as_permutations(self):
        rng = random.Random(5)
        for n in range(1, 8):
            rows = [rng.randrange(1, 20) for _ in range(n)]
            estimates = {mask: (rows[mask.bit_length()-1] if mask.bit_count()==1 else rng.randrange(100))
                         for mask in range(1, (1 << n)-1)}
            def cost(order):
                total, mask = rows[order[0]], 1 << order[0]
                for i in order[1:]:
                    total += estimates[mask] * rows[i]
                    mask |= 1 << i
                return total
            actual, order = F["plan_left_deep"](rows, estimates)
            self.assertEqual(cost(order), actual)
            self.assertEqual(actual, min(cost(permutation) for permutation in itertools.permutations(range(n))))

    def test_phi_edge_filter_and_loop_fixed_point(self):
        cfg = {"entry": ("cold", "hot"), "cold": ("merge",), "hot": ("merge",),
               "merge": ("tail",), "tail": ("merge", "end"), "end": ()}
        uses = {"merge": {"input"}, "tail": {"result"}}
        definitions = {"cold": {"a"}, "hot": {"b"}, "merge": {"result"}}
        edge_uses = {("cold", "merge"): {"a"}, ("hot", "merge"): {"b"}}
        incoming, outgoing = F["edge_liveness"](cfg, uses, definitions, edge_uses)
        self.assertEqual(incoming["entry"], {"input"})
        self.assertEqual(outgoing["cold"], {"input", "a"})
        self.assertEqual(outgoing["hot"], {"input", "b"})
        self.assertEqual(outgoing["merge"], {"input", "result"})

    def test_topk_with_ties_and_filter(self):
        calc = F["exact_topk"]
        rows = [(2, 0), (1, 1), (1, -1), (0, 1)]
        self.assertEqual(calc((1, 0), rows, 2, eligible={1,2,3}), [(1,1), (1,2)])
        self.assertEqual(calc((1, 0), rows, 0), [])
        self.assertEqual(calc((1, 0), rows, 2, eligible=set()), [])
        rng = random.Random(45)
        vectors = [[rng.randrange(-5, 6) for _ in range(3)] for _ in range(100)]
        expect = sorted((sum(x*x for x in row), i) for i, row in enumerate(vectors) if i%3)
        self.assertEqual(calc((0,0,0), vectors, 13, eligible={i for i in range(100) if i%3}), expect[:13])
        self.assertEqual(calc((1, 0), rows, 1, "ip"), [(-2,0)])
        self.assertEqual(calc((1, 0), rows, 1, "cosine"), [(0,0)])

    def test_grouped_attention_explicit_repetition_oracle(self):
        q = [[[1, 2], [1, -3]]] * 4
        k = [[[1, 3], [-1, 0], [1, 2]], [[-2, -3], [-1, 1], [0, 2]]]
        v = [[[1, 0], [-1, 1], [1, 1]], [[7, 2], [9, 0], [10, 1]]]
        allowed = [[True, False, True], [True, True, True]]
        keys = [k[0], k[0], k[1], k[1]]
        values = [v[0], v[0], v[1], v[1]]
        result = F["grouped_attention"](q, k, v, allowed)
        for queries, key_rows, value_rows, output in zip(q, keys, values, result):
            for x, keep, actual in zip(queries, allowed, output):
                weights = [math.exp(sum(a*b for a,b in zip(x,y))/math.sqrt(2)) if ok else 0
                           for y, ok in zip(key_rows, keep)]
                expected = [sum(w*vec[i] for w,vec in zip(weights,value_rows))/sum(weights)
                            for i in range(2)]
                for got, want in zip(actual, expected):
                    self.assertAlmostEqual(got, want)
        self.assertEqual(F["grouped_attention"]([[[1000]]], [[[1000],[999]]], [[[8],[3]]], [[False,False]]),
                         [[[0.0]]])
        self.assertAlmostEqual(F["grouped_attention"]([[[1000]]], [[[1000],[999]]], [[[8],[3]]],
                                                       [[True,True]])[0][0][0], 8)

    def test_affine_trace_matches_exhaustive_small_paths(self):
        align = F["affine_local_trace"]
        words = ["".join(chars) for length in range(4) for chars in itertools.product("AB", repeat=length)]
        def exhaustive(a, b, i, j, last):
            choices = [0] if last == "M" else [float("-inf")]
            if i < len(a) and j < len(b):
                choices.append((2 if a[i]==b[j] else -1)+exhaustive(a,b,i+1,j+1,"M"))
            if i < len(a) and last in ("M","D"):
                choices.append((-1 if last=="D" else -2)+exhaustive(a,b,i+1,j,"D"))
            if j < len(b) and last in ("M","I"):
                choices.append((-1 if last=="I" else -2)+exhaustive(a,b,i,j+1,"I"))
            return max(choices)
        for a, b in itertools.product(words, repeat=2):
            expected = max([0]+[(2 if x==y else -1)+exhaustive(a,b,i+1,j+1,"M")
                                for i,x in enumerate(a) for j,y in enumerate(b)])
            score, (i, end_i), (j, end_j), ops = align(a, b)
            self.assertEqual(score, expected)
            previous, replay = "", 0
            for op in ops:
                if op == "M":
                    replay += 2 if a[i] == b[j] else -1
                    i, j = i+1, j+1
                elif op == "D":
                    replay -= 1 if previous == op else 2
                    i += 1
                else:
                    replay -= 1 if previous == op else 2
                    j += 1
                previous = op
            self.assertEqual((replay,i,j), (score,end_i,end_j))
        self.assertEqual(align("AAAXXXBBB", "AAABBB", match=3, mismatch=-4, open_cost=4)[0], 12)

    def test_box_bvh_against_linear_scan(self):
        rng = random.Random(92)
        for _ in range(25):
            boxes = [tuple((value, value+rng.randrange(1,7)) for value in
                           (rng.randrange(-7,8) for _ in range(3))) for _ in range(25)]
            root = F["build_box_bvh"](boxes)
            for direction in ((1,0,0), (-1,1,0), (2,-2,3)):
                for origin in ((0,0,0), (-10,-10,-10), (2,0,1)):
                    expected = [(time,i) for i,box in enumerate(boxes)
                                if (time := F["ray_box_entry"](origin,direction,box)) is not None]
                    self.assertEqual(F["nearest_box_hit"](origin,direction,root), min(expected, default=None))
        box = ((1,2),(0,3),(0,3))
        ray_box = F["ray_box_entry"]
        self.assertEqual(ray_box((0,0,0),(1,0,0),box), 1)
        self.assertIsNone(ray_box((0,4,0),(1,0,0),box))
        self.assertIsNone(ray_box((0,0,0),(-1,0,0),box))

    def test_closed_segment_degenerate_contacts(self):
        cross = F["closed_segments_intersect"]
        cases = [
            (((0,0),(2,2),(0,2),(2,0)), True),
            (((0,0),(2,2),(2,2),(2,3)), True),
            (((0,0),(2,2),(3,3),(4,4)), False),
            (((0,0),(2,2),(1,1),(3,3)), True),
            (((1,1),(1,1),(0,0),(2,2)), True),
            (((1,1),(1,1),(1,2),(1,2)), False),
        ]
        for (a,b,c,d), expected in cases:
            self.assertEqual(cross(a,b,c,d), expected)
            self.assertEqual(cross(d,c,b,a), expected)

    def test_stable_logistic_finite_differences_and_boundaries(self):
        function = F["logistic_loss_and_gradient"]
        self.assertEqual(function(1000,0),(1000,1))
        self.assertEqual(function(-1000,1),(1000,-1))
        for target in (0,1):
            for logit in (-4.,-1.,0.,1.,4.):
                plus = function(logit+1e-5,target)[0]
                minus = function(logit-1e-5,target)[0]
                self.assertAlmostEqual(function(logit,target)[1], (plus-minus)/2e-5, places=8)

    def test_bwt_round_trip_and_terminated_validation(self):
        encode, decode = F["bwt_reference"], F["unbwt_reference"]
        self.assertEqual(encode("banana"), "annb\0aa")
        for length in range(7):
            for chars in itertools.product("abc", repeat=length):
                text = "".join(chars)
                self.assertEqual(decode(encode(text)), text)
        self.assertEqual(decode(encode("à🐈à")), "à🐈à")
        for malformed in ("", "aaa", "\0a"):
            with self.assertRaises(ValueError):
                decode(malformed)

    @unittest.skipUnless(shutil.which("g++"), "g++ unavailable")
    def test_cpp_prime_sieve_fixture(self):
        code = SNIPPETS["CPP-KATTIS-PRIME-001"][1]
        with tempfile.TemporaryDirectory() as workspace:
            src = Path(workspace) / "prime.cpp"
            src.write_text(code)
            binary = str(src.with_suffix(""))
            subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Werror",
                            "-O2", str(src), "-o", binary], check=True, timeout=20)
            for data, expected in (("1 1\n1\n", "0\n0\n"), ("49 4\n1\n2\n47\n49\n", "15\n0\n1\n1\n0\n")):
                actual = subprocess.run([binary], input=data, capture_output=True,
                                        text=True, check=True, timeout=10)
                self.assertEqual(actual.stdout, expected)

    @unittest.skipUnless(shutil.which("go"), "Go unavailable")
    def test_go_edit_distance_fixtures(self):
        version = subprocess.run(["go", "version"], capture_output=True, text=True, timeout=5)
        match = re.match(r"go version go(\d+)\.(\d+)", version.stdout)
        if version.returncode != 0 or not match or tuple(map(int, match.groups())) < (1,21):
            self.skipTest("a Go compiler version 1.21 or later is required")
        code = SNIPPETS["GO-CSES-EDIT-001"][1]
        with tempfile.TemporaryDirectory() as workspace:
            src = Path(workspace) / "edit.go"
            src.write_text(code)
            binary = str(src.with_suffix(""))
            subprocess.run(["go", "build", "-o", binary, str(src)], check=True, timeout=45,
                           env={**os.environ, "GOTOOLCHAIN": "local", "GOPROXY": "off"})
            for data, expected in (("ABCD ABD\n", "1\n"), ("ABC BCA\n", "2\n"), ("AAAA AAAA\n", "0\n")):
                actual = subprocess.run([binary], input=data, capture_output=True,
                                        text=True, check=True, timeout=5)
                self.assertEqual(actual.stdout, expected)

"""Execute canonical Markdown code fences without maintaining shadow copies."""

import math
import random
import re
import shutil
import subprocess
import tempfile
import unittest
from itertools import product
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FENCE = re.compile(r"^```\{\.(python|cpp|go) #([\w-]+)\}\n(.*?)^```$", re.M | re.S)
UNITS = ROOT / "03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION"
PROBLEMS = ROOT / "05_PROBLEM_ENCYCLOPEDIA"


def load_snippets():
    snippets = {}
    for path in [*sorted(UNITS.glob("*.md")), *sorted(PROBLEMS.glob("*WORKED_PROBLEMS.md"))]:
        for language, code_id, source in FENCE.findall(path.read_text()):
            if code_id in snippets:
                raise AssertionError(f"Duplicate code ID: {code_id}")
            snippets[code_id] = language, source, path
    return snippets


SNIPPETS = load_snippets()
FUNCTIONS = {}
for code_id, (language, source, path) in sorted(SNIPPETS.items()):
    if language == "python":
        exec(compile(source, f"{path.name}:{code_id}", "exec"), FUNCTIONS)


class TestResearchSnippets(unittest.TestCase):
    def test_crt_exhaustive_small_periods(self):
        merge = FUNCTIONS["merge_congruences"]
        for m, n, a, b in product(range(1, 9), range(1, 9), range(-3, 6), range(-3, 6)):
            period = math.lcm(m, n)
            first = next((x for x in range(period) if (x-a) % m == (x-b) % n == 0), None)
            self.assertEqual(merge(a, m, b, n), None if first is None else (first, period))
        with self.assertRaises(ValueError):
            merge(0, 0, 0, 9)

    def test_oversleep_all_boundary_cases(self):
        solve = FUNCTIONS["first_overlap"]
        for x, y, p, q in product(range(1, 6), repeat=4):
            m, n = 2 * (x + y), p + q
            expected = next((t for t in range(math.lcm(m, n))
                             if x <= t % m < x+y and p <= t % n < p+q), None)
            self.assertEqual(solve(x, y, p, q), expected)

    def test_ntt_random_differential(self):
        rng = random.Random(605)
        multiply = FUNCTIONS["convolution_mod"]
        modulus = 998244353
        self.assertEqual(multiply([], [3]), [])
        self.assertEqual(multiply([1, 2], [3, 4]), [3, 10, 8])
        for _ in range(100):
            a = [rng.randrange(-2 * modulus, 2 * modulus) for _ in range(rng.randrange(1, 60))]
            b = [rng.randrange(-2 * modulus, 2 * modulus) for _ in range(rng.randrange(1, 60))]
            expected = [0] * (len(a)+len(b)-1)
            for i, x in enumerate(a):
                for j, y in enumerate(b):
                    expected[i+j] = (expected[i+j] + x*y) % modulus
            self.assertEqual(multiply(a, b), expected)

    def test_hull_degeneracy_and_supporting_edges(self):
        hull = FUNCTIONS["convex_hull"]
        self.assertEqual(hull([]), [])
        self.assertEqual(hull([(2, 2)] * 2), [(2, 2)])
        self.assertEqual(hull([(2, 2), (3, 3), (1, 1)]), [(1, 1), (3, 3)])
        self.assertEqual(hull([(0, 0), (2, 0), (2, 2), (0, 2), (1, 1)]),
                         [(0, 0), (2, 0), (2, 2), (0, 2)])
        rng = random.Random(7)
        for _ in range(50):
            points = [(rng.randrange(-10, 11), rng.randrange(-10, 11)) for _ in range(25)]
            vertices = hull(points)
            self.assertEqual(len(vertices), len(set(vertices)))
            self.assertTrue(set(vertices) <= set(points))
            def cross(a, b, c):
                return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
            for i, a in enumerate(vertices):
                b, c = vertices[(i+1) % len(vertices)], vertices[(i+2) % len(vertices)]
                self.assertGreater(cross(a, b, c), 0)
                self.assertTrue(all(cross(a, b, p) >= 0 for p in points))

    def test_bisection_enclosure_and_stall(self):
        bracket = FUNCTIONS["root_bracket"]
        self.assertEqual(bracket(lambda x: x*x-2, 1, 2, 2), (1.25, 1.5))
        lo, hi = bracket(lambda x: x*x-2, 1, 2, 24)
        self.assertLessEqual(lo, math.sqrt(2))
        self.assertGreaterEqual(hi, math.sqrt(2))
        self.assertLessEqual(hi-lo, 2**-24)
        next_float = math.nextafter(1., 2.)
        self.assertEqual(bracket(lambda x: -1 if x == 1 else 1, 1., next_float, 6),
                         (1., next_float))
        self.assertEqual(bracket(lambda x: x, -1e308, 1e308, 5), (0., 0.))
        with self.assertRaises(ValueError):
            bracket(lambda x: x*x+1, -1, 1, 8)
        with self.assertRaises(ValueError):
            bracket(lambda x: float("nan"), 0, 1, 2)

    def test_clock_trace_and_map_differential(self):
        clock = FUNCTIONS["clock_faults"]
        self.assertEqual(clock("ABCDBEB", 3), 5)
        self.assertEqual(clock([None, None, 1, 1], 1), 2)
        self.assertEqual(clock([], 3), 0)
        with self.assertRaises(ValueError):
            clock([], 0)
        rng = random.Random(201)
        for capacity in range(1, 8):
            pages = [rng.randrange(8) for _ in range(500)]
            slots = [(object(), False)] * capacity
            misses = 0
            for page in pages:
                index = next((i for i, slot in enumerate(slots) if slot[0] == page), None)
                if index is not None:
                    slots[index] = (page, True)
                    continue
                misses += 1
                while slots[0][1]:
                    old, _ = slots.pop(0)
                    slots.append((old, False))
                slots.pop(0)
                slots.append((page, True))
            self.assertEqual(clock(pages, capacity), misses)

    def test_astar_reopening_and_reference(self):
        astar = FUNCTIONS["astar_distance"]
        graph = {"s": [("a", 3), ("b", 1)], "b": [("a", 1)], "a": [("g", 2)]}
        self.assertEqual(astar(graph, "s", "g", lambda k: 3 if k == "b" else 0), 4)
        self.assertEqual(astar(graph, "s", "g", lambda _: 0), 4)
        self.assertIsNone(astar(graph, "g", "s", lambda _: 0))
        self.assertEqual(astar(graph, "g", "g", lambda _: 0), 0)
        self.assertEqual(astar({0: [(1, 0)]}, 0, 1, lambda _: 0), 0)

    def test_reduction_integers_and_float_order(self):
        reduce = FUNCTIONS["tree_sum"]
        rng = random.Random(713)
        for count in range(1025):
            data = [rng.randrange(-8000, 8000) for _ in range(count)]
            self.assertEqual(reduce(data), sum(data))
        readings = [1e16, 1.0, -1e16, 1.0]
        self.assertEqual(reduce(readings), 0)
        self.assertEqual(math.fsum(readings), 2)

    def test_local_alignment_against_exhaustive_paths(self):
        local = FUNCTIONS["local_alignment_score"]
        self.assertEqual(local("ACCCCC", "AGGGGG"), 2)
        self.assertEqual(local("GATT", "GATT"), 8)
        self.assertEqual(local("", "GATT"), 0)
        with self.assertRaises(ValueError):
            local("A", "A", gap=0)

        def enumerate_paths(a, b, i, j):
            results = [0]
            if i < len(a):
                results.append(-2 + enumerate_paths(a, b, i+1, j))
            if j < len(b):
                results.append(-2 + enumerate_paths(a, b, i, j+1))
            if i < len(a) and j < len(b):
                score = 2 if a[i] == b[j] else -1
                results.append(score + enumerate_paths(a, b, i+1, j+1))
            return max(results)

        words = ["".join(bits) for n in range(4) for bits in product("AT", repeat=n)]
        for a, b in product(words, repeat=2):
            expected = max(enumerate_paths(a, b, i, j)
                           for i, j in product(range(len(a)+1), range(len(b)+1)))
            self.assertEqual(local(a, b), expected)

    @unittest.skipUnless(shutil.which("g++"), "g++ is required for the displayed C++ snippet")
    def test_cpp_turn_original_cases(self):
        _, source, _ = SNIPPETS["CPP-TURN-001"]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "turn.cpp"
            path.write_text(source)
            exe = path.with_suffix("")
            subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Werror",
                            "-O2", str(path), "-o", str(exe)], check=True, timeout=15)
            actual = subprocess.run([str(exe)], input=(
                "6\n0 0 0 1 1 0\n0 0 1 1 2 2\n0 0 1 0 0 1\n"
                "-1000000000 -1000000000 1000000000 -1000000000 -1000000000 1000000000\n"
                "1 0 0 0 0 1\n1 2 2 3 1 2\n"
            ), check=True, text=True, capture_output=True, timeout=5)
            self.assertEqual(actual.stdout.split(), ["RIGHT", "TOUCH", "LEFT", "LEFT", "RIGHT", "TOUCH"])

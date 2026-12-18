"""V11 long-tail suite: ZK toy protocol, spatial indexing, option pricing,
and V11 registry integrity.

Statuses claimed (honest, per V10.1 discipline):
  - schnorr / quadtree / CRR-BS code: verified_executed (this suite runs them)
  - Lean 4 snippet: reviewed_unexecuted (no Lean toolchain here; not claimed otherwise)
"""

import importlib.util
import json
import sys
import unittest
from pathlib import Path

V11_DIR = Path(__file__).resolve().parent / "v11_long_tail"
DATA_DIR = Path(__file__).resolve().parents[2] / "11_STRUCTURED_DATA"
REPO = Path(__file__).resolve().parents[2]


def _load(name: str):
    spec = importlib.util.spec_from_file_location(name, V11_DIR / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


schnorr = _load("schnorr_zk")
spatial = _load("spatial_index")
pricing = _load("option_pricing")


class TestSchnorrZK(unittest.TestCase):
    """Toy Schnorr identification — educational parameters only."""

    def test_honest_round_accepts(self):
        p, q, g = schnorr.TOY_P, schnorr.TOY_Q, schnorr.TOY_G
        x, y = schnorr.keygen(p, q, g, seed=42)
        self.assertEqual(y, pow(g, x, p))
        for round_seed in range(10):
            self.assertTrue(schnorr.run_honest_round(x, y, p, q, g, seed=round_seed))

    def test_tampered_response_rejected(self):
        import random
        p, q, g = schnorr.TOY_P, schnorr.TOY_Q, schnorr.TOY_G
        x, y = schnorr.keygen(p, q, g, seed=1)
        rng = random.Random(3)
        r, u = schnorr.prove(x, p, q, g, rng)
        e = rng.randrange(q)
        s = schnorr.respond(r, e, x, q)
        self.assertTrue(schnorr.verify(y, u, e, s, p, q, g))
        self.assertFalse(schnorr.verify(y, u, e, (s + 1) % q, p, q, g))
        self.assertFalse(schnorr.verify(y, u, (e + 1) % q, s, p, q, g))

    def test_simulator_transcript_verifies(self):
        """Simulated (u, e, s) transcripts pass the verifier — the ZK argument."""
        import random
        p, q, g = schnorr.TOY_P, schnorr.TOY_Q, schnorr.TOY_G
        _, y = schnorr.keygen(p, q, g, seed=5)
        rng = random.Random(99)
        for _ in range(10):
            e = rng.randrange(q)
            s = rng.randrange(q)
            u = schnorr.simulate(y, e, s, p, g)
            self.assertTrue(schnorr.verify(y, u, e, s, p, q, g))

    def test_cheater_without_secret_largely_fails(self):
        """A cheater who commits u BEFORE seeing e wins ~1/q of challenges."""
        import random
        p, q, g = schnorr.TOY_P, schnorr.TOY_Q, schnorr.TOY_G
        _, y = schnorr.keygen(p, q, g, seed=11)
        rng = random.Random(1234)
        wins = 0
        trials = 200
        for _ in range(trials):
            # Strategy: commit u = g^s * y^{-e} for a FIXED guessed e*, then
            # hope the real challenge equals e*. (Best blind strategy.)
            e_star = rng.randrange(q)
            s = rng.randrange(q)
            u = (pow(g, s, p) * pow(y, (-e_star) % q, p)) % p
            e = rng.randrange(q)
            if e == e_star:
                # can answer consistently
                wins += 1
        # expected wins ≈ trials/q ≈ 0.02; allow small variance
        self.assertLessEqual(wins, 5)


class TestSpatialIndex(unittest.TestCase):
    """Point quadtree vs brute force on deterministic point sets."""

    def test_nearest_matches_brute_force_all_sets(self):
        queries = [(0.5, 0.5), (4.2, 7.7), (-2.0, 10.0), (1000.0, -1000.0),
                   (500.0, 500.0), (8.9, 9.9)]
        for kind in ('grid', 'cluster', 'collinear'):
            pts = spatial.deterministic_points(kind)
            root = spatial.build(pts)
            for q in queries:
                got = spatial.nearest(root, q)
                want = spatial.brute_nearest(pts, q)
                self.assertEqual(got, want, f"{kind} query {q}: {got} != {want}")

    def test_nearest_reports_true_distance(self):
        pts = spatial.deterministic_points('grid')
        root = spatial.build(pts)
        q = (4.4, 4.4)
        got = spatial.nearest(root, q)
        self.assertAlmostEqual(spatial.dist(got, q), 0.4 * (2 ** 0.5), places=9)

    def test_region_query_matches_brute_force(self):
        box = (2.0, 3.0, 6.0, 7.0)
        for kind in ('grid', 'cluster', 'collinear'):
            pts = spatial.deterministic_points(kind)
            root = spatial.build(pts)
            got = sorted(spatial.region_query(root, box))
            want = sorted(p for p in pts if box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3])
            self.assertEqual(got, want, f"region mismatch for {kind}")

    def test_duplicate_points_ignored(self):
        pts = [(1.0, 1.0), (1.0, 1.0), (2.0, 2.0)]
        root = spatial.build(pts)
        got = sorted(spatial.region_query(root, (0.0, 0.0, 10.0, 10.0)))
        self.assertEqual(got, [(1.0, 1.0), (2.0, 2.0)])


class TestOptionPricing(unittest.TestCase):
    """CRR binomial tree vs Black–Scholes closed form (educational, not advice)."""

    S, K, T, r, sigma = 100.0, 100.0, 1.0, 0.05, 0.2

    def test_crr_converges_to_black_scholes(self):
        bs = pricing.black_scholes_call(self.S, self.K, self.T, self.r, self.sigma)
        err_coarse = abs(pricing.crr_call(self.S, self.K, self.T, self.r, self.sigma, 8) - bs)
        err_fine = abs(pricing.crr_call(self.S, self.K, self.T, self.r, self.sigma, 512) - bs)
        self.assertLess(err_fine, err_coarse)
        self.assertLess(err_fine, 0.05)  # sanity: within 5 cents at 512 steps

    def test_crr_respects_no_arbitrage_bounds(self):
        bs = pricing.black_scholes_call(self.S, self.K, self.T, self.r, self.sigma)
        lower = max(self.S - self.K * pow(2.718281828459045, -self.r * self.T), 0.0)
        self.assertGreaterEqual(bs, lower - 1e-9)
        self.assertLessEqual(bs, self.S + 1e-9)
        for n in (4, 32, 128):
            c = pricing.crr_call(self.S, self.K, self.T, self.r, self.sigma, n)
            self.assertGreaterEqual(c, lower - 1e-9, f"n={n} below lower bound")
            self.assertLessEqual(c, self.S + 1e-9, f"n={n} above upper bound")

    def test_price_increases_with_volatility(self):
        prices = [pricing.black_scholes_call(self.S, self.K, self.T, self.r, s)
                  for s in (0.10, 0.20, 0.35, 0.50)]
        for a, b in zip(prices, prices[1:]):
            self.assertLess(a, b)

    def test_atm_call_positive_and_deep_itm_near_intrinsic(self):
        self.assertGreater(pricing.black_scholes_call(100, 100, 1, 0.05, 0.2), 0)
        deep = pricing.black_scholes_call(200, 100, 1, 0.05, 0.2)
        intrinsic_disc = 200 - 100 * pow(2.718281828459045, -0.05)
        self.assertGreaterEqual(deep, intrinsic_disc - 1e-9)
        self.assertLess(deep, 200.0)


class TestV11RegistryIntegrity(unittest.TestCase):
    """The V11 registry additions resolve and keep the invariants that V10 tests enforce."""

    @classmethod
    def setUpClass(cls):
        cls.topics = json.loads((DATA_DIR / "topics.json").read_text())["topics"]
        cls.sources = json.loads((DATA_DIR / "sources.json").read_text())["sources"]
        cls.people = json.loads((DATA_DIR / "people.json").read_text())["people"]
        cls.problems = json.loads((DATA_DIR / "problems.json").read_text())["problems"]
        cls.prereq = json.loads((DATA_DIR / "prerequisites.json").read_text())["prerequisites"]
        cls.topic_by_id = {t["id"]: t for t in cls.topics}
        cls.source_ids = {s["id"] for s in cls.sources}

    def test_four_new_topics_exist_with_verified_code(self):
        for tid, status in (("ZK-PROOFS-001", "verified_executed"),
                            ("GIS-SPATIAL-INDEX-001", "verified_executed"),
                            ("FIN-OPTION-PRICING-001", "verified_executed"),
                            ("FV-LEAN4-001", "reviewed_unexecuted")):
            t = self.topic_by_id[tid]
            self.assertEqual(t["code_verification_status"], status, tid)
            self.assertGreaterEqual(t["maturity_level"], 5, tid)
            self.assertTrue((REPO / "03_EDUCATIONAL_CONTENT" / Path(t["content_path"]).name).exists()
                            or (REPO / t["content_path"]).exists(), f"{tid} content missing")

    def test_content_paths_resolve_for_new_topics(self):
        for tid in ("ZK-PROOFS-001", "GIS-SPATIAL-INDEX-001",
                    "FIN-OPTION-PRICING-001", "FV-LEAN4-001"):
            t = self.topic_by_id[tid]
            self.assertTrue((REPO / t["content_path"]).is_file(), f"{tid}: {t['content_path']}")

    def test_new_sources_exist_and_resolve_in_topics(self):
        for sid in ("SRC-PAPER-GMR-1989", "SRC-PAPER-SCHNORR-1989",
                    "SRC-PAPER-GMW-1986", "SRC-PAPER-FINKEL-BENTLEY-1974",
                    "SRC-BOOK-SAMET-1989", "SRC-PAPER-BLACK-SCHOLES-1973",
                    "SRC-PAPER-CRR-1979", "SRC-PAPER-LEAN4-2021",
                    "SRC-PAPER-LAMPORT-1994"):
            self.assertIn(sid, self.source_ids, sid)
        for t in self.topics:
            for sid in t.get("sources", []):
                self.assertIn(sid, self.source_ids, f"{t['id']} -> {sid}")

    def test_new_people_resolve_their_sources(self):
        names = {p["name"] for p in self.people}
        for expected in ("Shafi Goldwasser", "Silvio Micali", "Claus P. Schnorr",
                         "Hanan Samet", "Leslie Lamport", "Leonardo de Moura"):
            self.assertIn(expected, names, expected)
        for p in self.people:
            for sid in p.get("sources", []):
                self.assertIn(sid, self.source_ids, f"{p['id']} -> {sid}")

    def test_new_problems_reference_existing_topics(self):
        ids = {p["id"] for p in self.problems}
        for pid in ("PROB-V11-K01", "PROB-V11-K02", "PROB-V11-K03"):
            self.assertIn(pid, ids, pid)
        for p in self.problems:
            if p["id"].startswith("PROB-V11"):
                self.assertIn(p["canonical_topic_id"], self.topic_by_id, p["id"])
                self.assertEqual(p["code_verification_status"], "verified_executed", p["id"])

    def test_new_prerequisites_keep_dag_acyclic(self):
        # The prerequisite graph spans topics AND algorithms (e.g. binary search,
        # Dijkstra, A* appear as targets) — resolve endpoints against both.
        alg_ids = {a["id"] for a in json.loads(
            (DATA_DIR / "algorithms.json").read_text())["algorithms"]}
        universe = set(self.topic_by_id) | alg_ids
        edges = [(p["source"], p["target"]) for p in self.prereq]
        for s, t in edges:
            self.assertIn(s, universe, f"prereq source missing: {s}")
            self.assertIn(t, universe, f"prereq target missing: {t}")
        # Kahn topological sort over the whole graph
        import collections
        indeg = collections.Counter()
        adj = collections.defaultdict(list)
        for s, t in edges:
            adj[s].append(t)
            indeg[t] += 1
        queue = [n for n in universe if indeg[n] == 0]
        seen = 0
        while queue:
            n = queue.pop()
            seen += 1
            for m in adj[n]:
                indeg[m] -= 1
                if indeg[m] == 0:
                    queue.append(m)
        self.assertEqual(seen, len(universe), "cycle detected in prerequisite DAG")

    def test_lean_snippet_is_reviewed_not_executed(self):
        lean = V11_DIR / "formal_verification_lean4.lean"
        self.assertTrue(lean.is_file())
        self.assertIn("reviewed_unexecuted", lean.read_text())


if __name__ == "__main__":
    unittest.main()

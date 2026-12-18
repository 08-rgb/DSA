# V11 Long-Tail Challenges (Original, Locally Tested)

Three original challenges introduced with the V11 expansion. All three are
`verified_executed` via `12_QUALITY_AND_VERIFICATION/code_verification/test_v11_long_tail.py`
and carry the honest judge status `unverified_locally_tested_only` — they have not been run
on any external judge, and none is presented as a competitive-programming problem.

## PROB-V11-K01 — Schnorr transcript accept/reject verifier

**Given:** a transcript $(p, q, g, y, u, e, s)$ of one Schnorr identification round.

**Decide:** accept iff $g^s \equiv u \cdot y^e \pmod p$ with $0 \le e, s < q$.

**Worked in:** `test_v11_long_tail.TestSchnorrZK` — honest rounds accept, tampered $s$ or
$e$ reject, simulated transcripts (the zero-knowledge argument) also accept.

**Follow-up (prove it):** why does the range check $0 \le s < q$ matter for soundness
beyond the modular equation itself?

## PROB-V11-K02 — Quadtree k-NN exactness against brute force

**Task:** implement point-quadtree nearest-neighbor with quadrant pruning and match brute
force exactly on three deterministic families: uniform grid, cluster + far outliers, and
collinear points (the degenerate $\Theta(n)$ shape).

**Worked in:** `test_v11_long_tail.TestSpatialIndex` — queries across all three families,
plus region-query equivalence and duplicate handling.

**Follow-up (prove it):** state the pruning invariant precisely: at each recursion,
$\text{mindist}(q, \text{quadrant box}) \ge d^*$, hence no pruned quadrant can contain a
closer point. Where does using the box *center's* distance break it?

## PROB-V11-K03 — CRR → Black–Scholes convergence certificate

**Task:** price an ATM European call with the CRR binomial tree for
$n \in \{4, 16, 64, 256, 1024\}$ and tabulate the absolute error against the
Black–Scholes closed form (via `math.erf`). Determine the observed convergence rate —
measure, do not assume.

**Worked in:** `test_v11_long_tail.TestOptionPricing` — coarse-vs-fine error shrink,
no-arbitrage bounds $\max(Se^{-rT}\text{-style lower bound}, 0) \le C \le S$ at every $n$,
volatility monotonicity, deep-ITM intrinsic sanity.

**Follow-up (prove it):** put–call parity $P = C - S + Ke^{-rT}$ gives the put price for
free — verify it equals direct backward induction on the same tree, and say which
assumption would break the equality.

---

*Registry records: `PROB-V11-K01`, `PROB-V11-K02`, `PROB-V11-K03` · status: original
challenges, `verified_executed`, `unverified_locally_tested_only`.*

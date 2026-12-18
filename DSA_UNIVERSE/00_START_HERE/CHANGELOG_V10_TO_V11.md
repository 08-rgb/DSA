# DSA Universe — V10 → V11 Changelog

**Date:** 2026-12-17 · **Suite:** 100 discovered unittest methods, **0 failures**
(96 executed + 4 explicit toolchain skips: Rust, Go ×2, Java — each skipped with a reason,
never counted as a pass).

V11 is the *long-tail expansion* requested by `NEXT_RESEARCH_CONTINUATION_PROMPT.md`
(Option 2): multi-language CI runners, verified contributor biographies beyond the 9
inherited profiles, and specialized chapters (GIS / Computational Finance /
Zero-Knowledge Proofs / Formal Verification in Lean 4). All V1–V10 content is preserved
unchanged except where this changelog says otherwise.

## 1. Multi-language CI compilation runners

New directory `12_QUALITY_AND_VERIFICATION/code_verification/v11_multi_language/`
with real, compilable implementations — executed only when the toolchain exists:

| Runner | File | Fixture assertions | This environment |
|---|---|---|---|
| C++17 (`g++`) | `binary_search.cpp` | binary search indices + edit distance (kitten→sitting = 3) | **executed ✓** |
| Rust (`rustc`) | `edit_distance.rs` | same edit-distance triple | skipped — `rustc` unavailable |
| Go (`go` ≥1.21) | `shortest_path.go` | Dijkstra fixture `[0,7,9,18,15,23]` | skipped — `go` unavailable |
| Java (`javac`) | `MergeSort.java` | sorted output equals `Arrays.sort`, edge cases | skipped — `javac` unavailable |

Driver: `test_v11_multi_language.py` — `skipUnless(toolchain)` with explicit skip reasons
(the same discipline as the V6 suite's Go skip). A skip is never reported as a pass.

## 2. Contributor biographies — 9 → 15 profiles

Six new profiles in `people.json`, each contribution traceable to a verified source:

| Profile | Contribution anchor | Source |
|---|---|---|
| Shafi Goldwasser | Zero-knowledge interactive proofs | `SRC-PAPER-GMR-1989` (DOI 10.1137/0218012) |
| Silvio Micali | ZK proofs (GMR) + protocol methodology (GMW) | `SRC-PAPER-GMR-1989`, `SRC-PAPER-GMW-1986` |
| Claus P. Schnorr | Schnorr identification (1989) & signatures (1991) | `SRC-PAPER-SCHNORR-1989` (DOI 10.1007/0-387-34805-0_22) |
| Hanan Samet | Spatial data structures (quadtrees, R-trees) | `SRC-BOOK-SAMET-1989` (ISBN 0-201-50255-0) |
| Leslie Lamport | Temporal Logic of Actions (1994) | `SRC-PAPER-LAMPORT-1994` (DOI 10.1145/177492.177726) |
| Leonardo de Moura | Lean prover (2015), Lean 4 (2021) | `SRC-PAPER-LEAN4-2021` (DOI 10.1007/978-3-030-79876-5_37) |

**Every citation above was verified against publisher/DOI records during authoring** — no
citation in V11 is inherited or assumed.

## 3. Long-tail specialized chapters (4 new canonical topics)

| Topic ID | Chapter | Domain | Code status |
|---|---|---|---|
| `ZK-PROOFS-001` | `RESEARCH_FRONTIER/ZK_PROOFS_INTERACTIVE_UNIT.md` | Research Frontier | `verified_executed` (toy Schnorr protocol) |
| `GIS-SPATIAL-INDEX-001` | `ADVANCED_DATA_STRUCTURES/GIS_SPATIAL_INDEXING_UNIT.md` | Advanced Data Structures | `verified_executed` (quadtree vs brute force) |
| `FIN-OPTION-PRICING-001` | `SCIENTIFIC_COMPUTING/OPTION_PRICING_TREES_UNIT.md` | Scientific Computing | `verified_executed` (CRR ↔ Black–Scholes convergence) |
| `FV-LEAN4-001` | `RESEARCH_FRONTIER/FORMAL_VERIFICATION_LEAN4_UNIT.md` | Research Frontier | **`reviewed_unexecuted`** — no Lean toolchain here; snippets reviewed, deliberately not promoted |

Implementations live in `code_verification/v11_long_tail/` (`schnorr_zk.py`,
`spatial_index.py`, `option_pricing.py`, `formal_verification_lean4.lean`) and are executed
by `test_v11_long_tail.py` (23 tests incl. registry integrity + DAG acyclicity).

## 4. Registry deltas

| Registry | V10 | V11 | Change |
|---|---|---|---|
| topics | 100 | **104** | +4 long-tail chapters |
| sources | 90 | **99** | +9 verified (5 DOI, 1 publisher, 1 reference-list, …) |
| people | 9 | **15** | +6 biographies |
| problems | 38 | **41** | +3 original challenges (`PROB-V11-K01..K03`, `unverified_locally_tested_only`) |
| prerequisites | 50 | **54** | +4 edges (prime fields→ZK, spatial trees→GIS, discrete math→finance/logic) |

New sources (all verified during this session):
`SRC-PAPER-GMR-1989`, `SRC-PAPER-SCHNORR-1989`, `SRC-PAPER-GMW-1986`,
`SRC-PAPER-FINKEL-BENTLEY-1974`, `SRC-BOOK-SAMET-1989`, `SRC-PAPER-BLACK-SCHOLES-1973`,
`SRC-PAPER-CRR-1979`, `SRC-PAPER-LEAN4-2021`, `SRC-PAPER-LAMPORT-1994`.

## 5. Test-suite ledger

- V10 baseline: **77 tests, 0 failures, 1 skip** — unchanged and still green.
- V11 additions: **23 tests** (14 executed content/registry tests + 1 C++ runner + 3
  toolchain skips + …; exact split in the suite itself).
- **Total: 100 tests, 0 failures, 4 skips (all with explicit reasons).**

## 6. What V11 does NOT claim

- No Lean, Rust, Go or Java execution happened in this environment (skips are skips).
- The three PROB-V11 challenges are original and locally tested only — no external judge
  verdict, `unverified_locally_tested_only`.
- Option-pricing content is educational numerics, explicitly **not** financial advice; no
  market data, no benchmarks, no performance claims about production systems.
- V10 repair record stands as-is: `V10_1_LATEX_REPAIR_NOTE.md` (7 repairs, 0 katex errors).

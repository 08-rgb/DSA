# Database Query Optimization (System R DP), Join Algorithms, MVCC, and ARIES Recovery

**Canonical ID:** `DB-OPT-MVCC-ARIES-001` | **Internal Milestone:** V8 (Phase H) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** P. G. Selinger, M. M. Astrahan, D. D. Chamberlin, R. A. Lorie, T. G. Price (1979), *"Access Path Selection in a Relational Database Management System,"* *ACM SIGMOD 1979* (`https://www.semanticscholar.org/paper/Access-path-selection-in-a-relational-database-Selinger-Astrahan/7def002796277facffe02aa09e3a1bb101ec0785`).

## 1. The $O(n!)$ Join-Ordering Explosion & System R Bitmask DP
Joining 12 tables has $12! \approx 4.79 \times 10^8$ left-deep join orders, and a bad order can materialize billions of intermediate rows while a good order runs in 2 ms! **System R (Selinger et al., 1979)** solves optimal left-deep join ordering via **Bitmask Dynamic Programming** over table subsets $S \subseteq \{1\dots n\}$ in $O(n \cdot 2^n)$ time, tracking both cheapest plan and **"interesting orders"** (sort orders that avoid downstream `ORDER BY`/`GROUP BY` sorts)—the direct ancestor of **PostgreSQL's `join_search_one_level`**.

## 2. Physical Join Algorithms Compared
- **Nested Loop Join ($O(|R|\cdot |S|)$):** Only viable for tiny outer tables or when an inner B+ Tree index makes it $O(|R|\log|S|)$.
- **Grace Hash Join ($O(|R| + |S|)$ I/O):** Builds an in-memory hash table on the smaller relation (partitioning to disk if larger than RAM) and probes with the larger relation; fastest default for equi-joins.
- **Sort-Merge Join ($O(|R|\log|R| + |S|\log|S|)$):** Shines when inputs are already sorted by B+ Tree index or when non-equi/range predicates apply.

## 3. MVCC Snapshot Isolation & ARIES Crash Recovery (Mohan et al., 1992)
- **MVCC (PostgreSQL, MySQL InnoDB):** Readers never block writers and writers never block readers by tagging row versions with `(xmin, xmax)` transaction IDs; each transaction sees a consistent snapshot as of its start timestamp.
- **ARIES Write-Ahead Logging (WAL):** Guarantees Atomicity & Durability under sudden power loss via **Steal / No-Force** buffering and three recovery passes: (1) **Analysis** (identify active transactions & dirty pages at crash), (2) **Redo** ("repeating history" forward from earliest dirty-page LSN), and (3) **Undo** (rolling back uncommitted transactions backward using Compensation Log Records).
- **Verified Execution:** `test_v8_02_system_r_join_dp_and_hash_join` verifies Bitmask DP optimal join ordering against exhaustive permutation search and verifies Hash Join output equality against Nested Loop Join.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (outline left, prose + systems lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Systems Mystery]` | `[Algorithms & Invariants]` | `[Verified Reference Code]` | `[Production Source Evidence]` | `[Worked Problems]`; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, `prefers-reduced-motion` fallback.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

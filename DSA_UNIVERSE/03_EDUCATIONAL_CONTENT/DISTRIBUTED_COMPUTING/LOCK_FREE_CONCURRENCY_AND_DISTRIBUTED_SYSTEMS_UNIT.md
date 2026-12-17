# Lock-Free Concurrency, Michael–Scott Queues, Vector Clocks, Consistent Hashing, and CRDTs

**Canonical ID:** `DIST-LOCKFREE-CRDT-001` | **Internal Milestone:** V8 (Phase H) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** M. M. Michael & M. L. Scott (1996), *"Simple, Fast, and Practical Non-Blocking and Blocking Concurrent Queue Algorithms,"* *ACM PODC 1996* (`https://www.cs.rochester.edu/u/scott/papers/1996_PODC_queues.pdf`).

## 1. Lock-Free Programming: CAS, the ABA Problem, and Michael–Scott Queue
Mutexes suffer from priority inversion, convoying, and deadlock. Lock-free structures use atomic hardware **Compare-And-Swap (`CAS(addr, expected, new)`)** so at least one thread always makes progress:
- **Michael–Scott Lock-Free Queue (1996 — Java `ConcurrentLinkedQueue`):** Uses a sentinel dummy node and two atomic pointers (`head`, `tail`). Enqueueing appends via `CAS(tail.next, NULL, node)` and cooperatively helps swing `tail` forward if another thread stalled mid-enqueue!
- **The ABA Problem & Safe Memory Reclamation:** If Thread 1 reads `A`, stalls while Thread 2 pops `A`, pops `B`, and recycles memory to push `A` back, Thread 1's `CAS(A)` succeeds erroneously! Solved via **tagged pointers** (version counter) or **Hazard Pointers / Epoch-Based Reclamation / Linux RCU**.

## 2. Distributed Causality, Consistent Hashing, and CRDTs
- **Vector Clocks (Fidge/Mattern, 1988):** Unlike scalar Lamport clocks, an $N$-element vector clock captures **exact causal partial order**: $V_a < V_b \iff$ event $a$ causally happened-before $b$; incomparable vectors identify **true concurrent conflicts** (Amazon Dynamo, Riak).
- **Consistent Hashing (Karger et al., 1997):** Maps both servers (with $v$ virtual nodes) and keys onto a circular hash ring $[0, 2^{32})$. Adding or removing a server remaps only **$1/N$ of keys** instead of nearly 100% under `hash(k) % N`!
- **CRDTs (Conflict-Free Replicated Data Types):** State-based CRDTs form a **Join-Semilattice** (merge is commutative, associative, idempotent: e.g., `G-Counter` taking element-wise `max`), guaranteeing **Strong Eventual Consistency** without coordination!
- **Verified Execution:** `test_v8_04_vector_clocks_consistent_hashing_crdt` verifies Vector Clock causal/concurrent detection, Consistent Hashing minimal key movement upon node addition, and G-Counter CRDT commutativity/associativity/idempotence.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (outline left, prose + systems lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Systems Mystery]` | `[Algorithms & Invariants]` | `[Verified Reference Code]` | `[Production Source Evidence]` | `[Worked Problems]`; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, `prefers-reduced-motion` fallback.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

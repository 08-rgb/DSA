# Hardware Architecture, Memory Allocators, Page Replacement, and Asynchronous I/O

**Canonical ID:** `SYS-HW-ALLOC-IO-001` | **Internal Milestone:** V8 (Phase H) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)

## 1. Hardware Reality: MESI Cache Coherence & False Sharing
Two CPU cores incrementing two *different* `int64` counters sitting adjacent in memory (`struct { int64 a; int64 b; }`) suffer a **$10\times$ slowdown**! Why? Because CPU caches synchronize at **64-byte cache-line granularity** via the **MESI protocol** (Modified, Exclusive, Shared, Invalid). Core 0 writing `a` invalidates Core 1's copy of `b`—bouncing the line across the L3 interconnect ("false sharing"). Padding hot per-thread counters to 64-byte alignment eliminates coherence ping-pong completely.

## 2. Memory Allocators: Buddy System, Slab (`SLUB`), and `jemalloc` / `tcmalloc`
- **Buddy Allocator (Knowlton, 1965 — Linux physical page allocator):** Manages power-of-two blocks; splitting splits $2^k \to 2^{k-1} + 2^{k-1}$, and coalescing locates a block's buddy in **$O(1)$ bitwise XOR** (`addr ^ block_size`)!
- **Slab / `SLUB` Allocator (Bonwick, 1994 — Linux kernel objects):** Pre-caches fixed-size kernel structs (`task_struct`, `inode`) to achieve $O(1)$ lock-free per-CPU allocation with zero internal fragmentation.
- **Size-Class Thread-Local Allocators (`jemalloc`, `tcmalloc`, `mimalloc`):** Route small allocations to thread-local free lists binned by size class (eliminating global `malloc` mutex contention across 128-core servers).

## 3. Page Replacement & Asynchronous I/O (`epoll` $\to$ `io_uring`)
- **Belady's Anomaly:** Surprisingly, giving **FIFO** *more* RAM frames can cause *more* page faults (e.g., reference string `1,2,3,4,1,2,5,1,2,3,4,5` has 9 faults with 3 frames vs. 10 faults with 4 frames!). Stack-property algorithms (**LRU**, **Belady's MIN**) are mathematically immune to Belady's anomaly.
- **Clock (Second-Chance) & ARC:** Approximates LRU in $O(1)$ using a circular buffer + single hardware reference bit; **ARC** balances recency and frequency dynamically.
- **Linux `io_uring` (Axboe, 2019):** Replaces syscall-per-operation overhead with **two shared memory-mapped circular ring buffers** (Submission Queue + Completion Queue) between userspace and kernel, enabling zero-copy batched async I/O.
- **Verified Execution:** `test_v8_01_buddy_allocator_and_belady_anomaly` verifies Buddy split/XOR-coalesce invariant and reproduces Belady's anomaly (`FIFO(4) > FIFO(3)`) while confirming `LRU(4) <= LRU(3)`.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (outline left, prose + systems lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Systems Mystery]` | `[Algorithms & Invariants]` | `[Verified Reference Code]` | `[Production Source Evidence]` | `[Worked Problems]`; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, `prefers-reduced-motion` fallback.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

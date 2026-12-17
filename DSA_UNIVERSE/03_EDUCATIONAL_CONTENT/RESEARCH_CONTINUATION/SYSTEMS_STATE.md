# What should stay, and what should run?

**Units:** SYS-CACHE-CLOCK-001, SYS-QUERY-SUBSETS-001 and SYS-SSA-MERGE-001. **Display:** [systems laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

## The reading-room keys

When a librarian has three desk keys and five readers, FIFO gives up the oldest assignment even when the reader just came back. Exact LRU evicts the least recent access. On real hardware, tracking all recency transitions can cost more than an approximate history bit. CLOCK treats frames as slots around a dial. A reference gives a frame one second chance. On a miss, the hand clears encountered bits until an unmarked victim appears. The page map is a fast lookup from abstract page ID to slot. Real page tables translate virtual pages to physical frames and include state used by the architecture and OS. A TLB caches translations. A TLB miss can complete by reading a page table, while a page fault enters an OS handler. A page fault can arise from access protection or demand allocation without disk I/O.

```{.python #PY-CLOCK-001}
def clock_faults(requests, capacity):
    if capacity < 1:
        raise ValueError("capacity must be positive")
    pages = [None] * capacity
    referenced = [False] * capacity
    locations = {}
    hand = faults = 0
    for page in requests:
        if page in locations:
            referenced[locations[page]] = True
            continue
        faults += 1
        while referenced[hand]:
            referenced[hand] = False
            hand = (hand + 1) % capacity
        if len(locations) == capacity:
            del locations[pages[hand]]
        pages[hand] = page
        locations[page] = hand
        referenced[hand] = True
        hand = (hand + 1) % capacity
    return faults
```

Before the cache fills, insertion advances into the next empty slot because all prior insertions advance the hand without wrapping. Once full, the map and frame array remain bijective by deleting exactly the evicted key. At most $C$ set bits are cleared by a single miss. Across the stream each clearance consumes a bit set by a preceding request. Expected hash operations therefore give amortized $O(1)$ time per request and $O(C)$ space. Adversarial hash inputs and concurrency are outside this model. `None` is a valid page key. Fault counts omit disk latency, dirty write-back, sharing, and memory pressure. Predict how CLOCK and FIFO differ on `A B C D B E` with three slots. Under CLOCK, `B` earns a second chance before `E` and `C` is evicted; FIFO evicts `B`.

CPU scheduling solves a different problem: who consumes service next? Round robin bounds a runnable job's queue wait under bounded peers and service quanta; context switches cost time. Priority scheduling may starve lower-priority jobs without aging or policy limits. EEVDF uses service lag for eligibility and picks an earliest virtual deadline among eligible tasks. Linux v6.12's `Documentation/scheduler/sched-eevdf.rst` describes positive lag as being owed service, and virtual deadline as responsive to requested slice. A virtual deadline is not a real-time completion promise. Capture runnable state, weights, slices, virtual runtimes and queue transitions before comparing observed implementations.

Allocators confront fragmentation. Buddy splitting uses power-of-two blocks so buddies can coalesce efficiently; slab allocators cache objects of selected sizes and lifetimes. A journal records recovery information according to the filesystem's mode; persistence still depends on ordering, barriers and device guarantees. Deadlock avoidance via a safety test asks whether some completion sequence exists under maximum claims. It does not replace locking discipline in general dynamic systems. Hardware branch prediction speculates on control flow; register renaming removes false dependencies when different values reuse an architectural register. Coherence protocols coordinate cache-line visibility among cores, while memory ordering defines what operation order observers may infer. Even disjoint variables can share a coherence line and cause false sharing.

## The join order you did not write

Three reports correlate deliveries, permits, and inspections. If deliveries and permits produce 200,000 candidate rows and permits and inspections produce 300, choosing joins by table size alone can be costly. A left-deep join dynamic program stores a best plan for each set of relations. For each set $S$, try each last relation $r$ and extend an optimal plan for $S\setminus\{r\}$. With an order-independent extension cost under the model, replacing a prefix by a cheaper one improves the total and proves the recurrence by induction. Retaining only one plan per set fails when the next join cares about output order, indexes or partitioning. Keep physical properties in the state, and compare cost models and cardinality estimates against observed plans. SQLite's query planner guide documents its N-nearest-neighbors search inside the NGQP, a bounded alternative to exhaustive search. A B-tree index can offer order; a hash join builds a lookup on one input; a merge join consumes aligned ordered streams.

WAL and MVCC solve distinct questions. A write-ahead log constrains durable ordering so recovery can reconstruct committed effects. MVCC chooses what each reader sees using version visibility rules. A reader may need old versions long after a write is acknowledged. An LSM batches updates into sorted runs and reclaims space through compaction, trading write, read and space amplification. A Bloom filter's negative result can skip a run, assuming the filter covers every relevant key and matches the lookup's encoding.

## A value with two parents

A compiler simplifies `if temperature < 0: label=3 else: label=7`, then uses `label`. The CFG join has two predecessors. Static single assignment renames definitions and the join inserts a φ that selects the value associated with the incoming edge. With a constant condition, removing an edge may reduce the join to a constant, after which dead-code elimination can propagate. LLVM 19.1 LangRef's `phi` instruction specifies predecessor labels and treats incoming value uses as occurring on edges; placement details matter. Liveness is a backward data-flow problem and establishes which values interfere in register allocation. Graph coloring models interference, while spilling creates loads and stores that alter cost. A lexer can use automata to recognize regular tokens, but arbitrary balanced nesting needs stronger state. A tracing collector follows references from roots, while plain reference counting misses unreferenced cycles.

## Systems connections

Link-state routing floods a topology description and computes shortest paths from a local view; distance-vector propagates metrics and can transiently loop. Congestion control adjusts sending in response to network signals. A token bucket constrains a traffic envelope with capacity and refill rate. Lamport timestamps preserve the happens-before implication in one direction; vector clocks can detect concurrency under their model. Consensus quorum intersection matters across terms, and replicated state machines also require log and election rules. Two-phase commit coordinates a transaction's participants and can block when the outcome is unavailable. A CAS success checks the observed value, which can return to a previous bit pattern after intervening changes. Reclamation needs separate lifetime evidence, such as hazard pointers or RCU with applicable grace-period rules. Browser task and microtask scheduling, rendering opportunities, CSS layout and dependency build scheduling share graph concepts but have distinct runtime contracts.

The three central mechanisms are authored here, with a pure CLOCK implementation. Networking, concurrency and browser connections are introductory. See [the solved cache trace](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

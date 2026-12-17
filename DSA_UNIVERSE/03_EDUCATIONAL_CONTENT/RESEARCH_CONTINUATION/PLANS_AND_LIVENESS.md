# Order changes cost, and edges change meaning

Four municipal databases store repair orders, streets, suppliers and invoices. The same inner-join query can start with a huge intermediate or a selective one. SQL tells us the requested result. An optimizer must choose how to reach it.

## A small join planner

For inner joins, ignoring order-sensitive side effects and special operators, compare permutations of relation inputs. For each subset $S$, compute a size estimate $r(S)$ independent of the order used to reach it. Suppose the incremental cost of extending $S\setminus\{j\}$ by table $j$ is $r(S\setminus\{j\})r(\{j\})$, modeling candidate pairs in a nested loop. Then
$$
C(S)=\min_{j\in S}\left(C(S\setminus\{j\})+
       r(S\setminus\{j\})r(\{j\})\right)
$$
with a separately defined singleton cost. Every left-deep plan has a last input $j$. Replacing its prefix by a better plan for the same subset cannot increase the final extension cost because $r$ depends on the subset alone. This is the optimal substructure, and it fails when reaching an intermediate with some additional interesting order or physical property changes later costs. Expanding each state to $(S,\text{property})$ is one repair.

```{.python #PY-LEFT-DEEP-JOIN-001}
def plan_left_deep(table_rows, estimates):
    n = len(table_rows)
    if not 1 <= n <= 18 or any(count < 0 for count in table_rows):
        raise ValueError("expected 1 to 18 nonnegative base row counts")
    full = (1 << n) - 1
    rows = dict(estimates)
    for i, count in enumerate(table_rows):
        rows[1 << i] = count
    if any(mask not in rows or rows[mask] < 0 for mask in range(1, full)):
        raise ValueError("every nonempty proper subset needs a row estimate")
    costs = {1 << i: count for i, count in enumerate(table_rows)}
    parents = {}
    for mask in range(1, full + 1):
        if mask in costs:
            continue
        best = None
        choices = mask
        while choices:
            bit = choices & -choices
            choices ^= bit
            i = bit.bit_length() - 1
            prefix = mask ^ bit
            candidate = (costs[prefix] + rows[prefix] * table_rows[i], i)
            if best is None or candidate < best:
                best = candidate
        costs[mask], parents[mask] = best
    order = []
    mask = full
    while mask in parents:
        i = parents[mask]
        order.append(i)
        mask ^= 1 << i
    order.append(mask.bit_length() - 1)
    return costs[full], list(reversed(order))
```

Inputs are base nonnegative integer row counts and estimates keyed by table membership bitmask. A singleton input needs no intermediate estimates. The first table costs one scan, other inputs are charged through the pair term. A cost tie chooses the smaller last input index, locally for each state. Numeric mask order processes every prerequisite before its owner, since removing a bit lowers the mask. Time $O(n2^n)$, storage $O(2^n)$. Returned order is an ordered list of indices. Cardinality estimation, join legality, indexes, relation statistics and physical methods are separate from this demonstration. For input counts $[10,100,1000]$ with pair estimates $r(3)=1, r(5)=100,r(6)=500$, start with tables 0 and 1. Their combined cost is $10+10\cdot100+1\cdot1000=2010$. If the estimate 1 becomes 300, the previous choice can lose to joining tables 0 and 2 first. Show the estimate sensitivity before replacing a planner result with an operational claim.

PostgreSQL 17.4's `join_search_one_level` searches by join relation level and contains explicit paths for joins between already-built relations, with checks for join clauses and special joins. Its plan search and cost model differ from this left-deep teaching restriction. Merge joins can reward sorted input, hash joins can spill under memory pressure, and nested loops can exploit a highly selective index probe. A one-number estimate per subset cannot capture these effects.

## Why a φ operand belongs on a particular edge

Join blocks in a compiler also combine alternatives. Consider `entry` branching to `cold` or `hot`. Each arm defines its own value, `a` or `b`. The merge block defines `result = phi [a, cold], [b, hot]`. When control travels from `cold`, only `a` is consumed. Counting both `a` and `b` as ordinary uses in the merge would make each value live on both incoming edges and could artificially inflate register pressure. LLVM's Language Reference specifies an incoming value use on the predecessor edge. For an edge $u\to v$, use $\operatorname{in}(v)$ union that edge's incoming φ operands. At the block, $\operatorname{in}(u)=\operatorname{use}(u)\cup(\operatorname{out}(u)\setminus\operatorname{def}(u))$. Here upward-exposed ordinary uses inside a block exclude φ arguments, and definitions include φ results.

```{.python #PY-PHI-LIVENESS-001}
def edge_liveness(successors, uses, definitions, phi_inputs):
    live_in = {block: set() for block in successors}
    live_out = {block: set() for block in successors}
    changed = True
    while changed:
        changed = False
        for block, targets in successors.items():
            outgoing = set()
            for target in targets:
                outgoing.update(live_in[target])
                outgoing.update(phi_inputs.get((block, target), ()))
            incoming = uses.get(block, set()) | (outgoing - definitions.get(block, set()))
            if incoming != live_in[block] or outgoing != live_out[block]:
                live_in[block], live_out[block] = incoming, outgoing
                changed = True
    return live_in, live_out
```

Use a finite CFG mapping every referenced block to a sequence of successors. Pass sets of ordinary upward-exposed uses and definitions and a mapping of edge pairs to incoming operands. The function does not parse or validate SSA. Starting from empty sets reaches the least fixed point because equations are monotone and the finite lattice permits only finitely many additions. Every addition reflects a value that can be used before redefinition on some continuation. Liveness of a value is a may property, so merge uses union. Each changing round adds at least one of at most $2|B||V|$ block/value facts. In a packed representation a round performs $O((|B|+|E|)\lceil |V|/w\rceil)$ word work. The set implementation has a corresponding worst-case $O((|B|+|E|)|V|)$ average-hash bound per round. A reverse-postorder worklist may converge more quickly. Compare with constant propagation, which needs a different lattice and meet rule, and domination, where predecessor intersection expresses an all-paths condition.

## Crashes, quorums and ordering

Write-ahead logging separates a data page's modification from when its durable representation is safe. Log records describing a change must be flushed before the relevant dirty page can be persisted. On crash recovery, a log tail may already be reflected in some pages. Page log sequence numbers and redo rules determine what work to repeat. This durability mechanism differs from MVCC visibility rules, which govern what a transaction is allowed to see. In B-link tree navigation, right links and high keys allow a search to recover after encountering a split. LSM compaction chooses overlap and write amplification tradeoffs, backed by filtering only when Bloom false positives are tolerated.

In Raft, a leader acknowledges a committed log position based on protocol rules, including majority replication and restrictions on entries from older terms. Majorities intersect, but intersection alone does not ensure that a later leader carries committed entries. The RequestVote rule compares log freshness. Paxos likewise combines quorum intersection with a proposal rule that carries forward the accepted value with the highest qualifying ballot. Both require persistence and message-failure assumptions. A majority partition can make progress under the applicable election and timing conditions, whereas a minority cannot safely decide independently. A vector clock distinguishes causal order from concurrency in its model by component-wise comparison. A grow-only counter CRDT merges per-replica counts by maximum before summing. Merging raw totals by addition would count replayed messages twice. Two-phase commit can block participants if a prepared transaction's coordinator is unavailable and the outcome is unknown.

For a networking parallel, link-state routing floods topology information and computes paths from a local graph, while distance-vector routing exchanges estimates with neighbors. A policy-driven path-vector system need not choose the numerically shortest AS path. Token buckets accumulate credits at a rate up to a burst cap. Their explicit boundary conditions distinguish shaping a stream by delaying packets from policing by rejecting or marking them. Queue fairness is separate from link route selection. On a CPU, schedulers also decide among ready tasks, with cache locality, starvation and latency in tension. Cache coherence constrains copies of a cache line, while the programming memory model constrains observable ordering across operations. CAS compares a concrete memory word; safe reclamation still needs an ownership or lifetime discipline.

Practice by predicting the chosen join prefix before changing a size estimate, and by placing both φ inputs in the successor's ordinary uses to reproduce the spurious interference. See the [design contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md) and [release evidence](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)

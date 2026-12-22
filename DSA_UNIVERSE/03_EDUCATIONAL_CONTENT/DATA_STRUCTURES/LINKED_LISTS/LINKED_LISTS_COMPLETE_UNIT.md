# Linked Lists — Pointers, Splices & the Memory Reality (`DS-LINKED-LIST-001`)

## Technical Core, Variants & Memory Reality

A **linked list** stores elements in heap-allocated nodes connected by explicit memory addresses (pointers).

- **Singly Linked List:** `(value, next)` — 1 pointer per node; $O(1)$ insert/delete *given predecessor node*; no backward traversal.
- **Doubly Linked List:** `(prev, value, next)` — 2 pointers per node; $O(1)$ delete given *only* the target node itself (critical for LRU caches).
- **Circular & Sentinel (Dummy) Lists:** Eliminates null-check branches at head/tail boundaries.
- **Unrolled Linked Lists:** Each node holds a small contiguous array of $B$ elements, blending cache locality with $O(1)$ node splicing.

**Critical Counter-Intuition (Memory & Cache Trade-off):** On a 64-bit machine, storing a 4-byte `int` in a doubly linked list requires `4B value + 4B padding + 8B prev + 8B next + allocator header (~8-16B)` $\approx$ **32–40 bytes per integer** — up to **10x the memory** of an `int32` array, plus severe CPU cache misses from pointer chasing!

## Essential Algorithms & Failure Scenarios

- **In-Place Reversal (`ALG-LL-REVERSE-001`):** Three-pointer invariant (`prev`, `curr`, `next_tmp`); $O(n)$ time, $O(1)$ space.
- **Floyd's Cycle Detection (Tortoise & Hare, `ALG-LL-FLOYD-001`):** Fast pointer moves 2 steps, slow moves 1 step. Mathematical proof: if cycle length is $C$ and stem length is $\mu$, meeting occurs inside the cycle at offset $k$ where $2(\mu + k) - (\mu + k) \equiv 0 \pmod C \implies \mu + k \equiv 0 \pmod C$. Resetting one pointer to `head` and advancing both by 1 guarantees collision at the exact cycle entry.
- **Failure Lab Scenario:** Updating `curr.next = prev` *before* saving `next_tmp = curr.next` orphans the remainder of the list (memory leak in C/C++).

## Reference Implementation (Reviewed / Unexecuted)

```python
# Evidence Tier: educational_simplification | Status: reviewed_unexecuted
class Node:
    __slots__ = ("val", "next")
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def detect_cycle_entry(head: Node | None) -> Node | None:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            entry = head
            while entry is not slow:
                entry = entry.next
                slow = slow.next
            return entry
    return None
```

## Verified Real-World Engineering Case: Redis Quicklist (`CASE-REDIS-QUICKLIST-001`)

- **Evidence Tier:** `verified_implementation` ([`redis/src/quicklist.c`](https://github.com/redis/redis/blob/unstable/src/quicklist.c), Matt Stancliff, 2014).
- **Why Pure Linked Lists Failed Redis:** Pure doubly linked lists burned 16 bytes of pointers per tiny string plus allocator fragmentation. Pure compact arrays (`ziplist`/`listpack`) made large lists slow to mutate. Redis solved both by making a **doubly linked list of compact `listpack` blocks** (default 8 KB safety limit), with optional LZF compression on interior nodes.

## Interactive Exploration: Pointer Graph & Heap Scatter

The lab contract for `VIZ-LL-POINTER-001`:

- **Contiguous array vs. scattered heap:** a synchronized linear scan over 12 elements shows simulated cache-line fetches (1 fetch for the array vs. 12 for scattered nodes).
- **Insert after known node vs. insert at index `k`:** demonstrates why "known node" is $O(1)$ while "at index `k`" traverses $k$ hops first.
- **Bug-detective mode:** step through a buggy reversal missing `next_tmp`; orphaned nodes dim with an `ORPHANED / LEAKED` badge.

---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Linked Lists complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

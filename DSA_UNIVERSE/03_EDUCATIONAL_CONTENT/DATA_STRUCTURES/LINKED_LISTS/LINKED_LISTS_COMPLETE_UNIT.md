# Linked Lists — Complete Educational & Website Specification (`DS-LINKED-LIST-001`)

**Canonical ID:** `DS-LINKED-LIST-001` | **Route:** `/topics/linked-lists`  
**Prerequisites:** `DS-ARRAY-001`, `TOP-MEMORY-HIERARCHY-001`  
**Chapter Accent Override:** `--accent-linked-lists` (`#0D9488` light / `#2DD4BF` dark — Teal Pointer)

---

## PART A: EDUCATIONAL SPECIFICATION

### 1. Narrative Transition from Arrays (`STORY-PHOTO-002`)
In `DS-ARRAY-001`, inserting 12 newly discovered 1998 photographs into the middle of our 10,000-photo binder forced us to shift 5,000+ photos down. What if we stop demanding physically adjacent sleeves? Instead, place each photo in *any* free slot and write the location of the **next** photo on a sticky note attached to the current sleeve. Inserting a photo now requires updating only two sticky notes — zero shifting!

### 2. Technical Core, Variants & Memory Reality
A **linked list** stores elements in heap-allocated nodes connected by explicit memory addresses (pointers).
- **Singly Linked List:** `(value, next)` — 1 pointer per node; $O(1)$ insert/delete *given predecessor node*; no backward traversal.
- **Doubly Linked List:** `(prev, value, next)` — 2 pointers per node; $O(1)$ delete given *only* the target node itself (critical for LRU caches).
- **Circular & Sentinel (Dummy) Lists:** Eliminates null-check branches at head/tail boundaries.
- **Unrolled Linked Lists:** Each node holds a small contiguous array of $B$ elements, blending cache locality with $O(1)$ node splicing.

**Critical Counter-Intuition (Memory & Cache Trade-off):** On a 64-bit machine, storing a 4-byte `int` in a doubly linked list requires `4B value + 4B padding + 8B prev + 8B next + allocator header (~8-16B)` $\approx$ **32–40 bytes per integer** — up to **10x the memory** of an `int32` array, plus severe CPU cache misses from pointer chasing!

### 3. Essential Algorithms & Failure Scenarios
- **In-Place Reversal (`ALG-LL-REVERSE-001`):** Three-pointer invariant (`prev`, `curr`, `next_tmp`); $O(n)$ time, $O(1)$ space.
- **Floyd's Cycle Detection (Tortoise & Hare, `ALG-LL-FLOYD-001`):** Fast pointer moves 2 steps, slow moves 1 step. Mathematical proof: if cycle length is $C$ and stem length is $\mu$, meeting occurs inside the cycle at offset $k$ where $2(\mu + k) - (\mu + k) \equiv 0 \pmod C \implies \mu + k \equiv 0 \pmod C$. Resetting one pointer to `head` and advancing both by 1 guarantees collision at the exact cycle entry.
- **Failure Lab Scenario:** Updating `curr.next = prev` *before* saving `next_tmp = curr.next` orphans the remainder of the list (memory leak in C/C++).

### 4. Reference Implementation (Reviewed / Unexecuted)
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

### 5. Verified Real-World Engineering Case: Redis Quicklist (`CASE-REDIS-QUICKLIST-001`)
- **Evidence Tier:** `verified_implementation` ([`redis/src/quicklist.c`](https://github.com/redis/redis/blob/unstable/src/quicklist.c), Matt Stancliff, 2014).
- **Why Pure Linked Lists Failed Redis:** Pure doubly linked lists burned 16 bytes of pointers per tiny string plus allocator fragmentation. Pure compact arrays (`ziplist`/`listpack`) made large lists slow to mutate. Redis solved both by making a **doubly linked list of compact `listpack` blocks** (default 8 KB safety limit), with optional LZF compression on interior nodes.

---

## PART B: WEBSITE PRESENTATION, VISUAL & INTERACTION SPECIFICATION

- **Page Layout:** Inherits `DS-ARRAY-001` editorial rhythm; replaces Memory Lab with **Pointer Graph & Heap Scatter Lab (`VIZ-LL-POINTER-001`)**.
- **Visual Design:** Uses global tokens from `design-tokens.json` + `--accent-linked-lists` (`#0D9488` / `#2DD4BF`). Nodes render as crisp rounded cards (`radius: 8px`) with explicit hex addresses (`0x4F20`) scattered across a subtle heap-memory map; arrows use cubic Bézier curves with directional arrowheads.
- **Concrete Interactions:**
  - **Toggle "Contiguous Array vs. Scattered Heap":** Runs a synchronized linear scan over 12 elements on both structures side-by-side, displaying simulated cache-line fetches (`1` fetch for array vs. `12` fetches for scattered nodes).
  - **Insert After Known Node vs. Insert at Index `k`:** Demonstrates why "known node" is $O(1)$ while "at index `k`" traverses $k$ hops first.
  - **Bug Detective Mode:** Learner steps through a buggy reversal missing `next_tmp`; orphaned nodes dim to 35% opacity with a red `"ORPHANED / LEAKED"` badge.
  - **Responsive & Accessibility:** On mobile `<768px`, nodes wrap cleanly in a serpentine flow with clear directional connectors; keyboard `Tab`/`Arrow` traverses `head -> next` links; ARIA live region announces pointer rewirings (`"Node 0x4F20.next updated from 0x7A10 to 0x9C04"`).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Linked Lists complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

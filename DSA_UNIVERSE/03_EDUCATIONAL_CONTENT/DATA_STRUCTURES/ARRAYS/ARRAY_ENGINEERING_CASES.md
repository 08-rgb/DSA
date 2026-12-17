# Arrays — Verified Real-World Engineering Case Studies

## Case 1: CPython `list` Over-Allocation (`CASE-CPYTHON-LIST-001`)
- **Evidence Tier:** `verified_implementation` + `documented_decision`
- **Source:** [`python/cpython/Objects/listobject.c`](https://github.com/python/cpython/blob/main/Objects/listobject.c) (PSF License 2.0) and Python Core Dev discussion (March 2026, `discuss.python.org/t/consider-increasing-the-growth-factor-of-list-objects/106622`).
- **Mechanism:** CPython's `list` is a contiguous C array of `PyObject*` pointers (`ob_item`). Its growth formula `(newsize + (newsize >> 3) + 6) & ~3` yields an asymptotic growth factor of **~1.125x**, producing capacities `0, 4, 8, 16, 24, 32, 40, 52, 64, 76, ...`.
- **Engineering Rationale:** Python programs routinely allocate millions of tiny lists. Doubling (`2.0x`) can waste up to 50% of allocated pointer slots; `1.125x` caps worst-case unused capacity at ~11% while still guaranteeing $O(1)$ amortized `append`.

## Case 2: OpenJDK `java.util.Arrays.sort` Hybrid Dispatch (`CASE-OPENJDK-SORT-001`)
- **Evidence Tier:** `verified_implementation` + `documented_decision`
- **Source:** [Oracle Java SE `java.util.Arrays` Javadoc](https://docs.oracle.com/javase/8/docs/api/java/util/Arrays.html).
- **Contributors:** Vladimir Yaroslavskiy, Jon Bentley, Joshua Bloch (Dual-Pivot Quicksort); Tim Peters & Josh Bloch (TimSort port).
- **Engineering Rationale:** Primitive arrays (`int[]`, `long[]`, `byte[]`) use Dual-Pivot Quicksort (with insertion sort for small subarrays and counting sort for dense `byte[]`/`short[]`/`char[]`) because stability is meaningless for identical primitives. Object arrays (`Object[]`) use TimSort to preserve stability and exploit pre-existing sorted runs in real business data.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays verified engineering case studies. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

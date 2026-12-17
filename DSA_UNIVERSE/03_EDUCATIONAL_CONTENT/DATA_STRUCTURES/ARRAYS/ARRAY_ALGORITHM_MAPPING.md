# Arrays — Mapped Algorithm Ecosystem

Canonical algorithm records remain stored once in `11_STRUCTURED_DATA/algorithms.json`; this file defines their structural relationship to `DS-ARRAY-001`.

| Algorithm / Technique | Canonical ID | Relationship | Why Contiguous Arrays Enable It |
| :--- | :--- | :--- | :--- |
| **Binary Search** | `ALG-SEARCH-BINARY-001` | `operates-on` | Requires $O(1)$ midpoint access `A[mid]` on sorted data |
| **Two Pointers** | `ALG-SEQ-TWOPTR-001` | `operates-on` | Converging or same-direction index scans in $O(n)$ time, $O(1)$ space |
| **Sliding Window** | `ALG-SEQ-SLIDING-001` | `operates-on` | Maintains incremental window invariant over contiguous subarrays |
| **Prefix Sums & Difference Arrays** | `ALG-SEQ-PREFIX-001` | `operates-on` | Turns $O(n)$ static range sums into $O(1)$ queries; difference arrays turn range adds into $O(1)$ updates |
| **Kadane's Algorithm** | `ALG-SEQ-KADANE-001` | `operates-on` | Linear-time maximum subarray sum via optimal prefix-drop recurrence |
| **Dutch National Flag / Hoare Partition** | `ALG-SORT-PARTITION-001` | `operates-on` | In-place $O(n)$ 2-way and 3-way partitioning powering Quicksort & Quickselect |
| **TimSort & Dual-Pivot Quicksort** | `ALG-SORT-TIMSORT-001` | `operates-on` | Cache-friendly in-place / natural-run array sorting |
| **Boyer–Moore Majority Vote** | `ALG-SEQ-MOORE-001` | `operates-on` | Finds $> n/2$ majority element in $O(n)$ time and $O(1)$ space |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays algorithm ecosystem mapping. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

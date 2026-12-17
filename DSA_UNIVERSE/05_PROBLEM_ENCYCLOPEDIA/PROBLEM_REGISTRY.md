# Master Curated Problem Registry

Full machine-readable metadata lives in `11_STRUCTURED_DATA/problems.json`. Every problem is stored once and mapped many-to-many to topics and solution paradigms.

| Canonical ID | Title | Platform & Verified URL | Primary Insight | Mapped Topics |
| :--- | :--- | :--- | :--- | :--- |
| `PROB-LC-0042` | Trapping Rain Water | [LeetCode 42](https://leetcode.com/problems/trapping-rain-water/) | 4-approach progression: Brute Force → Prefix/Suffix → Monotonic Stack → $O(1)$ Two Pointers | `DS-ARRAY-001`, `DS-STACK-001` |
| `PROB-LC-0004` | Median of Two Sorted Arrays | [LeetCode 4](https://leetcode.com/problems/median-of-two-sorted-arrays/) | Binary search on partition cut in $O(\log(\min(m,n)))$ | `ALG-SEARCH-BINARY-001` |
| `PROB-LC-0041` | First Missing Positive | [LeetCode 41](https://leetcode.com/problems/first-missing-positive/) | In-place cyclic index placement ($O(n)$ time, $O(1)$ space) | `DS-ARRAY-001` |
| `PROB-LC-0053` | Maximum Subarray | [LeetCode 53](https://leetcode.com/problems/maximum-subarray/) | Kadane's prefix-drop recurrence vs. Divide & Conquer segment merge | `DS-ARRAY-001`, `PARADIGM-DP-001` |
| `PROB-LC-0076` | Minimum Window Substring | [LeetCode 76](https://leetcode.com/problems/minimum-window-substring/) | Variable-size sliding window + frequency deficit counter | `DS-ARRAY-001`, `DS-HASH-TABLE-001` |
| `PROB-LC-0084` | Largest Rectangle in Histogram | [LeetCode 84](https://leetcode.com/problems/largest-rectangle-in-histogram/) | Monotonic increasing stack finding nearest smaller left/right in $O(n)$ | `DS-STACK-001` |
| `PROB-LC-0239` | Sliding Window Maximum | [LeetCode 239](https://leetcode.com/problems/sliding-window-maximum/) | Monotonic decreasing deque amortized $O(n)$ | `DS-QUEUE-001`, `DS-ARRAY-001` |
| `PROB-LC-0560` | Subarray Sum Equals K | [LeetCode 560](https://leetcode.com/problems/subarray-sum-equals-k/) | Prefix-sum hash map when negatives break sliding window | `DS-ARRAY-001`, `DS-HASH-TABLE-001` |
| `PROB-CF-0276C` | Little Girl and Maximum Sum | [Codeforces 276C](https://codeforces.com/problemset/problem/276/C) | Difference array offline range frequency + rearrangement inequality | `DS-ARRAY-001` |
| `PROB-CSES-2169` | Nested Ranges Count | [CSES 2169](https://cses.fi/problemset/task/2169) | Sweep-line sorting + coordinate compression + Fenwick Tree | `DS-TREE-FENWICK-001` |
| `PROB-LCK-DYNCON` | Dynamic Graph Vertex Add Component Sum | [Library Checker](https://judge.yosupo.jp/) | Offline Segment Tree over time + Rollback DSU | `DS-TREE-SEGMENT-001`, `DS-GRAPH-001` |
| `PROB-ORIG-KV-PAGE` | Paged KV-Cache Block Allocator | Original Systems/AI Challenge | Virtual-to-physical block table with copy-on-write prefix sharing | `AI-LLM-PAGEDATTN-001`, `TOP-OS-PAGING-001` |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for master problem registry. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

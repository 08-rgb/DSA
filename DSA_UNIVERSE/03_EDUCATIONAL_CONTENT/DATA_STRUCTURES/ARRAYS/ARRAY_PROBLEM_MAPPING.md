# Arrays — Curated Problem Mapping

All problems below are stored once in `11_STRUCTURED_DATA/problems.json` and referenced here with their transfer insight.

| Problem ID | Title & Platform | Core Insight Taught | Associated Techniques |
| :--- | :--- | :--- | :--- |
| `PROB-LC-0042` | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) (LeetCode 42) | Progression from $O(n^2)$ brute force → $O(n)/O(n)$ prefix-suffix max → $O(n)/O(1)$ two pointers & monotonic stack | Two Pointers, Prefix/Suffix, Monotonic Stack |
| `PROB-LC-0053` | [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) (LeetCode 53) | Dropping negative prefixes (Kadane) vs. Divide & Conquer segment merging | Kadane, Divide & Conquer |
| `PROB-LC-0041` | [First Missing Positive](https://leetcode.com/problems/first-missing-positive/) (LeetCode 41) | Using the input array itself as an $O(1)$-space hash table via cyclic index placement | Cyclic Placement, Pigeonhole Principle |
| `PROB-LC-0239` | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) (LeetCode 239) | Maintaining a monotonic deque of candidate indices in amortized $O(n)$ | Sliding Window, Monotonic Deque |
| `PROB-LC-0560` | [Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) (LeetCode 560) | Why sliding window fails with negative numbers, and how prefix-sum frequency hashing solves it in $O(n)$ | Prefix Sums, Hash Map |
| `PROB-CF-0276C` | [Little Girl and Maximum Sum](https://codeforces.com/problemset/problem/276/C) (Codeforces 276C) | Difference array for offline range frequency counting + greedy rearrangement inequality | Difference Array, Sorting, Greedy |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays curated problem mapping. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

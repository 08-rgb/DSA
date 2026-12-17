# Sorting & String Algorithms (`ALG-SORT-QUICKSORT-001`, `ALG-SORT-TIMSORT-001`, `ALG-STR-KMP-001`)

**Canonical IDs:** `ALG-SORT-QUICKSORT-001`, `ALG-SORT-TIMSORT-001`, `ALG-STR-KMP-001`, `ALG-STR-SUFFIX-001` | **Route:** `/algorithms/sorting-and-strings`  
**Chapter Accent Override:** `--accent-search` (`#7C3AED` light / `#A78BFA` dark)

## Educational Specification
- **Sorting Lower Bound:** Any comparison-based sort requires $\Omega(n \log n)$ comparisons in the worst case (decision tree has $n!$ leaves $\implies \text{height} \ge \log_2(n!) = \Theta(n \log n)$). Non-comparison sorts (Counting, Radix, Bucket) bypass this by exploiting bounded integer/key structure.
- **Production Hybrid Sorts:** Quicksort (Hoare 1962), Dual-Pivot Quicksort (OpenJDK primitives), IntroSort (C++ `std::sort`: Quicksort + Heapsort depth fallback + Insertion Sort cutoff), TimSort + Powersort (CPython & Java objects: exploits natural ascending/descending runs).
- **String Matching & Indexing:** Naive $O(nm)$ → **KMP** (Knuth–Morris–Pratt 1977, $O(n+m)$ prefix function $\pi$), **Z-Algorithm** ($O(n+m)$), **Rabin–Karp** (rolling polynomial hash, expected $O(n+m)$), **Boyer–Moore** (sublinear average skips), **Aho–Corasick** (multi-pattern trie automaton), **Manacher** ($O(n)$ palindromes), **Suffix Arrays + LCP (Kasai)**, **Suffix Trees (Ukkonen)**, **Suffix Automata (SAM)**.

## Website Presentation, Visual & Interaction Specification
- **Layout:** **Algorithm Battle Sorting Arena (`VIZ-SORT-BATTLE-001`)** + **KMP Failure-Link Stepper**.
- **Interactions:** Select workload distribution (`Random`, `Nearly Sorted`, `Reversed`, `Many Duplicates`, `Organ-Pipe`) and race Quicksort, Mergesort, Heapsort, TimSort, and Radix Sort side-by-side with live comparison & swap counters.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Sorting and String Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

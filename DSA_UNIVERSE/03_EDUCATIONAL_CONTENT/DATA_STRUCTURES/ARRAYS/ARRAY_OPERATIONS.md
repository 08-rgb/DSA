# Arrays — Operations, Complexity & Failure Modes

## 1. Operation Complexity Matrix

| Operation | Static Array | Dynamic Array | Circular Array | Notes / Assumptions |
| :--- | :--- | :--- | :--- | :--- |
| Access `A[i]` | $O(1)$ | $O(1)$ | $O(1)$ | Requires valid index $0 \le i < n$ |
| Update `A[i] = v` | $O(1)$ | $O(1)$ | $O(1)$ | In-place overwrite |
| Append (End) | N/A (fixed) | $O(1)$ amortized / $O(n)$ worst | $O(1)$ amortized | Worst-case $O(n)$ occurs on capacity resize |
| Prepend (Front) | $O(n)$ | $O(n)$ | $O(1)$ amortized | Standard array shifts all $n$ elements right |
| Insert / Delete at `i` | $O(n - i)$ | $O(n - i)$ | $O(\min(i, n-i))$ | Shifting cost dominates; $O(1)$ if order doesn't matter (swap-with-last) |
| Unsorted Search | $O(n)$ | $O(n)$ | $O(n)$ | Linear scan; SIMD vectorization cuts constant factor |
| Sorted Search | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | Via Binary Search (`ALG-SEARCH-BINARY-001`) |
| Slice / Copy `[l..r)` | $O(r - l)$ | $O(r - l)$ | $O(r - l)$ | Except zero-copy views (`std::span`, Rust `&[T]`, NumPy views) which are $O(1)$ |

## 2. Edge Cases & Production Failure Modes

1. **Off-by-One & Out-of-Bounds Access:** In C/C++, `A[n]` is Undefined Behavior (memory corruption / security vulnerabilities like buffer overflows); in Java/Rust/Python, it raises `ArrayIndexOutOfBoundsException` / panic / `IndexError`.
2. **Iterator / Pointer Invalidation:** Appending to a C++ `std::vector` that triggers reallocation frees the old heap buffer, dangling any raw pointers or iterators held to earlier elements.
3. **False Sharing in Multithreaded Arrays:** Two threads writing to `A[0]` and `A[1]` on different CPU cores bounce the same 64-byte cache line back and forth across cores, degrading parallel throughput drastically.
4. **Tail-Latency Spikes on Resize:** Even though append is $O(1)$ amortized, a single resize of a 100-million-element array can stall a latency-sensitive service for hundreds of milliseconds unless capacity is pre-reserved (`reserve()` / `ensureCapacity()`).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays operations and failure modes. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

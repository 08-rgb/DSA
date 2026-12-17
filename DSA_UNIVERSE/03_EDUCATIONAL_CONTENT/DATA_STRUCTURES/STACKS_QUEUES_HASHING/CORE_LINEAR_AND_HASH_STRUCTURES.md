# Stacks, Queues, Priority Queues & Hash Tables (`DS-STACK-001`, `DS-QUEUE-001`, `DS-HEAP-BINARY-001`, `DS-HASH-TABLE-001`)

**Canonical IDs:** `DS-STACK-001`, `DS-QUEUE-001`, `DS-HEAP-BINARY-001`, `DS-HASH-TABLE-001`, `DS-TRIE-001` | **Route:** `/topics/core-structures`  
**Chapter Accent Override:** `--accent-arrays` (`#2563EB` / `#60A5FA`)

## Educational Specification
- **Stacks & Monotonic Stacks (`DS-STACK-001`):** LIFO discipline; call stack, expression parsing (Shunting-Yard), DFS, undo history (noting real editors use Command Pattern + snapshots, not naive state stacks). **Monotonic Stack** solves Next Greater Element, Stock Span, and Largest Rectangle in Histogram (`PROB-LC-0084`) in $O(n)$ because each element is pushed and popped at most once.
- **Queues, Circular Buffers & Monotonic Deques (`DS-QUEUE-001`):** FIFO discipline; BFS, OS task scheduling, producer-consumer ring buffers. **Monotonic Deque** maintains sliding-window extrema (`PROB-LC-0239`) in $O(n)$.
- **Binary & $d$-ary Heaps (`DS-HEAP-BINARY-001`):** Complete binary tree stored implicitly in a contiguous array (`parent = (i-1)//2`, `left = 2i+1`, `right = 2i+2`). Floyd's bottom-up `heapify` runs in **$O(n)$** (not $O(n \log n)$!) because $\sum_{h=0}^{\log n} \frac{n}{2^{h+1}} \cdot h \le n$.
- **Hash Tables (`DS-HASH-TABLE-001`):** Universal hashing, load factor $\alpha = n/m$, Separate Chaining vs. Open Addressing (Linear Probing, Quadratic Probing, Double Hashing, Robin Hood Hashing, SwissTable/Abseil SIMD metadata bytes, Cuckoo Hashing). Adversarial hash-flooding DoS attacks → SipHash randomized keys (Python/Rust).

## Website Presentation, Visual & Interaction Specification
- **Layout:** Unified comparative explorer with four interactive mini-labs: Monotonic Stack Histogram Tracer, Circular Ring Buffer Pointer Wheel, Implicit Array-Heap Dual View, and Hash Collision & Load-Factor Simulator.
- **Interactions:** In the Hash Lab, drag load factor $\alpha$ from `0.25` to `0.95` and watch probe-length histograms explode for Linear Probing (primary clustering) vs. Robin Hood vs. Separate Chaining.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Core Linear and Hash Structures. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

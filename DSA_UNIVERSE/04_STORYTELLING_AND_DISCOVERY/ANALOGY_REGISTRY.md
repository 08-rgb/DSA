# Canonical Analogy Registry (With Mandatory Breakpoints)

| Analogy ID | Concept | Everyday Scenario | Where It Works | Where It Breaks |
| :--- | :--- | :--- | :--- | :--- |
| `ANAL-LOCKER-001` | Array | Numbered hallway lockers | Contiguous indexing, stride arithmetic | Real lockers hold variable-sized items |
| `ANAL-TREASURE-001` | Singly Linked List | Scavenger hunt clues | $O(1)$ splicing by rewriting a clue card | Real clues don't show 64-bit pointer overhead or L1 cache misses |
| `ANAL-PLATES-001` | Stack | Spring-loaded cafeteria plate stack | LIFO push/pop discipline | Real software undo stacks use command deltas & branching trees |
| `ANAL-DICTIONARY-001` | Binary Search | Opening a sorted physical dictionary near the middle | Halving search space via ordering | Physical books support interpolation search; binary search strictly halves |
| `ANAL-EXPRESS-TRAIN-001` | Skip List / HNSW | Local + express + superfast rail layers | Long-range jumps on upper layers, fine steps on Layer 0 | HNSW layers are proximity graphs, not 1D sorted lines |
| `ANAL-DESK-LIBRARY-001` | FlashAttention SRAM Tiling | Bringing one small stack of books to your desk (SRAM) instead of walking back to the basement archive (HBM) after every sentence | Captures I/O-awareness & tiling perfectly | Real SRAM tiling also requires exact online softmax rescaling |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for analogy registry. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

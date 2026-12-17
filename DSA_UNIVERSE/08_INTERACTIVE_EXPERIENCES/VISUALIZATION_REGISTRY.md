# Reusable Visualization Engine Registry

All visualizers in `11_STRUCTURED_DATA/visualizations.json` share 7 config-driven engines rather than one-off bespoke scripts:
1. `LinearMemoryEngine` (Arrays, Circular Buffers, Heaps, Hash Tables, Prefix Sums)
2. `PointerGraphEngine` (Linked Lists, Skip Lists, LRU Cache)
3. `TreeHeapEngine` (BST, AVL, Red-Black, Segment Tree, Fenwick, B-Tree, Recursion Tree)
4. `GraphTraversalEngine` (BFS, DFS, Dijkstra, Bellman-Ford, A*, MST, HNSW Layers)
5. `DPTableEngine` (1D/2D DP tables + subproblem DAG overlay + rolling-row compression)
6. `MatrixTilingEngine` (2D Row/Col-Major Cache Lab, FlashAttention SRAM/HBM Tiling, PagedAttention KV Blocks)
7. `ComplexityPlotter` (Empirical op-counter + asymptotic curve overlay)
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Reusable Visualization Engine Registry. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

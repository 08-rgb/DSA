# Trees & Hierarchical Structures Catalog (`DS-TREE-BINARY-001`, `DS-TREE-BTREE-001`, `DS-TREE-FENWICK-001`)

**Canonical IDs:** `DS-TREE-BINARY-001`, `DS-TREE-AVL-001`, `DS-TREE-RBTREE-001`, `DS-TREE-BTREE-001`, `DS-TREE-FENWICK-001`, `DS-TRIE-001` | **Route:** `/topics/trees`  
**Chapter Accent Override:** `--accent-trees` (`#16A34A` light / `#4ADE80` dark)

## Educational Specification
- **Binary Trees & BSTs:** Pre/In/Post/Level traversals; BST invariant (`left < root < right`); worst-case $O(n)$ degeneration on sorted insertions motivating self-balancing trees.
- **Balanced BSTs:** AVL Trees (strict height balance $|\Delta h| \le 1$, faster lookups), Red-Black Trees (Guibas & Sedgewick 1978, height $\le 2\log_2(n+1)$, fewer rotations on insert/delete — used in Linux `rbtree`, C++ `std::map`, Java `TreeMap`), Splay Trees (Sleator & Tarjan 1985, self-adjusting amortized $O(\log n)$), Treaps (randomized heap+BST).
- **Disk & Storage Trees:** B-Trees & B+ Trees (Bayer & McCreight 1972; PostgreSQL Lehman-Yao `nbtree`). High branching factor $B \approx 200\text{--}1000$ keeps 1 billion keys within height 3–4 disk pages.
- **Range & Bitwise Trees:** Fenwick Tree / BIT (Fenwick 1994, `i & -i` prefix sums), Sparse Tables ($O(1)$ idempotent RMQ), Segment Trees (`DS-TREE-SEGMENT-001`), Interval Trees, KD-Trees, Quadtrees, Octrees, R-Trees.
- **Tree Decomposition & Queries:** Euler Tour flattening, Lowest Common Ancestor (Binary Lifting in $O(\log n)$), Heavy-Light Decomposition (HLD), Centroid Decomposition, Link-Cut Trees.

## Website Presentation, Visual & Interaction Specification
- **Layout:** Interactive Tree Evolution Gallery (`TreeHeapEngine`) allowing learners to insert `[1, 2, 3, 4, 5, 6, 7]` simultaneously into a plain BST, AVL Tree, Red-Black Tree, and B-Tree ($t=2$) to watch height and rotations diverge in real time.
- **Interactions:** Click any node in AVL/RB Tree to inspect balance factor / color invariants; step through LL, RR, LR, RL rotations with synchronized parent-child pointer highlighting.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Trees and Hierarchical Structures. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.

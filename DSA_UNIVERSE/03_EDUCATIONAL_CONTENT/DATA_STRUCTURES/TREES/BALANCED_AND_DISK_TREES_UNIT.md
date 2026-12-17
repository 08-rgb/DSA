# Balanced Search Trees, Disk B+ Trees, and Fenwick Trees

**Canonical IDs:** `ds.avl_tree`, `ds.red_black_tree`, `ds.b_plus_tree`, `ds.fenwick_tree` | **Maturity Level:** Level 8 (Fenwick `verified_executed` in `test_08_fenwick_tree`; RB/B-Tree primary-source verified)  
**Primary Sources:**
- R. Bayer & E. McCreight (1972), *"Organization and Maintenance of Large Ordered Indexes,"* *Acta Informatica* 1:173–189 (`https://doi.org/10.1007/BF00288683`).
- L. J. Guibas & R. Sedgewick (1978), *"A Dichromatic Framework for Balanced Trees,"* *19th FOCS*, pp. 8–21 (`https://sedgewick.io/wp-content/themes/sedgewick/papers/1978Dichromatic.pdf`).
- P. M. Fenwick (1994), *"A New Data Structure for Cumulative Frequency Tables,"* *SPE* 24(3):327–336 (`https://blogs.asarkar.com/assets/docs/algorithms/Fenwick%20Tree%20-%20Fenwick.pdf`).
- SQLite `btree.c` (`https://github.com/endlesssoftware/sqlite3/blob/master/btree.c`) and PostgreSQL `nbtree/README` (`https://github.com/postgres/postgres/blob/master/src/backend/access/nbtree/README`).

## 1. Why Unbalanced BSTs Collapse & How Rotations Restore Balance
Inserting sorted keys $1, 2, \dots, n$ into an ordinary Binary Search Tree degenerates it into a linked list of height $n-1$, turning $O(\log n)$ queries into $O(n)$. **Tree rotations** (Left Rotation, Right Rotation) re-parent a node in $O(1)$ pointer updates while strictly preserving the in-order BST key sequence.

## 2. AVL Trees vs. Red-Black Trees
- **AVL Trees (Adelson-Velsky & Landis, 1962):** Enforce $|\text{height}(L) - \text{height}(R)| \le 1$ at every node. Maximum height is $\le 1.44 \log_2(n+2)$. Faster lookups, but deletion can trigger $O(\log n)$ rotations up to the root.
- **Red-Black Trees (Guibas & Sedgewick, 1978):** Encode a 2-3-4 tree into a binary tree via red/black edge coloring: (1) root is black, (2) no two consecutive red nodes, (3) every root-to-null path has the same **black-height** $bh$. Maximum height is $\le 2 \log_2(n+1)$. Crucial engineering win: **at most 2 rotations on insert and at most 3 rotations on delete**! That bounded rebalancing cost is why `std::map`, Java `TreeMap`, and the Linux Kernel **EEVDF** CPU scheduler (`rbtree`) choose Red-Black Trees over AVL.

## 3. B-Trees and B+ Trees — Matching Hardware Page Sizes
On SSDs and disks, reading 1 byte fetches an entire **4 KB – 16 KB page** (SQLite default page size is 4,096 bytes; PostgreSQL is 8,192 bytes). A binary tree with branching factor 2 wastes 99% of every page read and requires $\sim 30$ random I/Os for 1 billion keys.
- A **B+ Tree** packs $B \approx 200\text{--}1000$ keys per internal page so a 1-billion-row table has height **only 3 or 4** ($\log_{500}(10^9) \approx 3.3$), with top levels pinned in RAM.
- All row pointers/payloads live in **doubly-linked leaf pages**, turning SQL `BETWEEN` range scans into sequential page reads.
- PostgreSQL `nbtree` extends Bayer–McCreight with **Lehman–Yao (1981) high keys and right-link pointers** so concurrent readers never block on page splits.

## 4. Fenwick Tree (Binary Indexed Tree) — Bitwise Prefix Sums
A Fenwick Tree stores partial sums in a 1-indexed array `bit[1..n]` where `bit[i]` covers the range ending at `i` of length $\text{LSB}(i) = i \mathbin{\&} (-i)$ (two's-complement lowest set bit):
- **Point update (`add(i, delta)`):** Walk upward via `i += i & -i` in $O(\log n)$ steps.
- **Prefix query (`prefix_sum(i)`):** Walk downward via `i -= i & -i` in $O(\log n)$ steps.
- **Verification Status:** `verified_executed` (`test_08_fenwick_tree`, 120 randomized differential tests).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).

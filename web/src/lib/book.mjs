/**
 * DSA Universe — the two-pillar book: Data Structures & Algorithms.
 *
 * Pure data + pure helpers. No fs, no registries — safe to import from
 * astro.config.mjs, .astro pages, and client islands alike.
 *
 * Every lesson points at an existing content record (topic slug or algorithm
 * slug) so the whole archive remains the source of truth. `only` optionally
 * restricts a lesson to specific compiled sections (heading-id slugs) when a
 * content file is shared by several lessons. `redirectFrom` lists old slugs
 * (topics/algorithms) that now land on this lesson.
 */

/** Editorial slug: same rules as the compile pipeline's slugify(). */
export function slugify(text) {
  return (
    String(text)
      .toLowerCase()
      .replace(/`/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'section'
  );
}

/** Clean URL slug for a problem/case page (from its title). */
export function slugifyTitle(title) {
  return slugify(title);
}

/**
 * lesson: { slug, title, topic?|alg?, only?, extra?, redirectFrom? }
 * chapter: { n, title, blurb, lessons }
 */
export const PILLARS = [
  {
    id: 'data-structures',
    title: 'Data Structures',
    tagline: 'How data lives in memory — and how to bend it to your will.',
    startHint: 'Start with how data really lives in memory.',
    chapters: [
      {
        n: 1,
        title: 'Foundations & Memory',
        blurb: 'How data lives in memory, binary & addresses, CPU cache lines, measuring growth.',
        lessons: [
          {
            slug: 'foundations',
            title: 'How Data Lives in Memory',
            topic: 'foundations',
            only: ['opening-mystery', 'data-representation', 'memory-management', 'computational-models'],
          },
          {
            slug: 'measuring-growth',
            title: 'Measuring Growth & Amortized Analysis',
            topic: 'asymptotic-analysis',
            only: ['asymptotic-amortized-analysis'],
          },
          {
            slug: 'hardware-memory',
            title: 'Cache Coherence, Allocators & Async I/O',
            topic: 'cpu-coherence-buddy-slab-allocators-page-replacement-io-uring',
          },
        ],
      },
      {
        n: 2,
        title: 'Arrays & Strings',
        blurb: 'Static arrays, dynamic arrays & resizing, multidimensional & circular arrays, strings.',
        lessons: [
          { slug: 'arrays', title: 'Static & Dynamic Arrays', topic: 'arrays' },
          {
            slug: 'specialized-arrays',
            title: 'Multidimensional, Sparse & Circular Arrays',
            topic: 'multidimensional-jagged-sparse-csr-circular-arrays-strings',
          },
        ],
      },
      {
        n: 3,
        title: 'Linked Lists',
        blurb: 'Singly linked lists, doubly & circular lists, unrolled & skip lists, hybrids in practice.',
        lessons: [
          { slug: 'linked-lists', title: 'Singly, Doubly & Circular Lists', topic: 'linked-lists', redirectFrom: ['floyd-cycle-detection'] },
          {
            slug: 'skip-lists',
            title: 'Skip Lists & Probabilistic Ordering',
            topic: 'skip-lists',
            only: ['skip-lists'],
            extra: ['streaming-sketches-persistent-succinct-structures'],
          },
        ],
      },
      {
        n: 4,
        title: 'Stacks, Queues & Hashing',
        blurb: 'Stacks & monotonic stacks, queues & deques, hash tables & collisions, lock-free queues.',
        lessons: [
          { slug: 'stacks', title: 'Stacks & Monotonic Stacks', topic: 'stacks', only: ['stacks-monotonic-stacks'] },
          {
            slug: 'queues',
            title: 'Queues, Deques & Ring Buffers',
            topic: 'queues',
            only: ['queues-circular-buffers-monotonic-deques'],
          },
          { slug: 'hash-tables', title: 'Hash Tables & Collisions', topic: 'hash-tables', only: ['hash-tables'] },
          {
            slug: 'monotonic-deques',
            title: 'Monotonic Stacks & Deques in Depth',
            topic: 'stacks-queues-deques-monotonic-stacks-monotonic-queues',
          },
          {
            slug: 'bloom-filters',
            title: 'Bloom Filters & Quotient Filters',
            topic: 'bloom-filters',
            only: ['bloom-quotient-filters'],
          },
          {
            slug: 'lock-free-queues',
            title: 'Lock-Free Queues & Distributed State',
            topic: 'lock-free-queues-michael-scott-vector-clocks-consistent-hashing-crdts',
          },
        ],
      },
      {
        n: 5,
        title: 'Trees & Heaps',
        blurb: 'Binary trees & traversals, self-balancing BSTs, heaps, tries & radix trees.',
        lessons: [
          {
            slug: 'binary-trees',
            title: 'Binary Trees & Self-Balancing BSTs',
            topic: 'binary-trees',
            only: ['binary-trees-bsts', 'balanced-bsts', 'disk-storage-trees', 'tree-decomposition-queries'],
          },
          {
            slug: 'splay-treaps',
            title: 'Splay Trees, Treaps & Mergeable Heaps',
            topic: 'splay-trees-treaps-mergeable-heaps-binomial-fibonacci-pairing',
          },
          { slug: 'binary-heaps', title: 'Binary & d-ary Heaps', topic: 'binary-heaps', only: ['binary-ary-heaps'] },
          {
            slug: 'avl-red-black',
            title: 'AVL & Red-Black Trees',
            topic: 'avl-red-black-trees',
            only: ['1-why-unbalanced-bsts-collapse-how-rotations-restore-balance', '2-avl-trees-vs-red-black-trees'],
          },
          {
            slug: 'priority-queues-bitsets',
            title: 'Priority Queues, Bitsets & Language Collections',
            topic: 'priority-queues-d-ary-heaps-bitsets-language-collections',
          },
          {
            slug: 'tries',
            title: 'Tries, Radix & Suffix Structures',
            topic: 'tries-radix-trees-suffix-arrays-lcp-suffix-automata',
          },
        ],
      },
      {
        n: 6,
        title: 'Range & Disk Trees',
        blurb: 'Segment trees & lazy propagation, fenwick trees, sparse tables, B-trees, B+ & LSM-trees.',
        lessons: [
          { slug: 'segment-trees', title: 'Segment Trees & Lazy Propagation', topic: 'segment-trees' },
          { slug: 'fenwick-trees', title: 'Fenwick Trees', topic: 'fenwick-trees', only: ['range-bitwise-trees'], extra: [] },
          {
            slug: 'sparse-persistent',
            title: 'Sparse, Persistent & Wavelet Trees',
            topic: 'sparse-tables-persistent-segment-trees-wavelet-trees-cuckoo-filters',
          },
          {
            slug: 'b-trees',
            title: 'B-Trees & B+ Trees (Disk Indexes)',
            topic: 'b-trees-b-trees-disk-page-indexes',
            only: ['3-b-trees-and-b-trees-matching-hardware-page-sizes'],
          },
          { slug: 'databases', title: 'LSM-Trees & Database Internals', topic: 'databases' },
          {
            slug: 'lsm-rocksdb',
            title: 'LSM-Trees & RocksDB in Production',
            topic: 'lsm-trees-rocksdb-leveled-compaction',
            only: ['case-study-1-rocksdb-leveled-compaction-lsm-tree-in-production'],
          },
        ],
      },
      {
        n: 7,
        title: 'Graphs',
        blurb: 'Graph representations, weighted & directed graphs, disjoint set union, proximity graphs.',
        lessons: [
          { slug: 'graphs', title: 'Representations, Traversals & DSU Basics', topic: 'graphs' },
          {
            slug: 'disjoint-set-union',
            title: 'Disjoint Set Union & Kruskal MST',
            topic: 'disjoint-set-union-kruskal-mst',
          },
          { slug: 'hnsw', title: 'HNSW & Proximity Graphs', topic: 'hnsw-vector-search' },
          {
            slug: 'vector-search',
            title: 'Vector Search & Nearest Neighbors',
            topic: 'retrieval',
            only: ['a-relevant-neighbor-can-be-far-away'],
          },
        ],
      },
      {
        n: 8,
        title: 'Specialized & Systems Structures',
        blurb: 'Persistent & immutable structures, spatial trees, cache & block structures, probabilistic sketches.',
        lessons: [
          {
            slug: 'operating-systems',
            title: 'Scheduling & Virtual Memory (LRU, CLOCK, Belady)',
            topic: 'operating-systems',
          },
          {
            slug: 'eevdf-scheduler',
            title: 'EEVDF Scheduling & the Linux rbtree',
            topic: 'linux-kernel-eevdf-scheduler-rbtree',
            only: ['case-study-3-linux-kernel-eevdf-cpu-scheduler-augmented-red-black-tree'],
          },
          {
            slug: 'paged-kv',
            title: 'Paged KV-Cache Blocks (vLLM)',
            topic: 'paged-attention',
          },
          { slug: 'spatial-indexing', title: 'Spatial Indexing & GIS', topic: 'spatial-indexing-gis' },
          { slug: 'bvh', title: 'Bounding Volume Hierarchies', topic: 'hierarchy', only: ['which-boxes-should-a-ray-visit'], redirectFrom: ['box-bvh'] },
          { slug: 'hyperloglog', title: 'HyperLogLog & Cardinality', topic: 'hyperloglog-cardinality-estimation', only: ['2-hyperloglog-counting-billions-in-1-5-kilobytes'] },
          {
            slug: 'count-min',
            title: 'Count-Min Sketch & Streaming Frequency',
            topic: 'count-min-sketch-streaming-frequency',
          },
          {
            slug: 'interval-trees',
            title: 'Interval, KD & R-Trees',
            topic: 'interval-trees-kd-trees-quadtrees-octrees-r-trees',
          },
        ],
      },
    ],
  },
  {
    id: 'algorithms',
    title: 'Algorithms',
    tagline: 'Ideas that solve problems — from a single halving step to a global optimum.',
    startHint: 'Start with a puzzle: find the invariant before the formula.',
    chapters: [
      {
        n: 1,
        title: 'Thinking & Analysis',
        blurb: 'Problem decomposition, growth rates & recurrences, invariants & induction, amortized analysis.',
        lessons: [
          {
            slug: 'discrete-foundations',
            title: 'Problem Decomposition & Discrete Foundations',
            topic: 'discrete-math-logic-sets-combinatorics-probability',
          },
          {
            slug: 'induction-recurrences',
            title: 'Induction, Invariants & Recurrences',
            topic: 'induction-and-recurrences',
            only: [
              'proof-craft',
              'discrete-math-number-theory',
              'polynomials-transforms',
              'computability-complexity-theory',
            ],
            redirectFrom: ['logarithms'],
          },
          {
            slug: 'master-akrabazzi',
            title: 'Master & Akra–Bazzi Recurrences',
            topic: 'recurrences-master-akra-bazzi-bit-manipulation-cpu-architecture',
          },
          {
            slug: 'computability',
            title: 'Computability & Complexity (P, NP, PSPACE)',
            topic: 'computability-halting-problem-p-np-pspace-pcp',
          },
          {
            slug: 'formal-proofs',
            title: 'Formal Proofs with Lean',
            topic: 'formal-verification-lean4',
          },
        ],
      },
      {
        n: 2,
        title: 'Searching & Sequence Patterns',
        blurb: 'Linear & binary search, binary search on the answer, two pointers & sliding window, prefix sums.',
        lessons: [
          {
            slug: 'searching-family',
            title: 'Linear, Jump & Interpolation Search',
            topic: 'searching-family-linear-jump-exponential-interpolation-fibonacci-answer',
          },
          { slug: 'binary-search', title: 'Binary Search & the Halving Mystery', alg: 'binary-search' },
          {
            slug: 'sequence-patterns',
            title: 'Two Pointers, Sliding Window & Kadane',
            topic: 'quickselect-median-of-medians-sliding-window-kadane-boyer-moore-next-perm',
            redirectFrom: ['kadane'],
          },
          {
            slug: 'top-k',
            title: 'Exact Top-K & Heap Selection',
            alg: 'exact-filtered-topk',
            only: ['exact-top-k-with-a-deterministic-tie-rule'],
          },
        ],
      },
      {
        n: 3,
        title: 'Sorting',
        blurb: 'Elementary sorts, merge sort & quicksort, heapsort & hybrid sorts, non-comparison sorts.',
        lessons: [
          {
            slug: 'elementary-sorts',
            title: 'Elementary Sorts & Sorting Networks',
            topic: 'elementary-sorts-shell-sort-bucket-sort-bitonic-sorting-networks',
          },
          { slug: 'merge-sort', title: 'Merge Sort & External k-Way Merge', topic: 'merge-sort-external-k-way-merge' },
          {
            slug: 'quicksort',
            title: 'QuickSort & Introsort',
            topic: 'quicksort-3-way-partition-introsort',
            redirectFrom: ['quicksort'],
          },
          { slug: 'heapsort', title: 'HeapSort', topic: 'heapsort-williams-1964' },
          { slug: 'timsort', title: 'TimSort & Powersort', topic: 'timsort-powersort', redirectFrom: ['timsort'] },
          { slug: 'radix-sorts', title: 'Counting & Radix Sorts', topic: 'counting-sort-lsd-radix-sort' },
        ],
      },
      {
        n: 4,
        title: 'Recursion & Divide-and-Conquer',
        blurb: 'Recursion & call stacks, backtracking & pruning, divide-and-conquer, fast transforms.',
        lessons: [
          { slug: 'recursion', title: 'Recursion & Call Stacks', topic: 'recursion' },
          {
            slug: 'backtracking',
            title: 'Backtracking, Pruning & Meet-in-the-Middle',
            topic: 'backtracking-branch-and-bound-meet-in-the-middle',
          },
          {
            slug: 'fft-ntt',
            title: 'Advanced Number Theory & FFT/NTT',
            topic: 'advanced-number-theory-cooley-tukey-fft-ntt',
          },
          {
            slug: 'convolution',
            title: 'Polynomial Convolution & NTT',
            topic: 'convolution',
            only: ['two-impulse-responses'],
            redirectFrom: ['radix-two-ntt'],
          },
          {
            slug: 'complex-fft',
            title: 'Complex FFT & the Wraparound Trap',
            topic: 'complex-fft',
            only: ['complex-fft-and-the-wraparound-trap'],
            redirectFrom: ['radix2-fft'],
          },
          {
            slug: 'subset-transform',
            title: 'Subset Zeta & Möbius Transforms',
            topic: 'subset-transform',
            only: ['when-the-index-operator-is-or'],
            redirectFrom: ['subset-zeta'],
          },
        ],
      },
      {
        n: 5,
        title: 'Greedy & Dynamic Programming',
        blurb: 'Greedy & exchange arguments, memoization vs tabulation, classic 1D/2D DP, interval & bitmask DP.',
        lessons: [
          { slug: 'dynamic-programming', title: 'Memoization, Tabulation & Optimization', topic: 'dynamic-programming' },
          {
            slug: 'greedy-advanced-dp',
            title: 'Greedy Methods & Advanced DP',
            topic: 'greedy-matroids-huffman-bitmask-tree-interval-digit-dp-cht',
          },
          {
            slug: 'bellman',
            title: 'Bellman Value Operators',
            topic: 'bellman-operator',
            only: ['from-labels-to-sequential-decisions'],
          },
        ],
      },
      {
        n: 6,
        title: 'Graph Algorithms',
        blurb: 'BFS, DFS & topological sort, shortest paths, heuristic search, spanning trees, flow & matching.',
        lessons: [
          { slug: 'dijkstra', title: "Dijkstra's Algorithm", alg: 'dijkstra' },
          {
            slug: 'graph-traversals',
            title: 'BFS, DFS & Topological Sort',
            topic: 'graph-representations-bfs-0-1-bfs-dfs-kahn-topo-sort-bipartite',
          },
          {
            slug: 'all-pairs-mst-flow',
            title: 'All-Pairs Paths, Spanning Trees & Flow',
            topic: 'floyd-warshall-johnson-prim-boruvka-mst-push-relabel-hopcroft-karp',
          },
          {
            slug: 'scc',
            title: "Tarjan's SCC & Strong Connectivity",
            topic: 'tarjan-s-strongly-connected-components',
          },
          { slug: 'max-flow', title: "Dinic's Maximum Flow", topic: 'dinic-s-maximum-flow-algorithm' },
          {
            slug: 'structural-graphs',
            title: 'Bridges, Euler Tours & PageRank',
            topic: 'tarjan-bridges-articulation-points-eulerian-hierholzer-pagerank',
          },
          {
            slug: 'tree-algorithms',
            title: 'LCA, Heavy-Light & Centroid Decomposition',
            topic: 'binary-lifting-lca-heavy-light-decomposition-centroid-decomposition',
          },
          {
            slug: 'a-star',
            title: 'A* Heuristic Search',
            topic: 'informed-search',
            only: ['a-wheelchair-accessible-museum-route'],
            redirectFrom: ['a-star', 'astar-reopening'],
          },
        ],
      },
      {
        n: 7,
        title: 'String & Geometry Algorithms',
        blurb: 'Pattern matching, compression & suffix methods, sequence alignment, computational geometry.',
        lessons: [
          { slug: 'kmp', title: 'KMP & String Indexing', topic: 'kmp-prefix-function-string-indexing', redirectFrom: ['kmp'] },
          {
            slug: 'rolling-hash',
            title: 'Rolling Hash, Z-Algorithm & Manacher',
            topic: 'rabin-karp-rolling-hash-z-algorithm-manacher-palindrome',
          },
          {
            slug: 'bwt',
            title: 'BWT & Reversible Neighborhoods',
            topic: 'reversible-neighborhood',
            only: ['a-reversible-change-of-neighborhood'],
            extra: ['predict-a-position-then-let-the-sensor-disagree', 'numerical-and-quantum-parallels'],
            redirectFrom: ['bwt-lf-reference'],
          },
          {
            slug: 'local-alignment',
            title: 'Sequence Alignment (Smith–Waterman)',
            topic: 'local-alignment',
            only: ['find-a-shared-passage'],
            extra: ['evidence-before-speedups'],
            redirectFrom: ['smith-waterman-linear-score'],
          },
          {
            slug: 'affine-traceback',
            title: 'Affine-Gap Traceback',
            alg: 'affine-local-trace',
            only: ['a-local-alignment-with-affine-gaps'],
          },
          {
            slug: 'computational-geometry',
            title: 'Convex Hulls & Computational Geometry',
            topic: 'computational-geometry-convex-hull-line-sweep-rotating-calipers-closest-pair',
          },
          {
            slug: 'segment-intersection',
            title: 'Exact Segment Intersection',
            topic: 'crossing-segments',
            only: ['segment-intersection-using-integer-predicates'],
            redirectFrom: ['segment-intersect'],
          },
          {
            slug: 'monotone-chain',
            title: 'Orientation Tests & Monotone Chain Hull',
            topic: 'turn',
            only: ['the-orchard-perimeter'],
            redirectFrom: ['andrew-monotone-chain'],
          },
        ],
      },
      {
        n: 8,
        title: 'Advanced & Applied Algorithms',
        blurb: 'Number theory, randomized & approximation, online & scheduling, matrix tiling, parallel reductions.',
        lessons: [
          {
            slug: 'congruence',
            title: 'Congruence, CRT & Modular Arithmetic',
            topic: 'congruence',
            redirectFrom: ['generalized-crt-merge'],
          },
          {
            slug: 'prime-enumeration',
            title: 'Prime Windows & Sieves',
            topic: 'prime-window',
            only: ['listing-versus-testing'],
            redirectFrom: ['linear-sieve', 'segmented-sieve'],
          },
          {
            slug: 'primality',
            title: 'Primality Witnesses for 64-bit Integers',
            topic: 'prime-u64',
            only: ['a-compositeness-witness'],
            redirectFrom: ['miller-rabin-u64'],
          },
          {
            slug: 'modular-sqrt',
            title: 'Square Roots in Prime Fields',
            topic: 'modular-root',
            only: ['why-square-roots-have-two-signs'],
            extra: ['exercises-engineering-and-presentation'],
            redirectFrom: ['tonelli-shanks'],
          },
          {
            slug: 'randomized-online',
            title: 'Randomized, Approximation & Online Algorithms',
            topic: 'randomized-approximation-online-competitive-streaming-algorithms',
          },
          {
            slug: 'clock',
            title: 'CLOCK & Page Replacement',
            topic: 'clock',
            only: ['the-reading-room-keys'],
            extra: ['systems-connections'],
            redirectFrom: ['clock-page-replacement'],
          },
          {
            slug: 'join-order',
            title: 'Join Ordering & Physical Properties',
            topic: 'join-order',
            only: ['the-join-order-you-did-not-write'],
          },
          {
            slug: 'join-planner',
            title: 'A Small Join Planner',
            alg: 'left-deep-join',
            only: ['a-small-join-planner'],
            extra: ['crashes-quorums-and-ordering'],
          },
          {
            slug: 'phi-liveness',
            title: 'φ-Liveness on Control-Flow Edges',
            alg: 'phi-liveness',
            only: ['why-a-operand-belongs-on-a-particular-edge'],
          },
          {
            slug: 'query-optimization',
            title: 'System R Join DP, MVCC & ARIES',
            topic: 'system-r-dp-join-optimization-hash-merge-joins-mvcc-aries-recovery',
          },
          {
            slug: 'compiler-dataflow',
            title: 'Dominators, SSA & Register Allocation',
            topic: 'compiler-dominators-ssa-form-liveness-graph-coloring-register-allocation',
          },
          {
            slug: 'ssa-merge',
            title: 'SSA Merging & Value Tracking',
            topic: 'ssa-merge',
            only: ['a-value-with-two-parents'],
          },
          {
            slug: 'linear-algebra',
            title: 'Linear Algebra for Computing',
            topic: 'linear-algebra-for-computing',
            only: ['linear-algebra-optimization'],
          },
          {
            slug: 'flash-attention',
            title: 'FlashAttention & IO-Aware Tiling',
            topic: 'flash-attention',
          },
          {
            slug: 'attention-groups',
            title: 'Grouped Attention & Shared KV',
            topic: 'attention-groups',
            only: ['query-heads-can-share-memory'],
          },
          {
            slug: 'grouped-attention-ref',
            title: 'Grouped-Query Attention Reference',
            alg: 'grouped-attention',
            only: ['grouped-attention-with-no-materialized-kv-repetitions'],
            extra: ['from-the-oracle-to-an-actual-stack'],
          },
          {
            slug: 'tree-reduction',
            title: 'GPU Tree Reductions & Work/Span',
            topic: 'tree-reduction',
            only: ['other-computational-tradeoffs'],
            redirectFrom: ['ordered-pairwise-reduction'],
          },
          {
            slug: 'rope-gqa',
            title: 'RoPE, GQA & GPU Matrix Tiling',
            topic: 'rope-grouped-query-attention-gqa-gpu-blelloch-scan-gemm-filtered-ann',
          },
          {
            slug: 'speculative-decoding',
            title: 'Speculative Decoding',
            topic: 'speculative-decoding-leviathan-et-al-2023',
            only: ['1-speculative-decoding-memory-bandwidth-arbitrage-without-quality-loss'],
          },
          {
            slug: 'reverse-mode',
            title: 'Reverse-Mode Automatic Differentiation',
            topic: 'reverse-mode-automatic-differentiation',
            only: ['3-reverse-mode-automatic-differentiation-backpropagation-as-dag-dp'],
          },
          {
            slug: 'stable-logistic', title: 'Stable Logistic Loss & Gradients', topic: 'stable-logistic', only: ['stable-loss-and-local-sensitivity'], redirectFrom: ['stable-logistic'],
          },
          { slug: 'numerics', title: 'Numerical Bisection & Stability', topic: 'numeric-bracket', redirectFrom: ['reduction-direction', 'numeric-root-bisection'] },
          {
            slug: 'conjugate-gradient',
            title: 'Conjugate Gradient for SPD Systems',
            topic: 'conjugate-gradient',
            only: ['a-room-full-of-sparse-equations'],
          },
          {
            slug: 'numerical-linear-algebra',
            title: 'Numerical Linear Algebra & Optimization',
            topic: 'numerical-linear-algebra-conjugate-gradient-optimization',
          },
          {
            slug: 'dual-certificate',
            title: 'Certificates & Optimization Bounds',
            topic: 'dual-certificate',
            only: ['optimization-by-a-checkable-upper-bound'],
          },
          { slug: 'option-pricing', title: 'Binomial Trees & Black–Scholes', topic: 'option-pricing-crr' },
          { slug: 'quantum', title: 'Quantum Algorithms (Grover & Shor)', topic: 'quantum-algorithms' },
          { slug: 'zk-proofs', title: 'Zero-Knowledge Proofs', topic: 'zero-knowledge-proofs' },
          {
            slug: 'pq-compression',
            title: 'Post-Quantum Crypto & Compression',
            topic: 'post-quantum-cryptography-nist-fips-203-ml-kem-compression-lz77-bwt-ans',
          },
          {
            slug: 'applied-geometry',
            title: 'Ray Tracing, Robotics & Bioinformatics',
            topic: 'ray-tracing-bvh-sah-robotics-rrt-kalman-bioinformatics-fm-index-quantum-grover',
          },
          {
            slug: 'raft',
            title: 'Raft Distributed Consensus',
            topic: 'raft-distributed-consensus',
            only: ['case-study-4-raft-consensus-algorithm-replicated-state-machines'],
          },
          {
            slug: 'router-networking',
            title: 'Router LPM Tries, Token Bucket & TCP BBR',
            topic: 'router-lpm-tries-token-bucket-tcp-bbr-browser-virtual-dom-css-matching',
          },
        ],
      },
    ],
  },
];

/** Flat lesson list in reading order (pillar → chapter → lesson). */
export const LESSONS = PILLARS.flatMap((p) =>
  p.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, pillar: p.id, chapterN: c.n }))),
);

const bySlug = new Map();
for (const l of LESSONS) {
  if (bySlug.has(l.slug)) throw new Error(`book.mjs: duplicate lesson slug ${l.slug}`);
  bySlug.set(l.slug, l);
}
export const lessonBySlug = bySlug;

/** Canonical lesson URL: /data-structures/4/hash-tables */
export function lessonUrl(lesson) {
  return `/${lesson.pillar}/${lesson.chapterN}/${lesson.slug}`;
}

/** All lesson URLs keyed by source topic slug and by redirect slug. */
export function topicLessonMap() {
  const m = new Map();
  for (const l of LESSONS) {
    if (l.topic) m.set(l.topic, lessonUrl(l));
    for (const r of l.redirectFrom ?? []) m.set(r, lessonUrl(l));
  }
  return m;
}

export function algLessonMap() {
  const m = new Map();
  for (const l of LESSONS) {
    if (l.alg) m.set(l.alg, lessonUrl(l));
    for (const r of l.redirectFrom ?? []) m.set(r, lessonUrl(l));
  }
  return m;
}

/** Previous / next lesson in continuous reading order (crosses chapters). */
export function adjacentLessons(slug) {
  const i = LESSONS.findIndex((l) => l.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: LESSONS[i - 1] ?? null, next: LESSONS[i + 1] ?? null };
}

/** Lessons of one chapter with prev/next inside the book order. */
export function chapterOf(slug) {
  const l = lessonBySlug.get(slug);
  if (!l) return null;
  const pillar = PILLARS.find((p) => p.id === l.pillar);
  return pillar?.chapters.find((c) => c.n === l.chapterN) ?? null;
}

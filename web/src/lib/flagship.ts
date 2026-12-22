/**
 * Flagship lesson storytelling data — Phase 3.
 *
 * Every story, gate, analogy, misconception and bridge below is grounded in
 * the source bundles: STORY_REGISTRY.md / ARRAY_NARRATIVE.md / ANALOGY_REGISTRY.md /
 * MISCONCEPTION_ENCYCLOPEDIA.md / CHARACTER_DESIGN.md / CHAPTER_TRANSITIONS.md
 * and each topic's own compiled unit. Evidence tiers are carried verbatim from
 * the story registry; nothing here invents citations, benchmarks or history.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface GateOption {
  label: string;
}
export interface FlagshipStory {
  storyId: string;
  evidenceTier: string;
  title: string;
  hook: string;
  body: string;
  gate: { question: string; options: GateOption[]; insight: string };
  /** Direct-entry chip for mid-arc visitors (narrative system §5). */
  previous?: string;
}
export interface CharacterCue {
  at: 'mystery' | 'pitfall';
  name: string;
  symbol: string;
  role: string;
  line: string;
}
export interface AnalogyCard {
  id: string;
  source: string;
  scenario: string;
  maps: string[];
  breaks: string;
}
export interface Misconception {
  id: string;
  claim: string;
  truth: string;
}
export interface Bridge {
  solved: string;
  assumption: string;
  constraint: string;
  relation: string;
  nextTitle: string;
  nextHref: string;
  futureDoor?: string;
}
export interface CodeTab {
  lang: string;
  status: string;
  statusKey: string;
  note: string;
  code: string;
}
export interface RefLens {
  complexity: Array<{ op: string; cost: string }>;
  invariants: string[];
  definitions: Array<{ term: string; def: string }>;
  code?: CodeTab[];
}
export interface EngLens {
  hardware: string[];
  failures: string[];
  cases: Array<{ id: string; title: string; tier: string; note: string }>;
  tradeoffs?: Array<{ choice: string; cost: string }>;
}
export interface ResLens {
  proofs: Array<{ title: string; body: string }>;
  provenance: string;
  frontier?: string;
}
export interface Flagship {
  slug: string;
  story: FlagshipStory;
  characters: CharacterCue[];
  analogy: AnalogyCard;
  misconception: Misconception;
  bridge: Bridge;
  ref: RefLens;
  eng: EngLens;
  res: ResLens;
}

/* ---- build-time excerpts from the verification bundles (read-only) ---- */
const BUNDLE = join(process.cwd(), '..', 'DSA_UNIVERSE');

function goEditSnippet(): string {
  const md = readFileSync(join(BUNDLE, '05_PROBLEM_ENCYCLOPEDIA/V6_WORKED_PROBLEMS.md'), 'utf8');
  const m = md.match(/```\{\.go #GO-CSES-EDIT-001\}\n([\s\S]*?)^```$/m);
  return (m?.[1] ?? '').trim();
}
function rustEditSnippet(): string {
  const src = readFileSync(join(BUNDLE, '12_QUALITY_AND_VERIFICATION/code_verification/v11_multi_language/edit_distance.rs'), 'utf8');
  return src.trim();
}
/** First python fence of a topic unit — labeled Reviewed Code, exactly as its header says. */
function unitPython(relPath: string): CodeTab {
  const md = readFileSync(join(BUNDLE, relPath), 'utf8');
  const m = md.match(/```python\n([\s\S]*?)^```$/m);
  const body = (m?.[1] ?? '').trim();
  const header = body.split('\n').find((l) => l.includes('Evidence Tier')) ?? '# reviewed_unexecuted';
  return {
    lang: 'Python',
    status: 'Reviewed Code',
    statusKey: 'reviewed_unexecuted',
    note: header.replace(/^#\s*/, ''),
    code: body,
  };
}
const UNIT_PYTHON: Record<string, string> = {
  arrays: '03_EDUCATIONAL_CONTENT/DATA_STRUCTURES/ARRAYS/ARRAY_MASTER_CONTENT.md',
  'linked-lists': '03_EDUCATIONAL_CONTENT/DATA_STRUCTURES/LINKED_LISTS/LINKED_LISTS_COMPLETE_UNIT.md',
  'segment-trees': '03_EDUCATIONAL_CONTENT/DATA_STRUCTURES/TREES/SEGMENT_TREE_COMPLETE_UNIT.md',
};

const TS_DP_EXCERPT = `// Excerpt — web/src/engines/dpTable.ts (the lab's trace engine, vitest-verified)
export function editDistanceTrace(a: string, b: string): DpStep[] {
  // base row/column: distance to the empty string
  for (let i = 0; i <= m; i++) table[i]![0] = i;
  for (let j = 0; j <= n; j++) table[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const diag = table[i - 1]![j - 1]! + cost;  // substitute / match
      const up   = table[i - 1]![j]! + 1;         // delete a[i]
      const left = table[i]![j - 1]! + 1;         // insert b[j]
      table[i]![j] = Math.min(diag, up, left);
    }
  }
}`;

export const FLAGSHIPS: Record<string, Flagship> = {
  arrays: {
    slug: 'arrays',
    story: {
      storyId: 'STORY-PHOTO-001',
      evidenceTier: 'hypothetical',
      title: 'The Box of 10,000 Photographs',
      hook: 'Can you find the photo from November 2005 without flipping 4,811 sleeves?',
      body:
        'A family trunk holds 10,000 printed photographs spanning 1965–2025, filed in numbered sleeves 0–9,999, sorted by date. Finding sleeve #4,812 is arithmetic, not flipping: base position + index × stride. Then a cousin finds 12 lost photos from 1998 that must go into the middle — and every photo from 1999 onward has to shift.',
      gate: {
        question: 'How would you insert between #500 and #501 without moving #501–#9,999?',
        options: [
          { label: 'Shift every later sleeve right by one — simple, but O(n)' },
          { label: 'Leave a sticky note on #500 saying where the new photo lives' },
          { label: 'Binary-search the date and re-sort the binder' },
        ],
        insight:
          'Inside the array model there is no trick: contiguity is what makes the read instant (addr = base + i × stride) and what makes the middle insert a shift. The sticky-note escape hatch is a pointer — exactly what the next chapter builds. Arrays keep the uncontested win on reads and sequential scans; they pay on middle inserts.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'Wait — if I can jump to #4,812 with one multiplication, why is inserting one photo a disaster?',
      },
      {
        at: 'pitfall',
        name: 'Kabir',
        symbol: '0x',
        role: 'Systems engineer',
        line: 'Reading A[0] already pulls A[0..15] into L1 — a 64-byte cache line holds 16 int32s. The hardware is on arrays’ side… until you start chasing pointers.',
      },
    ],
    analogy: {
      id: 'ANAL-LOCKER-001',
      source: 'ANALOGY_REGISTRY.md',
      scenario: 'Numbered school lockers',
      maps: [
        'Locker number = index; fixed locker width = element stride; hallway start = base address',
        'Explains O(1) address calculation (base + i × stride) and fixed capacity',
      ],
      breaks:
        'Real lockers hold objects of varying sizes; typed arrays enforce a uniform byte width (or store uniform-width pointers).',
    },
    misconception: {
      id: 'M-02',
      claim: 'Big-O describes exact runtime — if both traversals are Θ(n), they take the same time.',
      truth:
        'Asymptotics hide constants and cache behaviour. Sequential array traversal can be 5×–20× faster than pointer-chasing over the same node count (hardware prefetch + cache lines), and M-02’s own counterexample f(n)=2n² beats g(n)=500·n·log₂n for every n < 2800.',
    },
    bridge: {
      solved: 'O(1) random access and cache-friendly sequential scans via contiguous stride memory.',
      assumption: 'Middle insertions and deletions are rare — elements basically stay put.',
      constraint: 'Frequent splices at arbitrary positions without copying millions of elements.',
      relation: 'alternative_approach',
      nextTitle: 'Linked Lists (Singly, Doubly, Circular & Unrolled)',
      nextHref: '/topics/linked-lists',
      futureDoor: 'Redis Quicklist (CASE-REDIS-QUICKLIST-001) later combines both worlds.',
    },
    ref: {
      complexity: [
        { op: 'Random access A[i]', cost: 'O(1) — one multiply-add' },
        { op: 'Search (unsorted / sorted)', cost: 'O(n) / O(log n)' },
        { op: 'Append (dynamic array)', cost: 'O(1) amortized' },
        { op: 'Insert / delete at middle', cost: 'O(n) shift' },
        { op: 'Sequential scan', cost: 'Θ(n), cache-line friendly' },
      ],
      invariants: [
        'size ≤ capacity; capacity immutable after allocation until a resize',
        'Every element has uniform stride s bytes — addr(A[i]) = base + i × s',
        'Geometric growth α > 1 keeps append O(1) amortized (α = 2, 1.5, ≈1.125 in CPython)',
      ],
      definitions: [
        { term: 'Dynamic array', def: 'Heap buffer with size ≤ capacity that grows geometrically on overflow.' },
        { term: 'Ring buffer', def: 'Contiguous buffer with modular wrap-around — O(1) at both ends.' },
        { term: 'Amortized cost', def: 'Average cost per operation over a worst-case sequence (potential method).' },
      ],
      code: [unitPython(UNIT_PYTHON['arrays']!)],
    },
    eng: {
      hardware: [
        '64-byte cache lines: reading A[0] loads A[0..15] int32s into L1 automatically',
        'Hardware prefetchers detect linear strides — sequential traversal runs 5×–20× faster than pointer chasing',
        'Row-major traversal along the non-contiguous axis causes cache-line thrashing',
      ],
      failures: [
        'Resize copies k elements — an O(n) latency spike inside an otherwise O(1) append',
        'Left-to-right in-place insert overwrites the next element before it is read (Memory Lab failure mode)',
        'Column-major access of row-major data destroys locality on large 2-D workloads',
      ],
      cases: [
        { id: 'CASE-CPYTHON-LIST-001', title: 'CPython list ( Objects/listobject.c )', tier: 'verified_implementation', note: 'Contiguous PyObject* array with ~1.125× over-allocation: (s + (s >> 3) + 6) & ~3.' },
        { id: 'CASE-OPENJDK-SORT-001', title: 'OpenJDK Arrays.sort', tier: 'verified_implementation', note: 'Dual-Pivot Quicksort with insertion/counting cutoffs for primitives; TimSort where stability is required.' },
        { id: 'CASE-TIMSORT-001', title: 'CPython & OpenJDK TimSort', tier: 'inherited', note: 'Natural-run merging tuned to real-world partial order in array data.' },
      ],
      tradeoffs: [
        { choice: 'α = 2.0 (GCC std::vector)', cost: 'Low copy factor, up to 50% unused capacity' },
        { choice: 'α = 1.5 (Java ArrayList)', cost: 'Moderate copies, up to 33% unused — freed blocks reusable' },
        { choice: 'α ≈ 1.125 (CPython list)', cost: 'Higher copy factor, at most ≈11% unused capacity' },
      ],
    },
    res: {
      proofs: [
        {
          title: 'Potential-method proof: append is O(1) amortized',
          body:
            'Φ(Dᵢ) = 2·sizeᵢ − capacityᵢ ≥ 0. No resize: actual cost 1, ΔΦ = 2 → amortized 3. Resize k → 2k: actual k+1, ΔΦ = 2 − k → amortized 3. Any constant α > 1 gives O(1) amortized with copy work ∝ 1/(α−1).',
        },
      ],
      provenance: 'Maturity and evidence tier come straight from the registry record (DS-ARRAY-001).',
      frontier: 'Sparse/CSR layouts and swizzled (Morton-order) tiling push locality beyond plain row-major.',
    },
  },

  'linked-lists': {
    slug: 'linked-lists',
    story: {
      storyId: 'STORY-PHOTO-002',
      evidenceTier: 'hypothetical',
      title: 'Carrying the Photo Trunk Forward',
      hook: 'Insert 12 lost 1998 photos without shifting 5,000 sleeves — how?',
      body:
        'Same trunk, new trick: stop demanding physically adjacent sleeves. Place each photo in any free slot and write the location of the next photo on a sticky note attached to the current sleeve. Inserting now updates only two sticky notes — zero shifting — but every hop costs a real address chase.',
      previous:
        'In Arrays (STORY-PHOTO-001) we shifted 5,000+ photos to insert 12 found 1998 prints. This chapter carries the same trunk forward: what if the binder never had to be contiguous?',
      gate: {
        question: 'Where do the 12 lost 1998 photos go — and what does that really cost?',
        options: [
          { label: 'Rewrite two sticky notes — O(1) once you hold the predecessor' },
          { label: 'Shift 5,000 sleeves right, again' },
          { label: 'Rebuild the whole trunk sorted by date' },
        ],
        insight:
          'With the predecessor in hand, pointer rewiring is O(1) — no shifting. The honest price: ~32–40 bytes per int (value + prev/next + allocator header) instead of 4, and each hop may land on a different 64-byte cache line (~100 ns DRAM vs ~1 ns for an L1 memmove). Finding the predecessor is still O(n): insertion is only O(1) given the node.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'Zero shifting — so linked lists always beat arrays, right?',
      },
      {
        at: 'pitfall',
        name: 'Dev',
        symbol: '!',
        role: 'Skeptic',
        line: 'Counterexample first: finding the insertion point is still O(n), and every hop may be a different cache line. Contiguous memmove in L1 runs circles around pointer chasing.',
      },
    ],
    analogy: {
      id: 'ANAL-TREASURE-001',
      source: 'ANALOGY_REGISTRY.md',
      scenario: 'Scavenger-hunt clue cards',
      maps: [
        'Each clue card names where the next clue lives — O(1) splicing by rewriting one card',
        'Order lives in the notes, not in physical adjacency',
      ],
      breaks:
        'Real clue cards hide none of the costs: 64-bit pointer overhead per node and L1 cache misses on every hop are invisible in the paper metaphor.',
    },
    misconception: {
      id: 'M-01',
      claim: 'Linked lists are faster than arrays for insertion because insertion is O(1).',
      truth:
        'Finding the insertion point is O(n) with pointer-chasing cache misses (each node may sit on a different 64-byte line, ~100 ns DRAM latency), while shifting 100 contiguous ints is one SIMD memmove inside L1 (~1 ns). Unless you already hold an iterator — and elements are huge or must never move — contiguous or chunked lists (Redis quicklist) win 5×–50×.',
    },
    bridge: {
      solved: 'O(1) splices given a node — no shifting, elements may live anywhere in the heap.',
      assumption: 'One next-pointer chain is enough — structure is a line.',
      constraint: 'Relationships between items (many-to-many, adjacency, reachability) — a line cannot express them.',
      relation: 'generalization',
      nextTitle: 'Graphs, Representations & Traversals',
      nextHref: '/topics/graphs',
      futureDoor: 'Adjacency lists reuse exactly these pointer nodes — one list per vertex.',
    },
    ref: {
      complexity: [
        { op: 'Insert/delete given predecessor node', cost: 'O(1)' },
        { op: 'Delete given target (doubly linked)', cost: 'O(1)' },
        { op: 'Find by index / search', cost: 'O(n)' },
        { op: 'Memory per element (doubly, 64-bit)', cost: '≈32–40 B vs 4 B array' },
      ],
      invariants: [
        'next/prev consistency: node.next.prev === node whenever prev is non-null',
        'Reversal keeps a three-pointer invariant (prev, curr, next_tmp) — save next before rewiring',
        'Floyd: fast and slow meet inside a cycle; reset one to head → both step 1 → exact entry',
      ],
      definitions: [
        { term: 'Sentinel node', def: 'Dummy head/tail that removes null-check branches at boundaries.' },
        { term: 'Unrolled list', def: 'Node holding a small contiguous array — splicing plus cache locality.' },
        { term: 'Orphaned node', def: 'Subtree unreachable after a lost pointer — a leak in C/C++.' },
      ],
      code: [unitPython(UNIT_PYTHON['linked-lists']!)],
    },
    eng: {
      hardware: [
        'Pointer chasing defeats prefetchers: one node per cache line, ~100 ns per hop vs ~1 ns L1 hit',
        'Allocator headers (~8–16 B) and 8-byte alignment padding inflate tiny nodes',
        'Unrolled/chunked lists recover locality — the industry’s answer (Redis quicklist, B-tree leaves)',
      ],
      failures: [
        'Reversal that writes curr.next = prev before saving next_tmp orphans the rest of the list (leak)',
        'A stale prev link after splice corrupts reverse traversal silently',
        'Freeing a node still referenced by another node’s next → use-after-free',
      ],
      cases: [
        { id: 'CASE-REDIS-QUICKLIST-001', title: 'Redis Quicklist ( src/quicklist.c )', tier: 'verified_implementation', note: 'Doubly linked list of compact listpack blocks, default 8 KB safety limit, optional LZF interior compression.' },
      ],
      tradeoffs: [
        { choice: 'Singly (value, next)', cost: '1 pointer/node — no backward walk, cheapest splice' },
        { choice: 'Doubly (prev, value, next)', cost: '2 pointers/node — O(1) delete given only the node' },
        { choice: 'Unrolled blocks', cost: 'O(1) node splicing + partial cache locality per block' },
      ],
    },
    res: {
      proofs: [
        {
          title: 'Floyd’s cycle-entry proof',
          body:
            'If the cycle has length C and stem length μ, first meeting sits at offset k with 2(μ+k) − (μ+k) ≡ 0 (mod C) → μ+k ≡ 0 (mod C). Resetting one pointer to head and advancing both by 1 collides exactly at the cycle entry.',
        },
      ],
      provenance: 'Registry record DS-LINKED-LIST-001 carries maturity and evidence tier; the Redis case is verified_implementation against quicklist.c.',
      frontier: 'Concurrency-safe list structures (lock-free Michael–Scott queue) live in the research frontier.',
    },
  },

  recursion: {
    slug: 'recursion',
    story: {
      storyId: 'STORY-HANOI-001',
      evidenceTier: 'classical_puzzle',
      title: 'The Tower of Hanoi & the Leap of Faith',
      hook: 'Move 64 disks without ever counting the 2⁶⁴ − 1 moves — how can you trust a process you cannot watch?',
      body:
        'Peg A holds n disks, smallest on top; move the tower to Peg C using Peg B, never stacking a larger disk on a smaller one. For n = 64 the optimal solution needs 2⁶⁴ − 1 moves — roughly 1.8×10¹⁹. Nobody enumerates that. You trust the recursive leap of faith: move the top n−1 disks aside (the recursive call returns correctly), move the largest disk once, move n−1 back on top.',
      gate: {
        question: 'For n = 64, how many moves does the optimal Tower of Hanoi solution need?',
        options: [
          { label: '64 moves — one per disk' },
          { label: '64 × 63 / 2 = 2,016 moves — every pair once' },
          { label: '2⁶⁴ − 1 ≈ 1.8×10¹⁹ moves — T(n) = 2T(n−1) + 1' },
        ],
        insight:
          'T(n) = 2T(n−1) + 1 with T(0) = 0 solves to 2ⁿ − 1. You never watch the moves: the base case halts the descent, the inductive hypothesis (the leap of faith) guarantees each recursive call returns the exact answer for strictly smaller inputs. What you actually pay for is stack depth — the HEIGHT of the call tree, not its node count.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'If I can’t count 10¹⁹ moves, how do I know the recursion is even right?',
      },
      {
        at: 'pitfall',
        name: 'Prof. Raman',
        symbol: 'Σ',
        role: 'Mathematician',
        line: 'Base case = induction’s base; the leap of faith = the inductive hypothesis. And remember: naive fib has O(φⁿ) tree nodes but only O(n) stack frames — depth is height, not size.',
      },
    ],
    analogy: {
      id: 'UNIT-NESTED-DOLLS',
      source: 'unit mechanics (RECURSION_COMPLETE_UNIT)',
      scenario: 'Nested Russian dolls',
      maps: [
        'Each doll contains exactly one smaller doll — one active call frame per level',
        'Opening the outermost doll = base case of the descent; closing it = returning a value',
      ],
      breaks:
        'Physical dolls never branch and never overflow: a recursion tree splits into many children per frame (naive fib spawns two), and every real frame costs stack bytes for parameters, locals and the return address — remove the base case and the hardware stack climbs until StackOverflowError.',
    },
    misconception: {
      id: 'M-09',
      claim: 'Recursion is always slower and uses more memory than iteration.',
      truth:
        'The exponential blowup of naive fibonacci comes from recomputing overlapping subproblems, not from recursion itself — memoized it is O(n). Tail calls compile to jumps under guaranteed TCO (Scheme, OCaml, Rust/C++ -O2), and balanced traversals use only O(log n) stack space — tiny next to heap allocation.',
    },
    bridge: {
      solved: 'Declaring the solution in terms of smaller instances — induction made executable.',
      assumption: 'Each subproblem is solved independently and never repeated.',
      constraint: 'Overlapping subproblems: the same small inputs are recomputed exponentially often.',
      relation: 'optimization',
      nextTitle: 'Dynamic Programming (Memoization, Tabulation & Optimization)',
      nextHref: '/topics/dynamic-programming',
      futureDoor: 'The lab’s naive-fib vs memoized-fib toggle highlights the redundant subtrees live.',
    },
    ref: {
      complexity: [
        { op: 'Stack depth (balanced recursion)', cost: 'O(log n) frames' },
        { op: 'Stack depth (linear recursion)', cost: 'O(n) frames' },
        { op: 'Naive fib(n) work', cost: 'Θ(φⁿ) nodes — O(n) depth' },
        { op: 'Tail-recursive loop (with TCO)', cost: 'O(1) space' },
      ],
      invariants: [
        'Well-founded ordering: every recursive call moves strictly smaller under the order',
        'Base case reachable from every input — otherwise StackOverflowError',
        'Maximum simultaneous depth = height of the recursion tree, not node count',
      ],
      definitions: [
        { term: 'Leap of faith', def: 'Assume the recursive call returns correctly for strictly smaller inputs (the inductive hypothesis).' },
        { term: 'Stack frame', def: 'Per-call record: parameters, locals, return address.' },
        { term: 'TCO', def: 'Compiler reuses the current frame when the call is the final operation.' },
      ],
    },
    eng: {
      hardware: [
        'Every active call pushes a frame (parameters, locals, return address) onto the hardware stack',
        'GCC -O2, Rust/LLVM and Scheme guarantee tail-call optimization; CPython deliberately does not (to keep full stack traces)',
        'Deep unbounded recursion converts directly into a native StackOverflowError / segmentation fault',
      ],
      failures: [
        'Missing or unreachable base case — the lab simulates the crash at depth 12',
        'Exponential naive fib: recomputation, not recursion, is the villain (M-09)',
        'Accidental O(n) depth where O(log n) was intended (unbalanced decomposition)',
      ],
      cases: [],
      tradeoffs: [
        { choice: 'Recursion (divide & conquer)', cost: 'Expressive clarity; pays frame push/pop per level' },
        { choice: 'Explicit stack iteration', cost: 'Manual frame management; sometimes faster in hot loops' },
        { choice: 'Tail recursion + TCO', cost: 'Same clarity, O(1) frames — where the language guarantees it' },
      ],
    },
    res: {
      proofs: [
        {
          title: 'Hanoi recurrence: T(n) = 2ⁿ − 1',
          body:
            'T(n) = 2T(n−1) + 1, T(0) = 0. Unrolling: T(n) = 1 + 2 + 4 + … + 2ⁿ⁻¹ + (2ⁿ − 1)/… = 2ⁿ − 1 — induction on n: assume T(k) = 2ᵏ − 1, then T(k+1) = 2(2ᵏ − 1) + 1 = 2ᵏ⁺¹ − 1.',
        },
        {
          title: 'Master theorem for T(n) = aT(n/b) + f(n)',
          body:
            'Compare f against n^{log_b a}: leaves dominate → Θ(n^{log_b a}); balanced → Θ(n^{log_b a} log^{k+1} n) when f = Θ(n^{log_b a} logᵏ n); root dominates under regularity → Θ(f(n)).',
        },
      ],
      provenance: 'Registry record PARADIGM-RECURSION-001; the Tower of Hanoi is a classical puzzle (evidence_tier: classical_puzzle), not a historical claim about any person.',
      frontier: 'Pairwise reduction and GPU work/span (AI-GPU-TREE-REDUCTION-001) carry recursion onto accelerators.',
    },
  },

  'dynamic-programming': {
    slug: 'dynamic-programming',
    story: {
      storyId: 'STORY-TOKEN-001',
      evidenceTier: 'educational_simplification',
      title: 'The Transit Token Machine Where Greedy Breaks',
      hook: 'Which coins does greedy pick for target 6 — and does it pay off?',
      body:
        'With everyday denominations [1, 2, 5, 10], making 6 rupees greedily picks 5 + 1 — two coins, optimal. Now a fictional transit token machine offers only [1, 3, 4] for target 6. Greedy grabs 4 first, then 1 + 1: three coins. The optimal answer, 3 + 3, needs two. When local choices cannot be trusted, explore systematically — without recomputing identical subproblems exponentially often.',
      gate: {
        question: 'Which coins does greedy pick for target 6 with denominations [1, 3, 4]?',
        options: [
          { label: '4 + 1 + 1 — three coins, always take the biggest fitting coin' },
          { label: '3 + 3 — two coins, the true optimum' },
          { label: '1 + 1 + 1 + 1 + 1 + 1 — six coins, the safest fallback' },
        ],
        insight:
          'Greedy commits to 4 and pays 3 coins; the optimum 3 + 3 needs 2. Neither guessing nor brute force scales — DP writes each subproblem answer once: dp[0] = 0, dp[x] = 1 + min over c ≤ x of dp[x−c], on a DAG of strictly smaller states. That is the four-step framework: state in English → recurrence → DAG check → execution/space choice.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'Greedy worked for [1, 2, 5] — why does one different coin set break it?',
      },
      {
        at: 'pitfall',
        name: 'Dev',
        symbol: '!',
        role: 'Skeptic',
        line: 'Show the counterexample first: your greedy picked 4+1+1, my DP picked 3+3. Greedy only speaks for “optimal” until a single instance votes no.',
      },
    ],
    analogy: {
      id: 'UNIT-ANSWER-BOOK',
      source: 'unit mechanics (DYNAMIC_PROGRAMMING_COMPLETE_UNIT)',
      scenario: 'A clerk with a write-once answer book',
      maps: [
        'Every question answered gets logged: dp[x] is the book’s entry for subproblem x',
        'The same question asked again is read from the book — memoization, never re-derived',
        'Bottom-up tabulation = filling the book page by page in dependency order',
      ],
      breaks:
        'The book only helps when questions decompose into an acyclic chain of smaller questions — cyclic or ill-defined recurrences corrupt every later entry — and a wrong recurrence writes wrong answers confidently, at scale.',
    },
    misconception: {
      id: 'M-10',
      claim: 'Dynamic programming means filling a 2D table.',
      truth:
        'DP is defined by state space + a recurrence over a DAG of subproblems, not by a grid. States can be bitmasks (Held-Karp O(n·2ⁿ)), tree subtrees, intervals or digit prefixes — and tables compress (0/1 knapsack O(nW) → O(W) with a rolling row, iterated right-to-left).',
    },
    bridge: {
      solved: 'Optimal answers by reusing every subproblem exactly once — greedy’s blind spot eliminated.',
      assumption: 'All queries arrive offline — the table is built once, then read.',
      constraint: 'A live feed interleaves point updates with range queries; rebuilding the table each time is O(n).',
      relation: 'alternative_approach',
      nextTitle: 'Segment Trees & Lazy Propagation',
      nextHref: '/topics/segment-trees',
      futureDoor: 'Prefix sums are the static special case the segment tree outgrows.',
    },
    ref: {
      complexity: [
        { op: 'Edit distance (table)', cost: 'O(nm) time, O(min(n,m)) rolling space' },
        { op: '0/1 knapsack', cost: 'O(nW) → O(W) with rolling row' },
        { op: 'Held-Karp TSP', cost: 'O(n² · 2ⁿ) time' },
        { op: 'Git Myers diff', cost: 'O((N+M)D) — D = actual edit distance' },
      ],
      invariants: [
        'Every transition points to a strictly smaller subproblem — the dependency graph is a DAG',
        'dp[x] has one precise English meaning, fixed before any code',
        '0/1 knapsack rolls right-to-left so an item is taken at most once (left-to-right = unbounded)',
      ],
      definitions: [
        { term: 'State', def: 'The smallest set of facts an answer depends on (dp[x] means …).' },
        { term: 'Memoization', def: 'Top-down: recurse, cache answers on first computation.' },
        { term: 'Tabulation', def: 'Bottom-up: iterate states in topological order, no recursion.' },
      ],
      code: [
        { lang: 'TypeScript', status: 'Verified Code', statusKey: 'verified_executed', note: 'Lab engine — vitest DPTableEngine suite', code: TS_DP_EXCERPT },
        { lang: 'Go', status: 'Verified Code', statusKey: 'verified_executed', note: 'GO-CSES-EDIT-001 — executed by test_v6_continuation (CI fixtures)', code: goEditSnippet() },
        { lang: 'Rust', status: 'Verified Code', statusKey: 'verified_executed', note: 'edit_distance.rs — compiled + fixtures in CI (multi-language runner)', code: rustEditSnippet() },
      ],
    },
    eng: {
      hardware: [
        'Rolling rows shrink the working set to O(min(n,m)) — fits cache instead of streaming a full n×m matrix',
        'Table traversal order (row-major, right-to-left for 0/1) decides whether access is cache-friendly',
        'Myers diff exploits sparsity: real commits change a tiny fraction of a file, so D ≪ N+M',
      ],
      failures: [
        'Left-to-right rolling 0/1 knapsack silently becomes unbounded knapsack (item reused)',
        'Cyclic transitions (typo in recurrence) → wrong answers or non-termination',
        'Greedy-on-[1,3,4]: local optimum misses the global 3 + 3',
      ],
      cases: [
        { id: 'CASE-GIT-MYERS-001', title: 'Git Diff ( xdiff/xdiff.c )', tier: 'verified_implementation', note: 'Myers O((N+M)D) edit-graph algorithm plus Histogram Diff — classical LCS DP is O(NM), far too slow for 50,000-line files.' },
      ],
      tradeoffs: [
        { choice: 'Top-down memoization', cost: 'Natural recursion, computes only reachable states' },
        { choice: 'Bottom-up tabulation', cost: 'No recursion overhead, enables rolling arrays' },
        { choice: 'Greedy', cost: 'O(1)-ish per step — correct only where the exchange argument holds' },
      ],
    },
    res: {
      proofs: [
        {
          title: 'Coin-change optimality on a DAG',
          body:
            'dp[x] = 1 + min_{c≤x} dp[x−c] with dp[0] = 0 references only strictly smaller amounts, so induction on x proves dp[x] equals the true minimum: every candidate last coin c reduces to a solved, optimal sub-answer.',
        },
      ],
      provenance: 'Registry record PARADIGM-DP-001; Git Diff case is verified_implementation against xdiffi.c; coin story is evidence_tier educational_simplification.',
      frontier: 'Bellman value operators and contraction (AI-BELLMAN-OPERATOR-001) push recurrences into learning theory.',
    },
  },

  'segment-trees': {
    slug: 'segment-trees',
    story: {
      storyId: 'STORY-TICKER-001',
      evidenceTier: 'hypothetical',
      title: 'The Live Ticker That Never Stops Moving',
      hook: '100,000 updates and range queries per second — which structure keeps both O(log n)?',
      body:
        'Prefix sums answer sum(L, R) in O(1) — but one point update forces an O(n) rebuild. A raw array updates in O(1) — but every range query scans O(n). An analytics dashboard feeds you 100,000 interleaved updates and range-min/sum queries per second. Static answers die on writes; live answers die on scans.',
      gate: {
        question: 'The feed interleaves 100K updates and range queries per second — what do you do?',
        options: [
          { label: 'Rebuild prefix sums after every update — O(n) per write' },
          { label: 'Scan the raw array for every query — O(n) per read' },
          { label: 'Store partial aggregates in a hierarchy so both touch O(log n)' },
        ],
        insight:
          'Split [0, n−1] recursively until each leaf is one element; each internal node stores the associative aggregate of its range. A point update repaints one leaf’s ancestor path (O(log n)); a range query visits at most 4 nodes per level (≤ 4·log₂ n total). Lazy tags keep range updates at O(log n) too — deferred work pushed down only when a descendant asks.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'Static dashboard answers instantly — but the feed never stops. Now what?',
      },
      {
        at: 'pitfall',
        name: 'Priya',
        symbol: '⌕',
        role: 'Debugger',
        line: 'Range boundaries are where these trees bleed: one off-by-one in [ql, qr] overlap logic — or a forgotten lazy push on the way down — and you aggregate a node outside the range.',
      },
    ],
    analogy: {
      id: 'UNIT-ORG-CHART',
      source: 'unit mechanics (SEGMENT_TREE_COMPLETE_UNIT)',
      scenario: 'A company org chart of aggregates',
      maps: [
        'Each manager stores the aggregate (headcount, budget) of their whole subtree — a node’s [l..r] value',
        'A point change updates one leaf and walks the reporting line up: O(log n) managers',
        'A range query asks a set of managers whose regions tile the range exactly — no double counting',
      ],
      breaks:
        'A manager’s number is only correct if every report below is current — real org charts lag (that is exactly why lazy tags exist: deferred updates pushed down only when someone asks), and the analogy dies entirely for non-associative operations: reordering who reports to whom must not change the total.',
    },
    misconception: {
      id: 'M-02',
      claim: 'Big-O describes exact runtime — so the asymptotically-best structure always wins.',
      truth:
        'Constants and workload decide real winners: for static immutable RMQ a Sparse Table gives O(1) queries; for sum/XOR with point updates a Fenwick tree is smaller with better constants (i & -i); the segment tree earns its place on general monoids and lazy range updates — the comparison in this unit is a constant-factor decision, not an asymptotic one.',
    },
    bridge: {
      solved: 'Both point updates and range queries at O(log n) over any associative monoid.',
      assumption: 'The operation is associative with an identity — re-grouping never changes the answer.',
      constraint: 'When the operation has an inverse (sum, XOR), a lighter structure suffices — do you need the generality?',
      relation: 'specialization',
      nextTitle: 'Fenwick Trees (Binary Indexed Trees)',
      nextHref: '/topics/fenwick-trees',
      futureDoor: 'Fenwick trades generality for smaller constants — the classic “when prior approach wins” door.',
    },
    ref: {
      complexity: [
        { op: 'Build', cost: 'O(n) — 4n (recursive) or 2n (iterative) storage' },
        { op: 'Point update', cost: 'O(log n) up the ancestor path' },
        { op: 'Range query [ql, qr]', cost: 'O(log n) — ≤ 4 nodes per level' },
        { op: 'Range update with lazy tag', cost: 'O(log n) both ways' },
      ],
      invariants: [
        'Node [l..r] stores the exact aggregate of A[l..r] once all pending lazy tags above it are pushed',
        'Operation ⊕ is associative with identity e (no inverse required — RMQ works)',
        'Query decomposition tiles the range exactly: disjoint nodes skipped, partial nodes recursed',
      ],
      definitions: [
        { term: 'Lazy tag', def: 'Deferred range update parked on a fully covered node, pushed down on demand.' },
        { term: 'Monoid', def: 'Associative operation + identity element — the admission ticket.' },
        { term: 'Boundary nodes', def: 'At most two per level split further — the 4-per-level bound.' },
      ],
      code: [unitPython(UNIT_PYTHON['segment-trees']!)],
    },
    eng: {
      hardware: [
        'Iterative 2n layout is a flat array — pointer-free, prefetch-friendly traversal',
        'Lazy tags turn O(n) range writes into O(log n) memory touches (critical at 100K ops/sec)',
        'Depth-first query descent has predictable access patterns vs. hash-map scatter',
      ],
      failures: [
        'Off-by-one inclusive/exclusive bounds (l, r = left+n, right+n+1 half-open dance)',
        'Forgotten push_down before reading a tagged node → stale aggregates',
        'Assuming an inverse exists — RMQ (min) has none; Fenwick would silently fail',
      ],
      cases: [],
      tradeoffs: [
        { choice: 'Segment tree (general monoid + lazy)', cost: '4n space, constant factors ~2× Fenwick' },
        { choice: 'Fenwick tree (invertible ops)', cost: 'n space, tiny constants, no RMQ' },
        { choice: 'Sparse table (static RMQ)', cost: 'O(n log n) build, O(1) query, no updates' },
      ],
    },
    res: {
      proofs: [
        {
          title: '≤ 4 nodes visited per level',
          body:
            'At each depth the query interval [ql, qr] intersects at most two nodes partially (they split further) while fully covered interior nodes are returned immediately — so total work is ≤ 4·log₂ n.',
        },
      ],
      provenance: 'Registry record DS-TREE-SEGMENT-001; the100K ops/sec ticker is evidence_tier hypothetical (a workload shape, not a benchmark claim).',
      frontier: 'Sparse tables, persistent segment trees and wavelet trees (DS-SPARSE-PERSIST-WAVELET-001) extend the hierarchy.',
    },
  },

  'paged-attention': {
    slug: 'paged-attention',
    story: {
      storyId: 'STORY-VRAM-001',
      evidenceTier: 'documented_decision',
      title: 'The GPU That Ran Out of Memory With Weights to Spare',
      hook: 'The weights fit easily. So why did your GPU run out of memory?',
      body:
        'Serving concurrent LLM prompts means every sequence needs its growing key/value history — the KV cache — resident for decode. Naive serving pre-allocates one contiguous KV block per sequence at max length; sequences finish at different times and fragment the reservation. Weights fit comfortably, yet 64K-token prompts OOM the accelerator: the dominant state was never the parameters, it was the fragmented KV cache.',
      gate: {
        question: 'The model weights fit easily — so what actually exhausted the GPU’s VRAM?',
        options: [
          { label: 'Attention math must keep the full N×N score matrix resident' },
          { label: 'Contiguous KV pre-allocation + fragmentation wastes most reserved VRAM' },
          { label: 'The weights silently grow during inference' },
        ],
        insight:
          'The KV cache is the dominant state of autoregressive inference: decode step t+1 reads keys/values of all previous tokens, so bytes — not FLOPs — decide capacity. Contiguous per-sequence pre-allocation strands memory when live sequences vary in length. PagedAttention applies OS virtual-memory paging (this topic’s prerequisite) to KV: fixed-size blocks allocated on demand, a block table translating virtual to physical, near-zero fragmentation.',
      },
    },
    characters: [
      {
        at: 'mystery',
        name: 'Aarav',
        symbol: '?',
        role: 'Curious learner',
        line: 'Weights fit — the datasheet said so. What ate the VRAM?',
      },
      {
        at: 'pitfall',
        name: 'Kabir',
        symbol: '0x',
        role: 'Systems engineer',
        line: 'Decode is memory-bandwidth-bound, and tensor-parallel ranks each replicate the full KV cache. The bytes per rank are what OOM you — not the parameter count on the box.',
      },
    ],
    analogy: {
      id: 'UNIT-PARKING-GARAGE',
      source: 'unit mechanics (LLM algorithms unit + OS-paging prerequisite)',
      scenario: 'A shared parking garage with painted slots',
      maps: [
        'Cars (KV blocks) park in any free painted slot — no need for one contiguous VIP lane per car',
        'A ticket maps reserved spot → actual slot — the block table’s virtual-to-physical translation',
        'Leaving cars (finished sequences) frees exactly their slots for the next arrival',
      ],
      breaks:
        'A real GPU never pages to disk: a missing KV block means stalling the kernel or swapping inside HBM, and every attention fetch must translate through the block table — metadata overhead the paper-careful garage ignores. Fragmentation is tamed, not free.',
    },
    misconception: {
      id: 'M-13',
      claim: 'FlashAttention is an approximate attention algorithm.',
      truth:
        'FlashAttention (Dao et al., 2022) computes mathematically exact scaled dot-product attention — verified to 1e-10 in the V2 harness. Its speedup and O(N) memory come from IO-aware tiling in SRAM plus online softmax rescaling, never from dropping terms. PagedAttention likewise changes KV layout, not the math.',
    },
    bridge: {
      solved: 'Near-zero KV fragmentation by allocating attention history in fixed blocks on demand.',
      assumption: 'A sequence’s KV history needs one contiguous region for kernels to read it.',
      constraint: 'Kernels still stream keys/values token by token — layout must stay IO-optimal while blocks scatter.',
      relation: 'combination',
      nextTitle: 'FlashAttention: IO-Aware Exact Attention',
      nextHref: '/topics/flash-attention',
      futureDoor: 'vLLM (CASE-VLLM-PAGEDATTN-001) pairs paged KV with exact kernels — both halves of the serving stack.',
    },
    ref: {
      complexity: [
        { op: 'Prefill', cost: 'Compute-bound; O(N²d) attention work' },
        { op: 'Decode step', cost: 'Memory-bandwidth-bound; O(1) per new token with KV cache' },
        { op: 'Aggregate attention', cost: 'O(N²) work over an N-token completion' },
        { op: 'KV allocation (paged)', cost: 'Block-granular — near-zero external fragmentation' },
      ],
      invariants: [
        'Generation step t+1 needs only the new query plus cached keys/values of tokens < t',
        'Every virtual KV block maps to exactly one physical block via the block table',
        'TP ranks each hold a full replica of the sequence’s KV cache',
      ],
      definitions: [
        { term: 'KV cache', def: 'Cached keys and values of previous tokens — the dominant inference state.' },
        { term: 'Block table', def: 'Per-sequence virtual→physical block map (the paging translation).' },
        { term: 'Prefill vs decode', def: 'One parallel forward over the prompt vs. one token per step afterwards.' },
      ],
    },
    eng: {
      hardware: [
        'Decode is bandwidth-bound: batching raises arithmetic intensity but never reduces bytes read',
        'Contiguous max-length pre-allocation strands VRAM when sequences end early — fragmentation',
        'Tensor-parallel layouts replicate KV across ranks; per-rank bytes decide OOM',
      ],
      failures: [
        'Contiguous pre-allocation + variable live lengths → reserved-but-unused VRAM → OOM with weights “fitting easily”',
        'A missing block mid-decode stalls or swaps inside HBM — paging without a disk to hide behind',
        'Per-fetch block-table translation adds metadata overhead the naive layout never paid',
      ],
      cases: [
        { id: 'CASE-VLLM-PAGEDATTN-001', title: 'vLLM PagedAttention ( Kwon et al., 2023 )', tier: 'verified_implementation', note: 'KV cache partitioned into fixed-size blocks with a block table — the documented decision behind near-zero fragmentation.' },
        { id: 'CASE-FLASHATTN-001', title: 'FlashAttention ( Dao et al., 2022 )', tier: 'verified_implementation', note: 'IO-aware exact attention: SRAM tiling + online softmax, no N×N matrix in HBM.' },
      ],
      tradeoffs: [
        { choice: 'Contiguous KV per sequence', cost: 'Simple kernels, catastrophic fragmentation' },
        { choice: 'Paged KV blocks', cost: 'Near-zero waste, per-fetch translation overhead' },
        { choice: 'Sliding-window / truncated KV', cost: 'Bounded memory, drops distant context (approximation — unlike the two above)' },
      ],
    },
    res: {
      proofs: [
        {
          title: 'Why KV, not weights, dominates serving memory',
          body:
            'Per token, decode must read every cached key and value vector once: cache bytes grow linearly with sequence length × batch, while weights are fixed. Beyond a few thousand tokens of batch context, KV state overtakes parameters — the documented motivation for the paged-KV decision (evidence_tier: documented_decision).',
        },
      ],
      provenance: 'Registry record AI-LLM-PAGEDATTN-001 (code status verification_pending — labs and citations are honest about what is and is not executed).',
      frontier: 'Grouped attention and shared KV (AI-ATTN-GROUPS-001) and multi-query layouts cut the same bytes further.',
    },
  },
};

export const FLAGSHIP_SLUGS = Object.keys(FLAGSHIPS);

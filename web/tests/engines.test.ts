import { describe, expect, it } from 'vitest';
import { appendTrace, insertOverwriteFailureTrace, addrOf, ADDR_BASE, ADDR_STRIDE } from '../src/engines/linearMemory';
import { binarySearchTrace, buggyBinarySearchTrace, optimalComparisons } from '../src/engines/binarySearch';
import { bfsTrace, dfsTrace, dijkstraTrace, referenceDistances, type GraphDef } from '../src/engines/graphTraversal';
import { editDistanceTrace } from '../src/engines/dpTable';

describe('LinearMemoryEngine', () => {
  it('doubling growth copies exactly n - (last capacity before growth) elements', () => {
    // capacities: 0→4 (0 copies), 4→8 (4 copies), 8→12? no: doubling 8→16 at 9th append...
    const steps = appendTrace([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const final = steps[steps.length - 1]!;
    expect(final.size).toBe(9);
    expect(final.capacity).toBe(16);
    // copies: 4 (at 5th append) + 8 (at 9th append) = 12
    expect(final.copies).toBe(12);
  });

  it('never copies when capacity suffices', () => {
    const steps = appendTrace([1, 2, 3]);
    expect(steps[steps.length - 1]!.copies).toBe(0);
    expect(steps[steps.length - 1]!.capacity).toBe(4);
  });

  it('address formula matches base + i * stride', () => {
    expect(addrOf(0)).toBe(ADDR_BASE);
    expect(addrOf(5)).toBe(ADDR_BASE + 5 * ADDR_STRIDE);
    const steps = appendTrace([7, 8]);
    const write = steps.find((s) => s.kind === 'append' && s.addrOf)!.addrOf!;
    expect(write.addr).toBe(ADDR_BASE + write.index * ADDR_STRIDE);
  });

  it('insert failure mode demonstrates left-to-right overwrite (ARRAY_MEMORY_LAB spec)', () => {
    // Insert 9 at index 1 of [4, 8, 15, 16]: the buggy ascending shift
    // duplicates 8 across the tail (incl. the reserved slot) and destroys 15 and 16.
    const steps = insertOverwriteFailureTrace([4, 8, 15, 16], 1, 9);
    expect(steps.some((s) => s.kind === 'overwrite-bug')).toBe(true);
    expect(steps[steps.length - 1]!.narration).toContain('right-to-left');
    expect(steps[steps.length - 1]!.cells).toEqual([4, 9, 8, 8, 8]);
  });
});

describe('binary search traces', () => {
  const sorted = [4, 12, 19, 25, 36, 48, 59, 72, 84, 96];

  it('finds present elements and rejects absent ones', () => {
    for (const target of [...sorted, 1, 100, 73]) {
      const steps = binarySearchTrace(sorted, target);
      const last = steps[steps.length - 1]!;
      const expected = sorted.indexOf(target);
      if (expected >= 0) {
        expect(last.found).toBe(true);
        expect(steps.find((s) => s.found)!.mid).toBe(expected);
      } else {
        expect(last.found).toBe(false);
        expect(last.remaining).toBe(0);
      }
    }
  });

  it('never exceeds ceil(log2(n+1)) comparisons', () => {
    for (const target of sorted) {
      const comps = binarySearchTrace(sorted, target).filter((s) => s.cmp !== null).length;
      expect(comps).toBeLessThanOrEqual(optimalComparisons(sorted.length));
    }
  });

  it('buggy variant enters the infinite loop on a 2-slot interval (cycle detected)', () => {
    // arr where target forces repeated hi = mid stalls
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    const steps = buggyBinarySearchTrace(arr, 100);
    const last = steps[steps.length - 1]!;
    expect(last.loopDetected === true || last.found === false).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(51);
    expect(steps.some((s) => s.loopDetected)).toBe(true);
  });

  it('optimal comparison bound matches closed form', () => {
    expect(optimalComparisons(10)).toBe(4); // ceil(log2 11) = 4
    expect(optimalComparisons(1)).toBe(1);
  });
});

const G: GraphDef = {
  n: 6,
  labels: ['A', 'B', 'C', 'D', 'E', 'F'],
  edges: [
    { u: 0, v: 1, w: 7 },
    { u: 0, v: 2, w: 9 },
    { u: 1, v: 2, w: 10 },
    { u: 1, v: 3, w: 15 },
    { u: 2, v: 3, w: 11 },
    { u: 2, v: 4, w: 6 },
    { u: 3, v: 4, w: 3 },
    { u: 3, v: 5, w: 5 },
    { u: 4, v: 5, w: 8 },
  ],
};

describe('GraphTraversalEngine', () => {
  it('BFS visits every reachable node exactly once', () => {
    const steps = bfsTrace(G, 0);
    const done = steps[steps.length - 1]!;
    expect(new Set(done.visited).size).toBe(6);
    expect(done.visited[0]).toBe(0);
  });

  it('DFS covers all nodes with tree/back-edge narration', () => {
    const steps = dfsTrace(G, 0);
    expect(new Set(steps[steps.length - 1]!.visited).size).toBe(6);
    expect(steps.some((s) => s.edgeAccepted === false)).toBe(true); // back/cross edge seen
  });

  it('Dijkstra distances match the Bellman-Ford reference', () => {
    const steps = dijkstraTrace(G, 0);
    const final = steps[steps.length - 1]!;
    const ref = referenceDistances(G, 0);
    expect(final.dist).toEqual(ref);
    expect(ref).toEqual([0, 7, 9, 18, 15, 23]);
  });

  it('Dijkstra never settles a node with a later-improved distance', () => {
    const steps = dijkstraTrace(G, 0);
    const settleIdx = new Map<number, number>();
    steps.forEach((s, i) => {
      if (s.phase === 'settle' && s.current !== null && !settleIdx.has(s.current)) settleIdx.set(s.current, i);
    });
    // final distances are monotone across settles
    let prevBest = -1;
    for (const [, idx] of [...settleIdx.entries()].sort((a, b) => a[1] - b[1])) {
      const d = steps[idx]!.dist[steps[idx]!.current!]!;
      expect(d).toBeGreaterThanOrEqual(prevBest);
      prevBest = d;
    }
  });

  it('referenceDisticients handles unreachable vertices', () => {
    const g: GraphDef = { n: 3, labels: ['X', 'Y', 'Z'], edges: [{ u: 0, v: 1, w: 1 }], undirected: false };
    expect(referenceDistances(g, 0)).toEqual([0, 1, null]);
    const steps = dijkstraTrace(g, 0);
    expect(steps[steps.length - 1]!.dist).toEqual([0, 1, null]);
  });
});

describe('DPTableEngine (edit distance)', () => {
  it('matches known Levenshtein values', () => {
    const cases: Array<[string, string, number]> = [
      ['kitten', 'sitting', 3],
      ['flaw', 'lawn', 2],
      ['', 'abc', 3],
      ['same', 'same', 0],
      ['intention', 'execution', 5],
    ];
    for (const [a, b, want] of cases) {
      const steps = editDistanceTrace(a, b);
      expect(steps[steps.length - 1]!.value).toBe(want);
    }
  });

  it('table is fully filled (no nulls) at the end', () => {
    const steps = editDistanceTrace('abc', 'acb');
    const table = steps[steps.length - 1]!.table;
    for (const row of table) for (const cell of row) expect(cell).not.toBeNull();
  });

  it('base row/column equals index (deletion/insertion costs)', () => {
    const steps = editDistanceTrace('xy', 'z');
    const table = steps[steps.length - 1]!.table;
    expect(table[0]).toEqual([0, 1]);
    expect(table.map((r) => r[0])).toEqual([0, 1, 2]);
  });
});

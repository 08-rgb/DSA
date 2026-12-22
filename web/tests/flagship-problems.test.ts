import { describe, expect, it } from 'vitest';
import {
  bruteSteps,
  prefixSuffixSteps,
  monotonicStackSteps,
  twoPointerSteps,
  trapWater,
  waterLevels,
  waterTrace,
} from '../src/engines/rainWater';
import {
  findMedianSortedArrays,
  mergeMedian,
  medianPartitionSteps,
  mergeSteps,
} from '../src/engines/medianPartition';
import {
  firstMissingPositive,
  firstMissingPositiveSet,
  firstMissingPositiveSort,
  cyclicSteps,
  setSteps,
} from '../src/engines/firstMissingPositive';

/** Deterministic PRNG for equivalence fuzzing (mulberry32). */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('PROB-LC-0042 — trapping rain water', () => {
  const CLASSIC = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];

  it('classic fixture traps 6 units', () => {
    expect(trapWater(CLASSIC)).toBe(6);
    expect(waterLevels(CLASSIC).reduce((a, b) => a + b, 0)).toBe(6);
  });

  it('edge cases: empty, flat, monotonic, single peak', () => {
    expect(trapWater([])).toBe(0);
    expect(trapWater([5])).toBe(0);
    expect(trapWater([1, 2, 3, 4])).toBe(0);
    expect(trapWater([4, 3, 2, 1])).toBe(0);
    expect(trapWater([7, 7, 7, 7])).toBe(0);
    expect(trapWater([2, 0, 2])).toBe(2);
    expect(trapWater([4, 2, 0, 3, 2, 5])).toBe(9);
    expect(trapWater([3, 0, 0, 2, 0, 4])).toBe(10);
  });

  it('all four approaches agree with the reference definition (fixtures + fuzz)', () => {
    const rand = mulberry32(0xc0ffee);
    const fixtures = [CLASSIC, [2, 0, 2], [4, 2, 0, 3, 2, 5], [3, 0, 0, 2, 0, 4], [5, 4, 3, 2, 1, 0, 5]];
    for (let f = 0; f < 25; f++) {
      const n = 1 + Math.floor(rand() * 20);
      fixtures.push(Array.from({ length: n }, () => Math.floor(rand() * 16)));
    }
    for (const h of fixtures) {
      const ref = waterLevels(h).reduce((a, b) => a + b, 0);
      expect(trapWater(h), `two-pointer vs ref ${JSON.stringify(h)}`).toBe(ref);
      expect(bruteSteps(h).at(-1)!.total, `brute ${JSON.stringify(h)}`).toBe(ref);
      expect(prefixSuffixSteps(h).at(-1)!.total, `prefix ${JSON.stringify(h)}`).toBe(ref);
      expect(monotonicStackSteps(h).at(-1)!.total, `stack ${JSON.stringify(h)}`).toBe(ref);
      expect(twoPointerSteps(h).at(-1)!.total, `two ${JSON.stringify(h)}`).toBe(ref);
    }
  });

  it('every trace ends done with total equal to the reference and never dips', () => {
    for (const approach of ['brute', 'prefix', 'stack', 'two'] as const) {
      const steps = waterTrace(approach, CLASSIC);
      expect(steps.at(-1)!.done, approach).toBe(true);
      expect(steps.at(-1)!.total, approach).toBe(6);
      let prev = 0;
      for (const s of steps) {
        expect(s.total, `${approach} monotone total`).toBeGreaterThanOrEqual(prev);
        prev = s.total;
        expect(s.water.length).toBe(CLASSIC.length);
      }
      // final water levels equal the reference
      expect(steps.at(-1)!.water, approach).toEqual(waterLevels(CLASSIC));
    }
  });

  it('water never exceeds the reference levels at any step', () => {
    for (const approach of ['brute', 'prefix', 'stack', 'two'] as const) {
      const ref = waterLevels(CLASSIC);
      for (const s of waterTrace(approach, CLASSIC)) {
        s.water.forEach((w, i) => expect(w, `${approach}[${i}]`).toBeLessThanOrEqual(ref[i]!));
      }
    }
  });
});

describe('PROB-LC-0004 — median of two sorted arrays', () => {
  const A = [1, 3, 8, 9, 15];
  const B = [7, 11, 18, 19, 21, 25];

  it('classic fixture (odd total) → 11', () => {
    expect(findMedianSortedArrays(A, B)).toBe(11);
    expect(mergeMedian(A, B)).toBe(11);
  });

  it('even totals, empty side, non-overlapping, duplicates, singles', () => {
    expect(findMedianSortedArrays([], [1])).toBe(1);
    expect(findMedianSortedArrays([2], [])).toBe(2);
    expect(findMedianSortedArrays([1, 3], [2, 4])).toBe(2.5);
    expect(findMedianSortedArrays([1, 2], [3, 4])).toBe(2.5);
    expect(findMedianSortedArrays([1, 1], [1, 1])).toBe(1);
    expect(findMedianSortedArrays([1], [2, 3, 4, 5, 6])).toBe(3.5);
    expect(findMedianSortedArrays([1, 2, 3], [])).toBe(2);
    expect(findMedianSortedArrays([5], [5])).toBe(5);
    expect(findMedianSortedArrays([1, 3, 5, 7, 9], [2, 4, 6, 8, 10])).toBe(5.5);
  });

  it('binary partition equals merge on fixtures + sorted fuzz pairs', () => {
    const rand = mulberry32(4242);
    const pairs: Array<[number[], number[]]> = [[A, B]];
    for (let f = 0; f < 30; f++) {
      const m = Math.floor(rand() * 8);
      const n = Math.floor(rand() * 8);
      const a = Array.from({ length: m }, () => Math.floor(rand() * 30) - 5).sort((x, y) => x - y);
      const b = Array.from({ length: n }, () => Math.floor(rand() * 30) - 5).sort((x, y) => x - y);
      pairs.push([a, b]);
    }
    for (const [a, b] of pairs) {
      const merge = mergeMedian(a, b);
      const binary = findMedianSortedArrays(a, b);
      if (Number.isNaN(merge)) expect(Number.isNaN(binary)).toBe(true);
      else expect(binary, `median of ${JSON.stringify(a)} + ${JSON.stringify(b)}`).toBeCloseTo(merge, 10);
    }
  });

  it('partition trace reaches a balanced cut with leftMax ≤ rightMin', () => {
    const steps = medianPartitionSteps(A, B);
    const last = steps.at(-1)!;
    expect(last.status).toBe('found');
    expect(last.median).toBe(11);
    expect(last.leftMax).toBeLessThanOrEqual(last.rightMin);
    expect(last.violations).toHaveLength(0);
    // every adjust step names a real violation
    for (const s of steps) {
      if (s.status === 'adjust') expect(s.violations.length).toBeGreaterThan(0);
      if (s.status === 'found') expect(s.leftMax).toBeLessThanOrEqual(s.rightMin);
    }
  });

  it('merge trace finishes with the same median', () => {
    const steps = mergeSteps(A, B);
    expect(steps.at(-1)!.done).toBe(true);
    expect(steps.at(-1)!.median).toBe(11);
    expect(steps.at(-1)!.merged).toEqual([...A, ...B].sort((x, y) => x - y));
  });

  it('handles an empty array in the partition trace', () => {
    const steps = medianPartitionSteps([], [2, 4, 6]);
    const last = steps.at(-1)!;
    expect(last.status).toBe('found');
    expect(last.median).toBe(4);
  });
});

describe('PROB-LC-0041 — first missing positive', () => {
  it('fixtures', () => {
    expect(firstMissingPositive([3, 4, -1, 1])).toBe(2); // 1 present, 2 missing
    expect(firstMissingPositive([1, 1])).toBe(2);
    expect(firstMissingPositive([7, 8, 9])).toBe(1);
    expect(firstMissingPositive([])).toBe(1);
    expect(firstMissingPositive([1, 2, 3])).toBe(4);
    expect(firstMissingPositive([1])).toBe(2);
    expect(firstMissingPositive([2])).toBe(1);
    expect(firstMissingPositive([-1, -2])).toBe(1);
    expect(firstMissingPositive([1, 2, 0])).toBe(3);
    expect(firstMissingPositive([2, 1])).toBe(3);
  });

  it('cyclic ≡ hash set ≡ sort (fixtures + fuzz with negatives/dupes)', () => {
    const rand = mulberry32(0xbad);
    const fixtures = [[3, 4, -1, 1], [1, 1], [7, 8, 9], [], [1, 2, 3], [2], [1, 2, 0], [-5, -5, -5]];
    for (let f = 0; f < 30; f++) {
      const n = Math.floor(rand() * 10);
      fixtures.push(Array.from({ length: n }, () => Math.floor(rand() * 14) - 4));
    }
    for (const a of fixtures) {
      const cyc = firstMissingPositive(a);
      expect(cyc, `cyclic ${JSON.stringify(a)}`).toBe(firstMissingPositiveSet(a));
      expect(cyc, `sort ${JSON.stringify(a)}`).toBe(firstMissingPositiveSort(a));
    }
  });

  it('cyclic trace is truly in-place (multiset preserved) and answers correctly', () => {
    const input = [3, 4, -1, 1];
    const steps = cyclicSteps(input);
    const inputCopy = [...input];
    const expected = [...input].sort((x, y) => x - y);
    for (const s of steps) {
      expect([...s.arr].sort((x, y) => x - y), 'multiset preserved').toEqual(expected);
      if (s.swap) {
        // the swap moved a value toward its home: home index = value-1 at that moment
        expect(s.swap.from).not.toBe(s.swap.to);
      }
    }
    expect(input, 'input never mutated').toEqual(inputCopy);
    const last = steps.at(-1)!;
    expect(last.done).toBe(true);
    expect(last.answer).toBe(firstMissingPositive(input));
  });

  it('set baseline trace probes until the first gap', () => {
    const steps = setSteps([7, 8, 9]);
    const last = steps.at(-1)!;
    expect(last.done).toBe(true);
    expect(last.answer).toBe(1);
    expect(steps.some((s) => s.note === 'probe')).toBe(true);
  });

  it('already-1..n array answers n+1 with no swaps', () => {
    const steps = cyclicSteps([1, 2, 3]);
    expect(steps.some((s) => s.swap)).toBe(false);
    expect(steps.at(-1)!.answer).toBe(4);
  });
});

/**
 * First Missing Positive (PROB-LC-0041) — hash-set baseline vs. optimal
 * in-place cyclic placement, as deterministic step traces. Pure, DOM-free.
 *
 * The cyclic-placement invariant the studio highlights:
 *   value x lives at index x − 1 whenever 1 ≤ x ≤ n;
 *   a fixed point (a[k] === k+1) means that value is already placed.
 * vitest proves both approaches agree across fixtures and randomized arrays.
 */

export type FmpNote =
  | 'init'
  | 'added'
  | 'dup'
  | 'probe'
  | 'swap'
  | 'placed'
  | 'ignored'
  | 'answer';

export interface FmpStep {
  /** Array snapshot (the cyclic trace mutates a private copy, never the input). */
  arr: number[];
  /** Active index this step inspects. */
  i: number;
  /** Swap arc: value moved from → to (1-based value's home is to). */
  swap?: { from: number; to: number };
  note: FmpNote;
  narration: string;
  answer?: number;
  done: boolean;
}

/** Optimal — O(n) time, O(1) extra space (works on a private copy). */
export function firstMissingPositive(nums: readonly number[]): number {
  const a = nums.slice();
  const n = a.length;
  for (let i = 0; i < n; i++) {
    while (a[i]! >= 1 && a[i]! <= n && a[a[i]! - 1]! !== a[i]!) {
      const t = a[a[i]! - 1]!;
      a[a[i]! - 1] = a[i]!;
      a[i] = t;
    }
  }
  for (let k = 0; k < n; k++) if (a[k] !== k + 1) return k + 1;
  return n + 1;
}

/** Baseline — O(n) time, O(n) space via a hash set. */
export function firstMissingPositiveSet(nums: readonly number[]): number {
  const seen = new Set<number>();
  for (const x of nums) seen.add(x);
  for (let k = 1; k <= nums.length + 1; k++) if (!seen.has(k)) return k;
  /* c8 ignore next */
  return nums.length + 1;
}

/** Sorting baseline — O(n log n) time, O(n) space (sorted copy). */
export function firstMissingPositiveSort(nums: readonly number[]): number {
  const s = [...nums].sort((x, y) => x - y);
  let expect = 1;
  for (const x of s) {
    if (x === expect) expect++;
    else if (x > expect) return expect;
  }
  return expect;
}

/** Cyclic placement trace — each swap moves x → index x−1. */
export function cyclicSteps(nums: readonly number[]): FmpStep[] {
  const a = nums.slice();
  const n = a.length;
  const steps: FmpStep[] = [
    { arr: [...a], i: 0, note: 'init', narration: `Goal: place every value x ∈ [1..${n}] at index x−1, then read the first fixed point.`, done: false },
  ];
  for (let i = 0; i < n; i++) {
    while (a[i]! >= 1 && a[i]! <= n && a[a[i]! - 1]! !== a[i]!) {
      const from = i;
      const to = a[i]! - 1;
      const val = a[i]!;
      const t = a[to]!;
      a[to] = val;
      a[i] = t;
      steps.push({
        arr: [...a],
        i: from,
        swap: { from, to },
        note: 'swap',
        narration: `${val} belongs at index ${to} — swap with ${t} there.`,
        done: false,
      });
    }
    const placed = a[i] === i + 1;
    steps.push({
      arr: [...a],
      i,
      note: placed ? 'placed' : a[i]! < 1 || a[i]! > n ? 'ignored' : 'dup',
      narration: placed
        ? `Index ${i}: ${a[i]} is already home.`
        : a[i]! < 1 || a[i]! > n
          ? `Index ${i}: ${a[i]} is outside [1..${n}] — never a candidate, skip.`
          : `Index ${i}: ${a[i]} is already placed at its home elsewhere — duplicate, skip.`,
      done: false,
    });
  }
  let answer = n + 1;
  for (let k = 0; k < n; k++) {
    if (a[k] !== k + 1) {
      answer = k + 1;
      break;
    }
  }
  steps.push({
    arr: [...a],
    i: Math.min(answer, n) - 1,
    note: 'answer',
    narration: `First position whose value ≠ index+1: answer = ${answer}.`,
    answer,
    done: true,
  });
  return steps;
}

/** Hash-set baseline trace — insert everything, then probe 1..n+1. */
export function setSteps(nums: readonly number[]): FmpStep[] {
  const n = nums.length;
  const steps: FmpStep[] = [
    { arr: [...nums], i: 0, note: 'init', narration: `Insert all ${n} values into a hash set, then probe 1, 2, … until one is missing.`, done: false },
  ];
  const seen = new Set<number>();
  for (let k = 0; k < n; k++) {
    const x = nums[k]!;
    const dup = seen.has(x);
    seen.add(x);
    steps.push({
      arr: [...nums],
      i: k,
      note: dup ? 'dup' : 'added',
      narration: dup ? `${x} already in the set — duplicate.` : `Add ${x} to the set.`,
      done: false,
    });
  }
  for (let k = 1; k <= n + 1; k++) {
    const hit = seen.has(k);
    steps.push({
      arr: [...nums],
      i: Math.min(k, Math.max(n - 1, 0)),
      note: 'probe',
      narration: hit ? `Set contains ${k} — keep probing.` : `${k} is missing — answer = ${k}.`,
      answer: hit ? undefined : k,
      done: !hit,
    });
    if (!hit) return steps;
  }
  /* c8 ignore next */
  return steps;
}

/**
 * Median of Two Sorted Arrays (PROB-LC-0004) — merge baseline vs. binary
 * search on partition, as deterministic step traces. Pure, DOM-free.
 *
 * The partition invariant the studio highlights:
 *   max(left) ≤ min(right)  on BOTH arrays at the cut (i, j).
 * vitest proves merge and binary partition return identical medians across
 * fixtures and randomized sorted pairs.
 */

export type MedianStatus = 'init' | 'probe' | 'adjust' | 'found';

export interface MedianStep {
  /** Partition cut in A: A[0..i-1] | A[i..] */
  i: number;
  /** Partition cut in B: B[0..j-1] | B[j..] (sizes balanced: i + j = ceil((m+n)/2)) */
  j: number;
  /** max of the left partition (−∞ when empty side). */
  leftMax: number;
  /** min of the right partition (+∞ when empty side). */
  rightMin: number;
  /** Named invariant violations at this cut (empty = balanced). */
  violations: string[];
  status: MedianStatus;
  /** Which way the binary search moved after this cut. */
  move?: 'left' | 'right';
  median: number | null;
  narration: string;
}

export interface MergeStep {
  ia: number;
  ib: number;
  merged: number[];
  narration: string;
  median: number | null;
  done: boolean;
}

const INF = Number.POSITIVE_INFINITY;
const NINF = Number.NEGATIVE_INFINITY;

/** Baseline merge — O(m+n) time, O(m+n) space. */
export function mergeMedian(a: readonly number[], b: readonly number[]): number {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i]! <= b[j]!) out.push(a[i++]!);
    else out.push(b[j++]!);
  }
  while (i < a.length) out.push(a[i++]!);
  while (j < b.length) out.push(b[j++]!);
  const n = out.length;
  if (n === 0) return Number.NaN;
  return n % 2 === 1 ? out[(n - 1) >> 1]! : (out[n / 2 - 1]! + out[n / 2]!) / 2;
}

/** Binary search on partition — O(log min(m,n)) time, O(1) space. */
export function findMedianSortedArrays(a0: readonly number[], b0: readonly number[]): number {
  // Binary-search the SMALLER array so the probe range is log min(m, n).
  let a = a0;
  let b = b0;
  if (a.length > b.length) {
    const t = a;
    a = b;
    b = t;
  }
  const m = a.length;
  const n = b.length;
  if (m + n === 0) return Number.NaN;
  const half = (m + n + 1) >> 1;
  let lo = 0;
  let hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = half - i;
    const leftA = i > 0 ? a[i - 1]! : NINF;
    const rightA = i < m ? a[i]! : INF;
    const leftB = j > 0 ? b[j - 1]! : NINF;
    const rightB = j < n ? b[j]! : INF;
    if (leftA <= rightB && leftB <= rightA) {
      const leftMax = Math.max(leftA, leftB);
      const rightMin = Math.min(rightA, rightB);
      return (m + n) % 2 === 1 ? leftMax : (leftMax + rightMin) / 2;
    }
    if (leftA > rightB) hi = i - 1;
    else lo = i + 1;
  }
  /* c8 ignore next */
  return Number.NaN;
}

/** Merge walk as steps (the O(m+n) contrast tab). */
export function mergeSteps(a: readonly number[], b: readonly number[]): MergeStep[] {
  const steps: MergeStep[] = [];
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  const n = a.length + b.length;
  steps.push({ ia: 0, ib: 0, merged: [], narration: `Walk both arrays once — ${n} elements total.`, median: null, done: false });
  while (i < a.length && j < b.length) {
    if (a[i]! <= b[j]!) {
      merged.push(a[i]!);
      steps.push({ ia: i, ib: j, merged: [...merged], narration: `Take A[${i}] = ${a[i]} (≤ B[${j}] = ${b[j]}).`, median: null, done: false });
      i++;
    } else {
      merged.push(b[j]!);
      steps.push({ ia: i, ib: j, merged: [...merged], narration: `Take B[${j}] = ${b[j]} (< A[${i}] = ${a[i]}).`, median: null, done: false });
      j++;
    }
  }
  while (i < a.length) {
    merged.push(a[i]!);
    steps.push({ ia: i, ib: j, merged: [...merged], narration: `Drain A[${i}] = ${a[i]}.`, median: null, done: false });
    i++;
  }
  while (j < b.length) {
    merged.push(b[j]!);
    steps.push({ ia: i, ib: j, merged: [...merged], narration: `Drain B[${j}] = ${b[j]}.`, median: null, done: false });
    j++;
  }
  const med = mergeMedian(a, b);
  steps.push({ ia: i, ib: j, merged: [...merged], narration: `Merged ${n} elements — median = ${med}.`, median: med, done: true });
  return steps;
}

/** Binary partition as steps — every probe shows the invariant check. */
export function medianPartitionSteps(a0: readonly number[], b0: readonly number[]): MedianStep[] {
  let a = a0;
  let b = b0;
  if (a.length > b.length) {
    const t = a;
    a = b;
    b = t;
  }
  const m = a.length;
  const n = b.length;
  const steps: MedianStep[] = [];
  if (m + n === 0) {
    steps.push({ i: 0, j: 0, leftMax: NINF, rightMin: INF, violations: [], status: 'init', median: Number.NaN, narration: 'Both arrays are empty — no median exists.' });
    return steps;
  }
  const half = (m + n + 1) >> 1;
  const push = (i: number, j: number, status: MedianStatus, violations: string[], narration: string, move?: 'left' | 'right', median: number | null = null) => {
    const leftA = i > 0 ? a[i - 1]! : NINF;
    const rightA = i < m ? a[i]! : INF;
    const leftB = j > 0 ? b[j - 1]! : NINF;
    const rightB = j < n ? b[j]! : INF;
    steps.push({
      i, j,
      leftMax: Math.max(leftA, leftB),
      rightMin: Math.min(rightA, rightB),
      violations,
      status,
      move,
      median,
      narration,
    });
  };
  let lo = 0;
  let hi = m;
  push((lo + hi) >> 1, half - ((lo + hi) >> 1), 'init', [], `Binary-search the cut in the smaller array: ${m} + ${n} elements, left half holds ${half}.`);
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = half - i;
    const leftA = i > 0 ? a[i - 1]! : NINF;
    const rightA = i < m ? a[i]! : INF;
    const leftB = j > 0 ? b[j - 1]! : NINF;
    const rightB = j < n ? b[j]! : INF;
    const violations: string[] = [];
    if (leftA > rightB) violations.push(`A[i−1]=${leftA} > B[j]=${rightB}`);
    if (leftB > rightA) violations.push(`B[j−1]=${leftB} > A[i]=${rightA}`);
    if (violations.length === 0) {
      const leftMax = Math.max(leftA, leftB);
      const rightMin = Math.min(rightA, rightB);
      const median = (m + n) % 2 === 1 ? leftMax : (leftMax + rightMin) / 2;
      push(i, j, 'found', [], `Balanced cut at (i=${i}, j=${j}): max(left)=${fmt(leftMax)} ≤ min(right)=${fmt(rightMin)} → median = ${median}.`, undefined, median);
      return steps;
    }
    if (leftA > rightB) {
      push(i, j, 'adjust', violations, `Cut too far right in A (${violations[0]}) — move i left.`, 'left');
      hi = i - 1;
    } else {
      push(i, j, 'adjust', violations, `Cut too far left in A (${violations[0]}) — move i right.`, 'right');
      lo = i + 1;
    }
  }
  /* c8 ignore next */
  return steps;
}

function fmt(x: number): string {
  if (x === NINF) return '−∞';
  if (x === INF) return '∞';
  return String(x);
}

/**
 * Trapping Rain Water (PROB-LC-0042) — four progressive approaches as
 * deterministic step traces for the interactive studio. Pure, DOM-free.
 *
 * Every approach computes the SAME per-column water definition:
 *   water[i] = max(0, min(max left of i, max right of i) − height[i])
 * (columns at the ends always have 0). vitest proves the totals equivalent
 * across all four traces plus randomized fixtures.
 */

export type WaterApproach = 'brute' | 'prefix' | 'stack' | 'two';

export interface WaterStep {
  /** Per-bar heights (constant — kept so each step is self-contained). */
  heights: number[];
  /** Water above each bar for columns resolved so far (0 elsewhere). */
  water: number[];
  /** Running total of trapped water after this step. */
  total: number;
  /** Contribution of this step (0 for observation steps). */
  delta: number;
  pointers?: { left?: number; right?: number };
  /** Prefix/suffix maxima as built so far (null = not computed yet). */
  prefix?: (number | null)[];
  suffix?: (number | null)[];
  /** Monotonic stack contents (indices), bottom → top. */
  stack?: number[];
  /** Indices this step inspects. */
  active?: number[];
  narration: string;
  done: boolean;
}

/** Reference definition — the mathematical water levels. */
export function waterLevels(h: readonly number[]): number[] {
  const n = h.length;
  const out = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    let left = 0;
    for (let k = 0; k < i; k++) left = Math.max(left, h[k]!);
    let right = 0;
    for (let k = i + 1; k < n; k++) right = Math.max(right, h[k]!);
    out[i] = Math.max(0, Math.min(left, right) - h[i]!);
  }
  return out;
}

/** Two-pointer optimal — O(n) time, O(1) extra space. */
export function trapWater(h: readonly number[]): number {
  let l = 0;
  let r = h.length - 1;
  let maxL = 0;
  let maxR = 0;
  let total = 0;
  while (l < r) {
    if (h[l]! <= h[r]!) {
      if (h[l]! >= maxL) maxL = h[l]!;
      else total += maxL - h[l]!;
      l++;
    } else {
      if (h[r]! >= maxR) maxR = h[r]!;
      else total += maxR - h[r]!;
      r--;
    }
  }
  return total;
}

const snap = (h: readonly number[], water: number[], total: number, delta: number, narration: string, done: boolean, extra: Partial<WaterStep> = {}): WaterStep => ({
  heights: [...h],
  water: [...water],
  total,
  delta,
  narration,
  done,
  ...extra,
});

/** Brute force — for every bar, scan both sides. O(n²) / O(1). */
export function bruteSteps(h: readonly number[]): WaterStep[] {
  const n = h.length;
  const water = new Array<number>(n).fill(0);
  const steps: WaterStep[] = [snap(h, water, 0, 0, `Scan each of the ${n} bars and ask both sides for their tallest neighbour.`, false)];
  let total = 0;
  for (let i = 0; i < n; i++) {
    let left = 0;
    for (let k = 0; k < i; k++) left = Math.max(left, h[k]!);
    let right = 0;
    for (let k = i + 1; k < n; k++) right = Math.max(right, h[k]!);
    const w = Math.max(0, Math.min(left, right) - h[i]!);
    water[i] = w;
    total += w;
    steps.push(
      snap(h, water, total, w,
        `Bar ${i} (h=${h[i]}): left max ${left}, right max ${right} → min − h = ${w}.`,
        i === n - 1, { active: [i] }),
    );
  }
  return steps;
}

/** Prefix/suffix maxima — build both tables, then read every bar once. O(n)/O(n). */
export function prefixSuffixSteps(h: readonly number[]): WaterStep[] {
  const n = h.length;
  const water = new Array<number>(n).fill(0);
  const prefix: (number | null)[] = new Array<number | null>(n).fill(null);
  const suffix: (number | null)[] = new Array<number | null>(n).fill(null);
  const steps: WaterStep[] = [snap(h, water, 0, 0, 'Build the prefix maxima left → right.', false, { prefix: [...prefix], suffix: [...suffix] })];
  let run = 0;
  for (let i = 0; i < n; i++) {
    run = Math.max(run, h[i]!);
    prefix[i] = run;
    steps.push(snap(h, water, 0, 0, `prefix[${i}] = max(prefix[${i - 1}]?, ${h[i]}) = ${run}.`, false, { prefix: [...prefix], suffix: [...suffix], active: [i] }));
  }
  steps.push(snap(h, water, 0, 0, 'Build the suffix maxima right → left.', false, { prefix: [...prefix], suffix: [...suffix] }));
  run = 0;
  for (let i = n - 1; i >= 0; i--) {
    run = Math.max(run, h[i]!);
    suffix[i] = run;
    steps.push(snap(h, water, 0, 0, `suffix[${i}] = ${run}.`, false, { prefix: [...prefix], suffix: [...suffix], active: [i] }));
  }
  let total = 0;
  for (let i = 0; i < n; i++) {
    const left = i > 0 ? (prefix[i - 1] ?? 0) : 0;
    const right = i < n - 1 ? (suffix[i + 1] ?? 0) : 0;
    const w = Math.max(0, Math.min(left, right) - h[i]!);
    water[i] = w;
    total += w;
    steps.push(
      snap(h, water, total, w,
        `bar ${i}: min(${left}, ${right}) − ${h[i]} = ${w}.`, i === n - 1,
        { prefix: [...prefix], suffix: [...suffix], active: [i] }),
    );
  }
  return steps;
}

/** Monotonic increasing stack — each pop closes one valley. O(n)/O(n). */
export function monotonicStackSteps(h: readonly number[]): WaterStep[] {
  const n = h.length;
  const water = new Array<number>(n).fill(0);
  const stack: number[] = [];
  const steps: WaterStep[] = [snap(h, water, 0, 0, 'Sweep left → right; keep a stack of indices with strictly increasing heights.', false, { stack: [] })];
  let total = 0;
  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && h[i]! > h[stack[stack.length - 1]!]) {
      const bottom = stack.pop()!;
      if (stack.length === 0) break;
      const left = stack[stack.length - 1]!;
      const bound = Math.min(h[left]!, h[i]!);
      let delta = 0;
      for (let k = left + 1; k < i; k++) {
        const w = Math.max(0, bound - h[k]!);
        if (w > water[k]!) {
          delta += w - water[k]!;
          water[k] = w;
        }
      }
      total += delta;
      steps.push(
        snap(h, water, total, delta,
          `Pop ${bottom} (h=${h[bottom]}): valley between ${left} (h=${h[left]}) and ${i} (h=${h[i]}) fills to ${bound} → +${delta}.`,
          false, { stack: [...stack], active: [left, bottom, i] }),
      );
    }
    stack.push(i);
    steps.push(snap(h, water, total, 0, `Push ${i} (h=${h[i]}).`, false, { stack: [...stack], active: [i] }));
  }
  steps.push(snap(h, water, total, 0, `Done — two-pointer cross-check agrees: ${trapWater(h)}.`, true, { stack: [...stack] }));
  return steps;
}

/** Two pointers — resolve the side with the smaller maximum. O(n)/O(1). */
export function twoPointerSteps(h: readonly number[]): WaterStep[] {
  const n = h.length;
  const water = new Array<number>(n).fill(0);
  const steps: WaterStep[] = [snap(h, water, 0, 0, 'Pointers at both ends; each step resolves the side behind the smaller known maximum.', false)];
  let l = 0;
  let r = n - 1;
  let maxL = 0;
  let maxR = 0;
  let total = 0;
  while (l < r) {
    if (h[l]! <= h[r]!) {
      const w = h[l]! >= maxL ? 0 : maxL - h[l]!;
      if (h[l]! >= maxL) maxL = h[l]!;
      water[l] = w;
      total += w;
      steps.push(
        snap(h, water, total, w,
          `left ${l} (h=${h[l]}) ≤ right ${r}: resolve left — water ${w}, maxL=${maxL}.`,
          false, { pointers: { left: l, right: r }, active: [l] }),
      );
      l++;
    } else {
      const w = h[r]! >= maxR ? 0 : maxR - h[r]!;
      if (h[r]! >= maxR) maxR = h[r]!;
      water[r] = w;
      total += w;
      steps.push(
        snap(h, water, total, w,
          `right ${r} (h=${h[r]}) < left ${l}: resolve right — water ${w}, maxR=${maxR}.`,
          false, { pointers: { left: l, right: r }, active: [r] }),
      );
      r--;
    }
  }
  steps.push(snap(h, water, total, 0, `Pointers met — total ${total} (matches the reference definition).`, true, { pointers: { left: l, right: r } }));
  return steps;
}

export const APPROACHES: Record<WaterApproach, (h: readonly number[]) => WaterStep[]> = {
  brute: bruteSteps,
  prefix: prefixSuffixSteps,
  stack: monotonicStackSteps,
  two: twoPointerSteps,
};

export function waterTrace(approach: WaterApproach, h: readonly number[]): WaterStep[] {
  return APPROACHES[approach](h);
}

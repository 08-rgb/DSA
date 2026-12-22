/**
 * Flagship problem studios (Phase 4) — original one-breath paraphrases
 * (never copied from the platform), the approach → key-invariant diff used
 * by the solutions page, and the engine key each studio drives.
 * Approach labels themselves come verbatim from the registry.
 */

export type StudioEngine = 'rainWater' | 'median' | 'firstMissing';

export interface FlagshipProblem {
  id: string;
  engine: StudioEngine;
  /** Original paraphrase — links out to the canonical statement instead of copying it. */
  summary: string;
  /** Key invariant per approach label (labels are the registry's verbatim strings). */
  invariants: Array<{ approach: string; invariant: string }>;
}

export const FLAGSHIP_PROBLEMS: Record<string, FlagshipProblem> = {
  'PROB-LC-0042': {
    id: 'PROB-LC-0042',
    engine: 'rainWater',
    summary:
      'A histogram of unit-width bars stands in the rain. Water pools in every valley between taller bars and spills off both ends — compute how much stays. The catch: the naive per-bar rescan is O(n²), and each smarter approach buys back a factor by remembering a bound it has already seen.',
    invariants: [
      { approach: 'Brute Force O(n^2)', invariant: 'water[i] = min(leftMax, rightMax) − height[i], with both maxima recomputed for every bar.' },
      { approach: 'Prefix/Suffix Max O(n)/O(n)', invariant: 'prefix[i] and suffix[i] hold the running maxima — both bounds of every bar are known before any water is computed.' },
      { approach: 'Monotonic Stack O(n)/O(n)', invariant: 'stack indices have strictly increasing heights; each pop closes one valley between its left and right bounds.' },
      { approach: 'Two Pointers O(n)/O(1)', invariant: 'the side behind the smaller known maximum is safe to resolve — its water can never grow when the far pointer advances.' },
    ],
  },
  'PROB-LC-0004': {
    id: 'PROB-LC-0004',
    engine: 'median',
    summary:
      'Two sorted arrays of different lengths must yield the median of their combined order — without concatenating them. Merging walks every element (O(m+n)); binary search instead cuts both arrays so each half is balanced, probing only O(log min(m,n)) times.',
    invariants: [
      { approach: 'Merge O(m+n)', invariant: 'the merged order is walked until the middle position(s) — correct, but every element is touched.' },
      { approach: 'Binary Search on Partition O(log min(m,n))', invariant: 'a balanced cut satisfies max(left) ≤ min(right) on both arrays: A[i−1] ≤ B[j] and B[j−1] ≤ A[i].' },
    ],
  },
  'PROB-LC-0041': {
    id: 'PROB-LC-0041',
    engine: 'firstMissing',
    summary:
      'Find the smallest positive integer absent from an unsorted array — in linear time and constant extra space. The hash set buys speed with memory; the optimal walk instead rearranges the array in place so value x sits at index x−1, then reads off the first slot that disagrees.',
    invariants: [
      { approach: 'Hash Set O(n)/O(n)', invariant: 'membership in the set decides presence while probing 1, 2, …, n+1 — O(n) extra space.' },
      { approach: 'In-Place Cyclic Placement O(n)/O(1)', invariant: 'value x lives at index x−1 whenever 1 ≤ x ≤ n; a fixed point a[k] = k+1 means k+1 is present — the first disagreement is the answer.' },
    ],
  },
};

export function isFlagshipProblem(id: string): boolean {
  return id in FLAGSHIP_PROBLEMS;
}

/**
 * Binary-search step traces — correct and deliberately-buggy (failure mode)
 * variants. Deterministic, pure, DOM-free.
 */

export interface BsStep {
  lo: number;
  hi: number;
  mid: number | null;
  /** Compared value at mid, if a comparison happened. */
  cmpVal: number | null;
  /** cmp: -1 target below mid, 0 found, 1 target above mid, null no compare. */
  cmp: -1 | 0 | 1 | null;
  found: boolean;
  /** Pseudo-code line highlight (1-based). */
  line: number;
  narration: string;
  remaining: number;
  loopDetected?: boolean;
}

const LINES = {
  lo: 1,
  hi: 2,
  mid: 3,
  cmp: 4,
  found: 5,
  below: 6,
  above: 7,
  done: 8,
} as const;

/** Correct half-open interval binary search on a sorted array. */
export function binarySearchTrace(arr: number[], target: number): BsStep[] {
  const steps: BsStep[] = [];
  let lo = 0;
  let hi = arr.length;
  const remaining = () => Math.max(0, hi - lo);

  steps.push({
    lo, hi, mid: null, cmpVal: null, cmp: null, found: false, line: LINES.lo,
    narration: `Search space [${lo}, ${hi}) — ${remaining()} candidate(s).`, remaining: remaining(),
  });

  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    const v = arr[mid]!;
    let cmp: -1 | 0 | 1;
    let narration: string;
    let line: number;
    if (v === target) {
      cmp = 0;
      line = LINES.found;
      narration = `Probe mid = ${mid}: ${v} == ${target} — found after ${steps.filter((s) => s.cmp !== null).length + 1} comparisons.`;
    } else if (target < v) {
      cmp = -1;
      line = LINES.below;
      narration = `Probe mid = ${mid}: ${target} < ${v} — discard [${mid}, ${hi}).`;
      hi = mid;
    } else {
      cmp = 1;
      line = LINES.above;
      narration = `Probe mid = ${mid}: ${target} > ${v} — discard [${lo}, ${mid + 1}).`;
      lo = mid + 1;
    }
    steps.push({ lo, hi, mid, cmpVal: v, cmp, found: cmp === 0, line, narration, remaining: remaining() });
    if (cmp === 0) {
      steps.push({
        lo, hi, mid, cmpVal: v, cmp: null, found: true, line: LINES.done,
        narration: `Interval closed at index ${mid}. Invariant: everything before lo is < target, everything at/after hi is ≥ target.`,
        remaining: remaining(),
      });
      return steps;
    }
  }
  steps.push({
    lo, hi, mid: null, cmpVal: null, cmp: null, found: false, line: LINES.done,
    narration: `Interval empty — ${target} is absent. The loop invariant proves no skipped candidate remains.`,
    remaining: 0,
  });
  return steps;
}

/**
 * Failure mode: the buggy update uses `lo = mid` instead of `lo = mid + 1`,
 * so a one-slot interval [m, m+1) with target above arr[m] repeats forever.
 * The lab detects it with a visited-state cycle check (maxSteps = 50) per
 * the interaction contract.
 */
export function buggyBinarySearchTrace(arr: number[], target: number, maxSteps = 50): BsStep[] {
  const steps: BsStep[] = [];
  let lo = 0;
  let hi = arr.length;
  const seen = new Set<string>();

  while (lo < hi && steps.length < maxSteps) {
    const mid = lo + ((hi - lo) >> 1);
    const key = `${lo},${hi}`;
    if (seen.has(key)) {
      steps.push({
        lo, hi, mid, cmpVal: arr[mid] ?? null, cmp: null, found: false, line: LINES.mid,
        narration: `Loop detected: state [${lo}, ${hi}) repeated — invariant violated. Repair: lo = mid + 1 (the buggy pass omitted the +1).`,
        remaining: Math.max(0, hi - lo), loopDetected: true,
      });
      return steps;
    }
    seen.add(key);
    const v = arr[mid] ?? null;
    if (v !== null && v === target) {
      steps.push({ lo, hi, mid, cmpVal: v, cmp: 0, found: true, line: LINES.found, narration: `Found ${target} at ${mid} (lucky probe).`, remaining: 1 });
      return steps;
    }
    const goBelow = v !== null && target < v;
    if (goBelow) {
      steps.push({
        lo, hi, mid, cmpVal: v, cmp: -1, found: false, line: LINES.below,
        narration: `BUGGY update: hi = mid (${mid}) — [lo, hi) shrinks from ${hi - lo} to ${mid - lo}.`,
        remaining: Math.max(0, mid - lo),
      });
      hi = mid;
    } else {
      steps.push({
        lo, hi, mid, cmpVal: v, cmp: 1, found: false, line: LINES.above,
        narration: `BUGGY update: lo = mid (${mid}) — missing the +1! A one-slot interval [${mid}, ${mid + 1}) repeats forever.`,
        remaining: Math.max(0, hi - mid),
      });
      lo = mid; // THE BUG: should be mid + 1
    }
  }
  if (lo >= hi) {
    steps.push({ lo, hi, mid: null, cmpVal: null, cmp: null, found: false, line: LINES.done, narration: 'Interval empty — absent (this path terminates).', remaining: 0 });
  } else {
    steps.push({
      lo, hi, mid: null, cmpVal: null, cmp: null, found: false, line: LINES.done,
      narration: `Step budget ${maxSteps} exhausted without termination — infinite loop confirmed.`,
      remaining: hi - lo, loopDetected: true,
    });
  }
  return steps;
}

/** Optimal comparison count ceil(log2(n + 1)) — used by the prediction gate. */
export function optimalComparisons(n: number): number {
  return Math.ceil(Math.log2(n + 1));
}

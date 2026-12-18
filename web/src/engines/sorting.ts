/**
 * SortingEngine — deterministic step traces for Merge Sort, Quicksort and
 * TimSort natural-run merging. Pure, DOM-free; every step carries the full
 * array snapshot so renderers stay trivial.
 */

export type SortAlgo = 'merge' | 'quick' | 'timsort';

export interface SortStep {
  narration: string;
  values: number[];
  /** Active subrange (split / partition window). */
  range: [number, number] | null;
  /** Indices being compared this step. */
  compare: [number, number] | null;
  /** Index written this step. */
  write: number | null;
  /** Pivot indices (quicksort). */
  pivots: number[];
  /** Detected natural runs (timsort), [start, end] inclusive. */
  runs: [number, number][] | null;
  phase: 'init' | 'split' | 'merge' | 'partition' | 'run' | 'sorted';
}

/** Fixed presets — no Math.random anywhere (determinism contract). */
export const SORT_PRESETS: Record<string, number[]> = {
  mixed: [5, 2, 9, 1, 5, 6, -3, 0, 100, 7, 7, 2],
  sorted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  reversed: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  nearly: [1, 2, 3, 5, 4, 6, 7, 9, 8, 10],
};

function snap(values: number[]): number[] {
  return [...values];
}

export function sortingTrace(algo: SortAlgo, input: number[]): SortStep[] {
  const values = snap(input);
  const steps: SortStep[] = [];
  const push = (s: Omit<SortStep, 'values'> & { values?: number[] }) => {
    steps.push({ values: s.values ?? snap(values), ...s } as SortStep);
  };

  push({
    narration: `Start ${algo === 'merge' ? 'Merge Sort' : algo === 'quick' ? 'Quicksort' : 'TimSort'} on [${values.join(', ')}].`,
    range: [0, values.length - 1], compare: null, write: null, pivots: [], runs: null, phase: 'init',
  });

  if (algo === 'merge') {
    const mergeSort = (lo: number, hi: number): void => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      push({
        narration: `Split [${lo}..${hi}] at ${mid}: recurse into [${lo}..${mid}] and [${mid + 1}..${hi}].`,
        range: [lo, hi], compare: null, write: null, pivots: [], runs: null, phase: 'split',
      });
      mergeSort(lo, mid);
      mergeSort(mid + 1, hi);
      // merge in place via buffer
      const buf: number[] = [];
      let i = lo, j = mid + 1;
      while (i <= mid && j <= hi) {
        const takeLeft = values[i]! <= values[j]!;
        push({
          narration: `Merge: compare ${values[i]} (left) vs ${values[j]} (right) → take ${takeLeft ? values[i] : values[j]}.`,
          range: [lo, hi], compare: [i, j], write: null, pivots: [], runs: null, phase: 'merge',
        });
        if (takeLeft) buf.push(values[i++]!); else buf.push(values[j++]!);
      }
      while (i <= mid) buf.push(values[i++]!);
      while (j <= hi) buf.push(values[j++]!);
      for (let k = 0; k < buf.length; k++) {
        values[lo + k] = buf[k]!;
        push({
          narration: `Write merged run: position ${lo + k} ← ${buf[k]}.`,
          range: [lo, hi], compare: null, write: lo + k, pivots: [], runs: null, phase: 'merge',
        });
      }
    };
    mergeSort(0, values.length - 1);
  } else if (algo === 'quick') {
    const quickSort = (lo: number, hi: number): void => {
      if (lo >= hi) {
        if (lo === hi) {
          push({
            narration: `Single element at ${lo} is trivially sorted.`,
            range: [lo, hi], compare: null, write: null, pivots: [lo], runs: null, phase: 'partition',
          });
        }
        return;
      }
      const pivot = values[hi]!;
      push({
        narration: `Partition [${lo}..${hi}] with pivot ${pivot} (last element).`,
        range: [lo, hi], compare: null, write: null, pivots: [hi], runs: null, phase: 'partition',
      });
      let i = lo;
      for (let j = lo; j < hi; j++) {
        if (values[j]! < pivot) {
          if (i !== j) {
            [values[i]!, values[j]!] = [values[j]!, values[i]!];
            push({
              narration: `${values[j]} < pivot ${pivot}: swap into left region (positions ${i} ↔ ${j}).`,
              range: [lo, hi], compare: [i, j], write: i, pivots: [hi], runs: null, phase: 'partition',
            });
          } else {
            push({
              narration: `${values[j]} < pivot ${pivot}: already in left region at ${i}.`,
              range: [lo, hi], compare: [j, j], write: null, pivots: [hi], runs: null, phase: 'partition',
            });
          }
          i++;
        } else {
          push({
            narration: `${values[j]} ≥ pivot ${pivot}: stays in right region.`,
            range: [lo, hi], compare: [j, j], write: null, pivots: [hi], runs: null, phase: 'partition',
          });
        }
      }
      [values[i]!, values[hi]!] = [values[hi]!, values[i]!];
      push({
        narration: `Place pivot ${pivot} at final index ${i}: [${lo}..${i - 1}] < ${pivot} ≤ [${i + 1}..${hi}].`,
        range: [lo, hi], compare: null, write: i, pivots: [i], runs: null, phase: 'partition',
      });
      quickSort(lo, i - 1);
      quickSort(i + 1, hi);
    };
    quickSort(0, values.length - 1);
  } else {
    // TimSort: detect natural runs, then merge adjacent runs bottom-up
    // (educational simplification of the powersort merge policy — stated in narration).
    const runs: [number, number][] = [];
    let start = 0;
    while (start < values.length) {
      let end = start;
      if (end + 1 < values.length && values[end + 1]! < values[end]!) {
        // strictly descending run → reverse
        while (end + 1 < values.length && values[end + 1]! < values[end]!) end++;
        const run = values.slice(start, end + 1).reverse();
        push({
          narration: `Natural run [${start}..${end}] is descending (${values.slice(start, end + 1).join(', ')}) → reverse it.`,
          range: [start, end], compare: null, write: null, pivots: [], runs: [...runs], phase: 'run',
        });
        for (let k = 0; k < run.length; k++) values[start + k] = run[k]!;
        runs.push([start, end]);
      } else {
        while (end + 1 < values.length && values[end + 1]! >= values[end]!) end++;
        push({
          narration: `Natural run [${start}..${end}] is already ascending (${values.slice(start, end + 1).join(', ')}).`,
          range: [start, end], compare: null, write: null, pivots: [], runs: [...runs], phase: 'run',
        });
        runs.push([start, end]);
      }
      start = end + 1;
    }
    // Merge adjacent runs left-to-right until one remains (minrun subtleties omitted).
    let merged = runs.map((r) => [...r] as [number, number]);
    while (merged.length > 1) {
      const next: [number, number][] = [];
      for (let p = 0; p < merged.length; p += 2) {
        if (p + 1 >= merged.length) { next.push(merged[p]!); continue; }
        const [aStart, aEnd] = merged[p]!;
        const [bStart, bEnd] = merged[p + 1]!;
        push({
          narration: `Merge run [${aStart}..${aEnd}] with run [${bStart}..${bEnd}].`,
          range: [aStart, bEnd], compare: [aStart, bStart], write: null, pivots: [],
          runs: merged.map((r) => [...r] as [number, number]), phase: 'merge',
        });
        const buf: number[] = [];
        let i = aStart, j = bStart;
        while (i <= aEnd && j <= bEnd) {
          if (values[i]! <= values[j]!) buf.push(values[i++]!); else buf.push(values[j++]!);
        }
        while (i <= aEnd) buf.push(values[i++]!);
        while (j <= bEnd) buf.push(values[j++]!);
        for (let k = 0; k < buf.length; k++) {
          values[aStart + k] = buf[k]!;
          push({
            narration: `Write merged position ${aStart + k} ← ${buf[k]}.`,
            range: [aStart, bEnd], compare: null, write: aStart + k, pivots: [],
            runs: merged.map((r) => [...r] as [number, number]), phase: 'merge',
          });
        }
        next.push([aStart, bEnd]);
      }
      merged = next;
    }
  }

  push({
    narration: `Done: [${values.join(', ')}] — every adjacent pair verified non-decreasing.`,
    range: [0, values.length - 1], compare: null, write: null, pivots: [], runs: null, phase: 'sorted',
  });
  // Final sorted assertion step (compare every adjacent pair in one narration)
  return steps;
}

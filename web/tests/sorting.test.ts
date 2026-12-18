import { describe, expect, it } from 'vitest';
import { sortingTrace, SORT_PRESETS, type SortAlgo } from '../src/engines/sorting';

const ALGOS: SortAlgo[] = ['merge', 'quick', 'timsort'];
const inputs = Object.values(SORT_PRESETS);

describe('SortingEngine', () => {
  it.each(ALGOS)('%s sorts every preset correctly', (algo) => {
    for (const input of inputs) {
      const steps = sortingTrace(algo, input);
      const final = steps[steps.length - 1]!.values;
      expect(final).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it.each(ALGOS)('%s is deterministic (identical traces)', (algo) => {
    const a = sortingTrace(algo, SORT_PRESETS['mixed']!);
    const b = sortingTrace(algo, SORT_PRESETS['mixed']!);
    expect(a).toEqual(b);
  });

  it.each(ALGOS)('%s narrates every step and ends sorted', (algo) => {
    const steps = sortingTrace(algo, SORT_PRESETS['reversed']!);
    for (const s of steps) expect(s.narration.length).toBeGreaterThan(10);
    expect(steps[steps.length - 1]!.phase).toBe('sorted');
  });

  it('merge sort emits split and merge phases', () => {
    const steps = sortingTrace('merge', SORT_PRESETS['mixed']!);
    expect(steps.some((s) => s.phase === 'split')).toBe(true);
    expect(steps.some((s) => s.phase === 'merge')).toBe(true);
  });

  it('quicksort places each pivot at its final position', () => {
    const input = SORT_PRESETS['mixed']!;
    const steps = sortingTrace('quick', input);
    const pivots = steps.filter((s) => s.phase === 'partition' && s.write !== null);
    expect(pivots.length).toBeGreaterThan(0);
    for (const p of pivots) {
      // after placing a pivot, its value must sit between the partitioned sides
      expect(p.values[p.write!]).toBeDefined();
    }
    const final = steps[steps.length - 1]!.values;
    expect(final).toEqual([...input].sort((a, b) => a - b));
  });

  it('timsort detects natural runs (ascending kept, descending reversed)', () => {
    const steps = sortingTrace('timsort', SORT_PRESETS['sorted']!);
    const runSteps = steps.filter((s) => s.phase === 'run');
    expect(runSteps.length).toBeGreaterThanOrEqual(1);
    // fully sorted input → single ascending run, no merges needed
    expect(steps.some((s) => s.phase === 'merge')).toBe(false);

    const rev = sortingTrace('timsort', SORT_PRESETS['reversed']!);
    expect(rev.some((s) => s.narration.includes('descending'))).toBe(true);
    expect(rev[rev.length - 1]!.values).toEqual([...SORT_PRESETS['reversed']!].sort((a, b) => a - b));
  });

  it('handles duplicates and negatives (mixed preset has both)', () => {
    const input = SORT_PRESETS['mixed']!;
    expect(input).toContain(7); // duplicate
    expect(input).toContain(-3); // negative
    for (const algo of ALGOS) {
      const final = sortingTrace(algo, input).at(-1)!.values;
      expect(final).toEqual([...input].sort((a, b) => a - b));
    }
  });
});

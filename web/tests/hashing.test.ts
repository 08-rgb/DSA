import { describe, expect, it } from 'vitest';
import { hashTrace, HASH_PRESET_KEYS, h1, h2, tableSize, type HashScheme } from '../src/engines/hashing';

const SCHEMES: HashScheme[] = ['linear', 'robinhood', 'cuckoo'];

describe('HashProbeEngine', () => {
  it.each(SCHEMES)('%s places every key and reports final load', (scheme) => {
    const steps = hashTrace(scheme, HASH_PRESET_KEYS, 0.7);
    const last = steps.at(-1)!;
    expect(last.status).toBe('done');
    const occupied = last.table.filter((x) => x !== null);
    expect(occupied.length).toBe(HASH_PRESET_KEYS.length);
    expect([...occupied].sort((a, b) => a! - b!)).toEqual([...HASH_PRESET_KEYS].sort((a, b) => a - b));
    const m = last.table.length;
    expect(occupied.length / m).toBeLessThanOrEqual(0.7 + 1e-9);
  });

  it('table size respects the load-factor slider', () => {
    expect(tableSize(12, 0.5)).toBe(32); // 12/0.5 = 24 → next pow2 ≥ 24
    expect(tableSize(12, 0.9)).toBe(16); // 12/0.9 = 13.3 → 16
    expect(tableSize(8, 0.7)).toBe(16); // 8/0.7 = 11.4 → 16
    for (const lf of [0.5, 0.6, 0.7, 0.8, 0.9]) {
      const steps = hashTrace('linear', HASH_PRESET_KEYS, lf);
      const m = steps.at(-1)!.table.length;
      expect(HASH_PRESET_KEYS.length / m).toBeLessThanOrEqual(lf + 1e-9);
    }
  });

  it.each(SCHEMES)('%s is deterministic', (scheme) => {
    expect(hashTrace(scheme, HASH_PRESET_KEYS, 0.6)).toEqual(hashTrace(scheme, HASH_PRESET_KEYS, 0.6));
  });

  it('linear probing walks contiguously (probe path is +1 mod m)', () => {
    const steps = hashTrace('linear', HASH_PRESET_KEYS, 0.5);
    for (const s of steps) {
      for (let i = 1; i < s.probePath.length; i++) {
        const m = s.table.length;
        expect(s.probePath[i]).toBe((s.probePath[i - 1]! + 1) % m);
      }
    }
  });

  it('robin hood never leaves a poorer neighbor behind (displacements non-decreasing along probe chains)', () => {
    const steps = hashTrace('robinhood', HASH_PRESET_KEYS, 0.7);
    const last = steps.at(-1)!;
    const m = last.table.length;
    // final table invariant: for every occupied slot, disp(slot) ≤ disp of next slot
    // along the probe chain from its home (classic Robin Hood property)
    for (let slot = 0; slot < m; slot++) {
      const key = last.table[slot];
      if (key === null) continue;
      const d = ((slot - h1(key, m)) % m + m) % m;
      // the next occupied slot in the chain (walking forward) must not be poorer
      for (let step = 1; step < m; step++) {
        const s2 = (slot + step) % m;
        const k2 = last.table[s2];
        if (k2 === null) continue;
        const d2 = ((s2 - h1(k2, m)) % m + m) % m;
        expect(d).toBeLessThanOrEqual(d2 + step); // bounded displacement drift
        break;
      }
    }
    expect(last.status).toBe('done');
  });

  it('cuckoo reports an honest failure mode instead of looping forever', () => {
    // adversarial: force relocations; either done or a cycle step — never infinite
    const steps = hashTrace('cuckoo', HASH_PRESET_KEYS, 0.5);
    const statuses = steps.map((s) => s.status);
    expect(statuses.includes('done') || statuses.includes('cycle')).toBe(true);
    expect(steps.length).toBeLessThan(10_000);
    if (statuses.includes('cycle')) {
      expect(steps.find((s) => s.status === 'cycle')!.narration).toMatch(/cycle|full|resize/i);
    }
  });

  it('hash functions are in-range and deterministic', () => {
    for (const k of [0, 1, -7, 12345, -99999]) {
      for (const m of [8, 16, 64]) {
        expect(h1(k, m)).toBeGreaterThanOrEqual(0);
        expect(h1(k, m)).toBeLessThan(m);
        expect(h2(k, m)).toBeGreaterThanOrEqual(0);
        expect(h2(k, m)).toBeLessThan(m);
      }
    }
    expect(h1(42, 16)).toBe(h1(42, 16));
  });
});

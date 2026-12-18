/**
 * HashProbeEngine — deterministic insert traces for open-addressing schemes:
 * linear probing, Robin Hood hashing, and cuckoo hashing (with an honest
 * eviction-cycle failure mode). Pure, DOM-free. No randomness anywhere.
 */

export type HashScheme = 'linear' | 'robinhood' | 'cuckoo';

export interface HashStep {
  narration: string;
  table: (number | null)[];
  /** Keys successfully placed so far. */
  inserted: number;
  /** Slot actively probed/written this step (null for summary steps). */
  active: number | null;
  /** Key evicted this step (Robin Hood / cuckoo only). */
  evicted: number | null;
  /** Slots touched so far for the current insert. */
  probePath: number[];
  status: 'insert' | 'probing' | 'relocate' | 'cycle' | 'done';
}

export const HASH_PRESET_KEYS = [12, 44, 13, 88, 23, 94, 11, 39, 27, 65, 8, 71];

/** Deterministic multiplicative hashes (Knuth-style constants). */
export function h1(key: number, m: number): number {
  return (Math.imul(key | 0, 0x9e3779b1) >>> 0) % m;
}
export function h2(key: number, m: number): number {
  const mixed = (Math.imul(key | 0, 0x85ebca6b) >>> 0) % (m - 1);
  return (h1(key, m) + 1 + mixed) % m;
}

/** Smallest power-of-two table holding `n` keys at ≤ loadFactor. */
export function tableSize(n: number, loadFactor: number): number {
  let m = 8;
  while (m * loadFactor < n) m *= 2;
  return m;
}

function disp(slot: number, home: number, m: number): number {
  return ((slot - home) % m + m) % m;
}

export function hashTrace(scheme: HashScheme, keys: number[], loadFactor: number): HashStep[] {
  const m = tableSize(keys.length, loadFactor);
  const table: (number | null)[] = new Array(m).fill(null);
  const steps: HashStep[] = [];
  let inserted = 0;

  const push = (s: Omit<HashStep, 'table' | 'inserted'>) => {
    steps.push({ table: [...table], inserted, ...s });
  };

  push({
    narration: `Table of m=${m} slots, scheme: ${scheme}, target load ≤ ${loadFactor.toFixed(2)}.`,
    active: null, evicted: null, probePath: [], status: 'insert',
  });

  for (const key of keys) {
    if (scheme === 'linear') {
      const home = h1(key, m);
      const path: number[] = [];
      let slot = home;
      let probes = 0;
      for (;;) {
        probes++;
        path.push(slot);
        if (table[slot] === null) {
          table[slot] = key;
          inserted++;
          push({
            narration: `Insert ${key}: home ${home} → ${probes} probe${probes > 1 ? 's' : ''}, placed at slot ${slot}.`,
            active: slot, evicted: null, probePath: path, status: 'probing',
          });
          break;
        }
        push({
          narration: `Insert ${key}: slot ${slot} holds ${table[slot]} — probe next.`,
          active: slot, evicted: null, probePath: path, status: 'probing',
        });
        slot = (slot + 1) % m;
        if (probes >= m) {
          push({
            narration: `Insert ${key}: table full — honest failure (resize required).`,
            active: null, evicted: null, probePath: path, status: 'cycle',
          });
          break;
        }
      }
    } else if (scheme === 'robinhood') {
      const path: number[] = [];
      let slot = h1(key, m);
      let arriving = key;
      let probes = 0;
      for (;;) {
        probes++;
        path.push(slot);
        if (table[slot] === null) {
          table[slot] = arriving;
          inserted++;
          push({
            narration: arriving === key
              ? `Insert ${key}: walked ${probes} slot${probes > 1 ? 's' : ''} to empty slot ${slot} (displacement ${disp(slot, h1(arriving, m), m)}).`
              : `Displaced ${arriving} settles at slot ${slot}.`,
            active: slot, evicted: null, probePath: path, status: probes > 1 ? 'relocate' : 'probing',
          });
          break;
        }
        const occupant = table[slot]!;
        const dArr = disp(slot, h1(arriving, m), m);
        const dOcc = disp(slot, h1(occupant, m), m);
        if (dArr > dOcc) {
          table[slot] = arriving;
          push({
            narration: `Robin Hood: ${arriving} (disp ${dArr}) displaces ${occupant} (disp ${dOcc}) at slot ${slot} — the richer neighbor moves on.`,
            active: slot, evicted: occupant, probePath: path, status: 'relocate',
          });
          arriving = occupant;
        } else {
          push({
            narration: `Insert ${key}: slot ${slot} holds ${occupant} (disp ${dOcc}) ≥ ${arriving}'s disp ${dArr} — keep walking.`,
            active: slot, evicted: null, probePath: path, status: 'probing',
          });
        }
        slot = (slot + 1) % m;
        if (probes > m) {
          push({
            narration: `Robin Hood: relocation chain exceeded table size — resize required.`,
            active: null, evicted: null, probePath: path, status: 'cycle',
          });
          break;
        }
      }
    } else {
      // Cuckoo: place at h1; on collision evict and alternate h2/h1.
      const path: number[] = [];
      let current = key;
      let useH2 = false;
      let guard = 0;
      const maxOps = 6 * m;
      for (;;) {
        guard++;
        const slot = useH2 ? h2(current, m) : h1(current, m);
        path.push(slot);
        if (table[slot] === null) {
          table[slot] = current;
          inserted++;
          push({
            narration: current === key
              ? `Insert ${key}: placed at slot ${slot} (${path.length} probe${path.length > 1 ? 's' : ''}).`
              : `Cuckoo: ${current} relocated into slot ${slot}.`,
            active: slot, evicted: null, probePath: path, status: guard > 1 ? 'relocate' : 'probing',
          });
          break;
        }
        const victim = table[slot]!;
        table[slot] = current;
        push({
          narration: `Cuckoo: slot ${slot} holds ${victim} → evict ${victim}, kick in ${current}.`,
          active: slot, evicted: victim, probePath: path, status: 'relocate',
        });
        current = victim;
        // the victim sat in one of ITS homes — try the other one next
        // (a blind toggle is wrong when the victim's origin hash differs)
        useH2 = h1(victim, m) === slot;
        if (guard >= maxOps) {
          push({
            narration: `Eviction cycle after ${guard} relocations — cuckoo needs a larger table (honest failure mode, no infinite loop).`,
            active: null, evicted: null, probePath: path, status: 'cycle',
          });
          break;
        }
      }
    }
  }

  const load = inserted / m;
  const hadCycle = steps.some((s) => s.status === 'cycle');
  push({
    narration: hadCycle
      ? `Finished with ${inserted}/${m} keys placed (load ${load.toFixed(2)}) — one or more inserts hit an eviction cycle; production systems resize the table on this honest failure mode.`
      : `Done: ${inserted}/${m} slots occupied (load ${load.toFixed(2)}, target ≤ ${loadFactor.toFixed(2)}).`,
    active: null, evicted: null, probePath: [], status: hadCycle ? 'cycle' : 'done',
  });
  return steps;
}

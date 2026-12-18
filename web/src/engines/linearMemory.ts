/**
 * LinearMemoryEngine — deterministic step traces for array memory labs.
 * Pure data in → Step[] out; zero DOM coupling (frontend architecture rule).
 */

export type MemKind =
  | 'init'
  | 'read'
  | 'append'
  | 'resize-begin'
  | 'resize-copy'
  | 'resize-done'
  | 'shift-write'
  | 'overwrite-bug'
  | 'done';

export interface MemStep {
  /** Cell values; length === capacity (0 means an empty slot). */
  cells: number[];
  /** Logical element count. */
  size: number;
  /** Allocated capacity (cells.length). */
  capacity: number;
  /** Indices emphasized this step. */
  hi: number[];
  kind: MemKind;
  /** aria-live narration of the step. */
  narration: string;
  /** Cumulative element copies performed so far (resize cost). */
  copies: number;
  /** Address shown for the primary index (byte address), when meaningful. */
  addrOf?: { index: number; addr: number };
}

export const ADDR_BASE = 0x1000;
export const ADDR_STRIDE = 4; // int32

export function addrOf(index: number): number {
  return ADDR_BASE + index * ADDR_STRIDE;
}

/** Geometric (doubling) growth append trace with exact copy accounting. */
export function appendTrace(values: number[]): MemStep[] {
  const steps: MemStep[] = [];
  let cells: number[] = [];
  let size = 0;
  let copies = 0;

  const snapshot = (hi: number[], kind: MemKind, narration: string, addrIndex?: number): MemStep => ({
    cells: [...cells],
    size,
    capacity: cells.length,
    hi,
    kind,
    narration,
    copies,
    ...(addrIndex !== undefined ? { addrOf: { index: addrIndex, addr: addrOf(addrIndex) } } : {}),
  });

  steps.push(snapshot([], 'init', 'Empty dynamic array: size = 0, capacity = 0.'));

  for (const v of values) {
    if (size === cells.length) {
      const newCap = cells.length === 0 ? 4 : cells.length * 2;
      steps.push(
        snapshot([], 'resize-begin', `Append ${v}: size == capacity (${cells.length}) — allocate capacity ${newCap}.`),
      );
      const grown = new Array<number>(newCap).fill(0);
      for (let i = 0; i < size; i++) {
        grown[i] = cells[i]!;
        copies++;
        steps.push({
          cells: [...grown],
          size,
          capacity: newCap,
          hi: [i],
          kind: 'resize-copy',
          narration: `Copy element ${i} (value ${cells[i]}) to the new buffer — copy ${copies} so far.`,
          copies,
          addrOf: { index: i, addr: addrOf(i) },
        });
      }
      cells = grown;
      steps.push(snapshot([], 'resize-done', `Resize complete: capacity ${newCap}, ${copies} total copies. Amortized cost stays O(1).`));
    }
    cells[size] = v;
    size++;
    steps.push(
      snapshot([size - 1], 'append', `Write ${v} at index ${size - 1} (addr ${hex(addrOf(size - 1))}).`, size - 1),
    );
  }

  steps.push(snapshot([], 'done', `All ${size} appends complete. ${copies} element copies total.`));
  return steps;
}

/**
 * Failure-mode trace (per ARRAY_MEMORY_LAB.md): inserting by shifting
 * LEFT-TO-RIGHT overwrites data that has not been read yet. The correct
 * insertion shift walks right-to-left from the tail down to the insert
 * index; the buggy ascending pass duplicates the pivot element across the
 * tail and destroys the elements it copied over.
 */
export function insertOverwriteFailureTrace(
  values: number[],
  index: number,
  value: number,
): MemStep[] {
  const steps: MemStep[] = [];
  const arr = [...values];
  let copies = 0;
  const snap = (hi: number[], kind: MemKind, narration: string): MemStep => ({
    cells: [...arr],
    size: arr.length,
    capacity: arr.length,
    hi,
    kind,
    narration,
    copies,
  });

  steps.push(snap([], 'init', `Insert ${value} at index ${index} of [${arr.join(', ')}] — reserve one slot.`));
  arr.push(0); // capacity grows by one for the insert
  const pos = Math.max(0, Math.min(index, values.length));

  // BUGGY: ascending (left-to-right) shift reads slots that were just written.
  for (let i = pos; i < arr.length - 1; i++) {
    arr[i + 1] = arr[i]!;
    copies++;
    steps.push(
      snap([i, i + 1], i === pos ? 'shift-write' : 'overwrite-bug',
        `BUGGY left-to-right: a[${i + 1}] = a[${i}] writes ${arr[i + 1]} over the unread a[${i + 1}] — the original successor is destroyed.`),
    );
  }
  arr[pos] = value;
  steps.push(
    snap([pos], 'shift-write', `Write ${value} at index ${pos}.`),
  );
  steps.push(
    snap([], 'done',
      `Buggy result [${arr.join(', ')}] — tail elements were clobbered. Repair: shift right-to-left, for (i = size-1; i >= index; i--) a[i+1] = a[i].`),
  );
  return steps;
}

function hex(n: number): string {
  return '0x' + n.toString(16).toUpperCase();
}

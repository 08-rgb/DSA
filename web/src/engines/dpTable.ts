/**
 * DPTableEngine — table-fill traces for dynamic programming labs
 * (Levenshtein edit distance as the canonical 2-D example). Pure, DOM-free.
 */

export interface DpStep {
  table: (number | null)[][];
  /** Cell being computed [row, col], null for init/done. */
  cell: [number, number] | null;
  /** Which subproblem source the arrow comes from: 0 diagonal, 1 up, 2 left, null. */
  from: 0 | 1 | 2 | null;
  phase: 'init' | 'fill' | 'done';
  narration: string;
  /** Running optimal value (final cell) once computed. */
  value: number | null;
}

export function editDistanceTrace(a: string, b: string): DpStep[] {
  const m = a.length;
  const n = b.length;
  const table: (number | null)[][] = Array.from({ length: m + 1 }, () => new Array<number | null>(n + 1).fill(null));
  const steps: DpStep[] = [];

  for (let i = 0; i <= m; i++) table[i]![0] = i;
  for (let j = 0; j <= n; j++) table[0]![j] = j;
  steps.push({
    table: clone(table), cell: null, from: null, phase: 'init',
    narration: `Base cases: deleting all ${m} chars of "${a || '∅'}" costs ${m}, all ${n} of "${b || '∅'}" costs ${n}.`,
    value: null,
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const diag = table[i - 1]![j - 1]! + cost;
      const up = table[i - 1]![j]! + 1;
      const left = table[i]![j - 1]! + 1;
      const best = Math.min(diag, up, left);
      const from: 0 | 1 | 2 = best === diag ? 0 : best === up ? 1 : 2;
      table[i]![j] = best;
      const op = cost === 0 ? `match "${a[i - 1]}"` : `mismatch "${a[i - 1]}" vs "${b[j - 1]}"`;
      const how = from === 0 ? 'diagonal (substitution/match)' : from === 1 ? 'up (delete a[i])' : 'left (insert b[j])';
      steps.push({
        table: clone(table), cell: [i, j], from, phase: 'fill',
        narration: `dp[${i}][${j}]: ${op} → take ${how} = ${best}.`,
        value: best,
      });
    }
  }

  steps.push({
    table: clone(table), cell: [m, n], from: null, phase: 'done',
    narration: `Optimal edit distance("${a || '∅'}", "${b || '∅'}") = ${table[m]![n]}. Backtrack from (${m}, ${n}) to read the script.`,
    value: table[m]![n]!,
  });
  return steps;
}

function clone(t: (number | null)[][]): (number | null)[][] {
  return t.map((row) => [...row]);
}

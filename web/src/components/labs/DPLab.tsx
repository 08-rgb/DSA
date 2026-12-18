import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { editDistanceTrace, type DpStep } from '../../engines/dpTable';

/**
 * DP table-fill lab (DPTableEngine): Levenshtein distance with cell-by-cell
 * narration and backtrace arrows (diagonal / up / left).
 */
export default function DPLab() {
  const [a, setA] = useState('kitten');
  const [b, setB] = useState('sitting');
  const [applied, setApplied] = useState({ a: 'kitten', b: 'sitting' });
  const [error, setError] = useState<string | null>(null);

  const steps = useMemo<DpStep[]>(() => editDistanceTrace(applied.a, applied.b), [applied]);

  const apply = () => {
    if (a.length > 16 || b.length > 16 || a.length === 0 || b.length === 0) {
      setError('Strings must be 1–16 characters (keeps the table readable).');
      return;
    }
    setError(null);
    setApplied({ a, b });
  };

  const last = steps[steps.length - 1]!;
  const table = last.table;
  const cell = 46;
  const width = Math.max(360, (table[0]?.length ?? 1) * cell + 90);
  const height = Math.max(160, table.length * cell + 60);

  return (
    <LabShell<DpStep>
      labId="viz-dp-table"
      title="DP Table Lab — Edit Distance (Levenshtein)"
      subtitle={`dp[i][j] = min(diag + cost, up + 1, left + 1) · "${applied.a}" → "${applied.b}"`}
      steps={steps}
      controls={
        <>
          <label className="meta" style={{ fontSize: '0.82rem' }}>
            a
            <input value={a} onChange={(e) => setA(e.target.value)} aria-label="First string"
              style={{ marginLeft: '0.4rem', padding: '0.35rem 0.6rem', fontFamily: 'var(--font-mono)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-cell)', background: 'var(--surface-canvas)', color: 'var(--ink-primary)', width: '8rem' }} />
          </label>
          <label className="meta" style={{ fontSize: '0.82rem' }}>
            b
            <input value={b} onChange={(e) => setB(e.target.value)} aria-label="Second string"
              style={{ marginLeft: '0.4rem', padding: '0.35rem 0.6rem', fontFamily: 'var(--font-mono)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-cell)', background: 'var(--surface-canvas)', color: 'var(--ink-primary)', width: '8rem' }} />
          </label>
          <button type="button" className="btn" onClick={apply}>Apply</button>
          {error && <span role="alert" className="badge err">{error}</span>}
        </>
      }
      render={(step) => (
        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width={width} role="img" aria-label={`DP table: ${step.narration}`}>
            {/* column headers = b chars */}
            {table[0]?.map((_, j) => (
              <text key={`c${j}`} x={80 + j * cell + cell / 2} y="22" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700" fill="var(--ink-secondary)">
                {j === 0 ? '∅' : applied.b[j - 1]}
              </text>
            ))}
            {table.map((row, i) => (
              <g key={i}>
                <text x="66" y={44 + i * cell + cell / 2 + 4} textAnchor="end" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700" fill="var(--ink-secondary)">
                  {i === 0 ? '∅' : applied.a[i - 1]}
                </text>
                {row.map((v, j) => {
                  const isActive = step.cell && step.cell[0] === i && step.cell[1] === j;
                  const isBase = i === 0 || j === 0;
                  const filled = v !== null;
                  return (
                    <g key={j}>
                      <rect
                        x={80 + j * cell} y={44 + i * cell} width={cell - 4} height={cell - 4} rx="5"
                        fill={isActive ? 'color-mix(in srgb, var(--focus-ring) 18%, var(--surface-card))' : filled ? (isBase ? 'var(--surface-subtle)' : 'var(--surface-card)') : 'var(--surface-canvas)'}
                        stroke={isActive ? 'var(--focus-ring)' : 'var(--border-subtle)'}
                        strokeWidth={isActive ? 3 : 1}
                        strokeDasharray={filled ? undefined : '4 3'}
                      />
                      {filled && (
                        <text
                          x={80 + j * cell + (cell - 4) / 2} y={44 + i * cell + (cell - 4) / 2 + 5}
                          textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fontWeight={isActive ? 800 : 500}
                          fill={isActive ? 'var(--focus-ring)' : isBase ? 'var(--ink-secondary)' : 'var(--ink-primary)'}
                        >
                          {v}
                        </text>
                      )}
                      {isActive && step.from !== null && (
                        <text
                          x={80 + j * cell + (cell - 4) / 2} y={44 + i * cell + (cell - 4) / 2 + 20}
                          textAnchor="middle" fontSize="9" fill="var(--focus-ring)"
                        >
                          {step.from === 0 ? '↖ diag' : step.from === 1 ? '↑ up' : '← left'}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        </div>
      )}
      footer={(i, total) =>
        i === total - 1 ? (
          <div className="callout ok" style={{ margin: '0.4rem 0' }}>
            <p className="meta" style={{ margin: 0 }}>
              Optimal edit distance = <strong>{last.value}</strong>. Each cell paid O(1) for a
              constant-size min of three subproblems — the whole table is O(|a|·|b|), and rolling
              rows drop space to O(min(|a|,|b|)).
            </p>
          </div>
        ) : null
      }
    />
  );
}

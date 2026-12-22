import { useMemo, useState } from 'react';
import { medianPartitionSteps, mergeSteps } from '../../engines/medianPartition';
import { Narration, TransportBar, useTransport } from './Transport';

const DEFAULT_A = [1, 3, 8, 9, 15];
const DEFAULT_B = [7, 11, 18, 19, 21, 25];
const MAX_N = 12;

function complexityOf(label: string): string | null {
  return label.match(/O\([^)]*\)(?:\s*\/\s*O\([^)]*\))?/)?.[0] ?? null;
}

function parseArray(raw: string, name: string): { values?: number[]; error?: string } {
  const text = raw.trim().replace(/^\[|\]$/g, '');
  if (!text) return { values: [], error: undefined };
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length > MAX_N) return { error: `${name}: at most ${MAX_N} values (got ${parts.length}).` };
  const values: number[] = [];
  for (const p of parts) {
    if (!/^-?\d+$/.test(p)) return { error: `${name}: “${p}” is not an integer.` };
    values.push(Number(p));
  }
  for (let i = 1; i < values.length; i++) {
    if (values[i]! < values[i - 1]!) {
      return { error: `${name} must stay sorted — ${values[i]} follows ${values[i - 1]}.` };
    }
  }
  return { values };
}

function fmt(x: number): string {
  if (x === Number.NEGATIVE_INFINITY) return '−∞';
  if (x === Number.POSITIVE_INFINITY) return '∞';
  return String(x);
}

/**
 * PROB-LC-0004 studio — side-by-side sorted arrays with animated partition
 * cuts (i, j), green/amber/red invariant checks, and the merge-vs-binary
 * complexity contrast.
 */
export default function MedianStudio({ approaches }: { approaches: string[] }) {
  const [open, setOpen] = useState(false);
  const [a, setA] = useState<number[]>(DEFAULT_A);
  const [b, setB] = useState<number[]>(DEFAULT_B);
  const [inputA, setInputA] = useState(JSON.stringify(DEFAULT_A));
  const [inputB, setInputB] = useState(JSON.stringify(DEFAULT_B));
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'merge' | 'binary'>('binary');

  const labels = approaches.length === 2 ? approaches : ['Merge O(m+n)', 'Binary Search on Partition O(log min(m,n))'];

  const trace = useMemo(
    () => (mode === 'merge' ? mergeSteps(a, b) : medianPartitionSteps(a, b)),
    [mode, a, b],
  );
  const transport = useTransport(trace.length);
  const step = trace[Math.min(transport.index, trace.length - 1)]!;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const ra = parseArray(inputA, 'Array A');
    if (ra.error) { setError(ra.error); return; }
    const rb = parseArray(inputB, 'Array B');
    if (rb.error) { setError(rb.error); return; }
    if ((ra.values?.length ?? 0) + (rb.values?.length ?? 0) === 0) {
      setError('Enter at least one value across the two arrays.');
      return;
    }
    setError(null);
    setA(ra.values!);
    setB(rb.values!);
  };

  const isMerge = mode === 'merge';
  const mergeStep = isMerge ? (step as ReturnType<typeof mergeSteps>[number]) : null;
  const partStep = !isMerge ? (step as ReturnType<typeof medianPartitionSteps>[number]) : null;

  const invariantClass = !partStep
    ? ''
    : partStep.status === 'found'
      ? 'ok'
      : partStep.status === 'adjust'
        ? 'bad'
        : 'warn';

  /* ---- geometry: two rows of cells, shared cell width ---- */
  const maxLen = Math.max(a.length, b.length, 1);
  const W = 660;
  const H = 240;
  const padX = 44;
  const stride = Math.min(52, (W - 2 * padX) / maxLen);
  const cellW = stride - 6;
  const rowAY = 56;
  const rowBY = 150;
  const cellH = 44;
  const cellX = (i: number) => padX + i * stride;
  const cutX = (idx: number) => padX + idx * stride - 3; // left edge of cell idx

  const renderRow = (arr: number[], y: number, label: string, cursor: number | null, cut: number | null, cutLabel: string) => (
    <g>
      <text x={padX - 14} y={y + cellH / 2 + 4} textAnchor="end" fontSize={13} fontWeight={750}
        fill="var(--ink-secondary)">{label}</text>
      {arr.map((v, i) => (
        <g key={i} data-cell={`${label}-${i}`}>
          <rect className={`cell${cursor === i ? ' cell-active' : ''}`}
            x={cellX(i)} y={y} width={cellW} height={cellH} rx={6} />
          <text x={cellX(i) + cellW / 2} y={y + cellH / 2 + 4.5} textAnchor="middle" fontSize={13}
            fontWeight={cursor === i ? 750 : 550} fill="var(--ink-primary)" style={{ pointerEvents: 'none' }}>
            {v}
          </text>
          <text x={cellX(i) + cellW / 2} y={y + cellH + 14} textAnchor="middle" fontSize={9.5}
            fill="var(--ink-secondary)" style={{ pointerEvents: 'none' }}>{i}</text>
        </g>
      ))}
      {cut !== null && cut >= 0 && cut <= arr.length && (
        <g data-cut={cutLabel}>
          <line className={`partition-line ${invariantClass}`}
            x1={cutX(cut)} y1={y - 10} x2={cutX(cut)} y2={y + cellH + 6} />
          <text x={cutX(cut)} y={y - 16} textAnchor="middle" fontSize={12} fontWeight={800}
            fill={invariantClass === 'ok' ? 'var(--status-success)' : invariantClass === 'bad' ? 'var(--status-error)' : 'var(--status-warning)'}>
            {cutLabel}
          </text>
        </g>
      )}
    </g>
  );

  return (
    <div className="studio" data-studio="median">
      {!open ? (
        <div className="studio-gate">
          <p className="meta" style={{ margin: '0 0 .6rem' }}>
            The partition canvas stays closed until you ask for it — try the hint ladder
            first, or jump straight in.
          </p>
          <button type="button" className="btn primary" data-open-studio onClick={() => setOpen(true)}>
            Open Interactive Visualizer
          </button>
        </div>
      ) : (
        <>
          <div className="studio-tabs" role="group" aria-label="Solution approach">
            {labels.map((label, i) => {
              const c = complexityOf(label);
              const name = c ? label.replace(c, '').trim().replace(/\s*[·\-–]\s*$/, '') : label;
              const active = (i === 0 && mode === 'merge') || (i === 1 && mode === 'binary');
              return (
                <button
                  key={label}
                  type="button"
                  className="studio-tab"
                  data-approach-tab={i}
                  aria-pressed={active}
                  onClick={() => setMode(i === 0 ? 'merge' : 'binary')}
                >
                  {name}
                  {c && <span className="badge" data-complexity>{c}</span>}
                </button>
              );
            })}
          </div>

          <div className="studio-grid">
            <div>
              <div className="studio-canvas" data-studio-canvas>
                <svg viewBox={`0 0 ${W} ${H}`} role="img"
                  aria-label={isMerge
                    ? `Merge walk — step ${transport.index + 1} of ${trace.length}.`
                    : `Binary partition — cut (i=${partStep?.i ?? 0}, j=${partStep?.j ?? 0}), step ${transport.index + 1} of ${trace.length}.`}>
                  {renderRow(a, rowAY, 'A',
                    isMerge ? mergeStep?.ia ?? null : partStep?.i ?? null,
                    isMerge ? null : partStep?.i ?? null, 'i')}
                  {renderRow(b, rowBY, 'B',
                    isMerge ? mergeStep?.ib ?? null : (partStep ? partStep.j - 1 : null),
                    isMerge ? null : partStep?.j ?? null, 'j')}

                  {isMerge && mergeStep && (
                    <g data-merged-strip>
                      <text x={padX} y={rowBY + cellH + 44} fontSize={11.5} fontWeight={700}
                        fill="var(--ink-secondary)">merged:</text>
                      {mergeStep.merged.map((v, i) => (
                        <g key={i}>
                          <rect className="cell cell-merged" x={padX + i * stride} y={rowBY + cellH + 52}
                            width={cellW} height={30} rx={5} />
                          <text x={padX + i * stride + cellW / 2} y={rowBY + cellH + 71.5}
                            textAnchor="middle" fontSize={12} fill="var(--ink-primary)"
                            style={{ pointerEvents: 'none' }}>{v}</text>
                        </g>
                      ))}
                    </g>
                  )}

                  {!isMerge && partStep && (
                    <g data-invariant>
                      <rect className={`invariant-chip ${invariantClass}`}
                        x={padX} y={H - 44} width={W - 2 * padX} height={32} rx={8} />
                      <text x={padX + 12} y={H - 23} fontSize={12.5} fontWeight={650}
                        fill="var(--ink-primary)" style={{ pointerEvents: 'none' }}>
                        {partStep.status === 'found'
                          ? `max(left) = ${fmt(partStep.leftMax)} ≤ min(right) = ${fmt(partStep.rightMin)} ✓ balanced`
                          : partStep.status === 'adjust'
                            ? `✗ ${partStep.violations.join(' · ')}`
                            : `checking cut (i=${partStep.i}, j=${partStep.j})…`}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <Narration text={step.narration} />
              <TransportBar
                index={transport.index} total={transport.total} playing={transport.playing}
                atStart={transport.atStart} onBack={transport.back} onToggle={transport.toggle}
                onForward={transport.forward} onReset={transport.reset}
              />
            </div>

            <div>
              <form className="studio-field" onSubmit={submit} noValidate>
                <label className="meta" htmlFor="median-a">Sorted array A (≤ {MAX_N} ints)</label>
                <input id="median-a" data-median-a value={inputA} onChange={(e) => setInputA(e.target.value)}
                  aria-invalid={error ? 'true' : undefined} spellCheck={false} />
                <label className="meta" htmlFor="median-b" style={{ marginTop: '.5rem' }}>Sorted array B</label>
                <input id="median-b" data-median-b value={inputB} onChange={(e) => setInputB(e.target.value)}
                  aria-invalid={error ? 'true' : undefined} spellCheck={false} />
                <div className="btn-row" style={{ marginTop: '.5rem' }}>
                  <button type="submit" className="btn">Apply</button>
                  <button type="button" className="btn" data-median-reset
                    onClick={() => {
                      setInputA(JSON.stringify(DEFAULT_A)); setInputB(JSON.stringify(DEFAULT_B));
                      setA(DEFAULT_A); setB(DEFAULT_B); setError(null);
                    }}>
                    Default fixture
                  </button>
                </div>
                {error && <p className="studio-error" role="alert" data-input-error>{error}</p>}
              </form>

              <h3 className="studio-subhead">Complexity contrast</h3>
              <table className="mini-table" data-complexity-table>
                <tbody>
                  <tr className={mode === 'merge' ? 'row-active' : undefined}>
                    <th scope="row">Merge</th><td><code>O(m+n)</code> time · <code>O(m+n)</code> space</td>
                  </tr>
                  <tr className={mode === 'binary' ? 'row-active' : undefined}>
                    <th scope="row">Binary partition</th><td><code>O(log min(m,n))</code> time · <code>O(1)</code> space</td>
                  </tr>
                </tbody>
              </table>
              <p className="meta" style={{ marginTop: '.5rem' }}>
                The invariant <code>max(left) ≤ min(right)</code> is checked at every probe —
                green when balanced, red with the exact violation when the cut must move.
              </p>
              <p className="meta">
                <span className="badge" data-status="verified_executed">Verified Code</span>{' '}
                both approaches tested locally (even/odd totals, empty side, duplicates,
                fuzz equivalence) in <code>web/tests/flagship-problems.test.ts</code>.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

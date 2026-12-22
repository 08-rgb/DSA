import { useMemo, useState } from 'react';
import { cyclicSteps, setSteps } from '../../engines/firstMissingPositive';
import { Narration, TransportBar, useTransport } from './Transport';

const DEFAULT_ARR = [3, 4, -1, 1];
const MAX_N = 16;

function complexityOf(label: string): string | null {
  return label.match(/O\([^)]*\)(?:\s*\/\s*O\([^)]*\))?/)?.[0] ?? null;
}

function parseArr(raw: string): { values?: number[]; error?: string } {
  const text = raw.trim().replace(/^\[|\]$/g, '');
  if (!text) return { values: [] };
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length > MAX_N) return { error: `At most ${MAX_N} values (got ${parts.length}).` };
  const values: number[] = [];
  for (const p of parts) {
    if (!/^-?\d+$/.test(p)) return { error: `“${p}” is not an integer.` };
    const v = Number(p);
    if (v < -99 || v > 99) return { error: `Value ${v} out of bounds (−99…99).` };
    values.push(v);
  }
  return { values };
}

/**
 * PROB-LC-0041 studio — in-place cyclic placement: valid window [1..n],
 * out-of-range/duplicate ignores, and animated swap arcs x → index x−1,
 * contrasted with the hash-set baseline.
 */
export default function FirstMissingPositiveStudio({ approaches }: { approaches: string[] }) {
  const [open, setOpen] = useState(false);
  const [arr, setArr] = useState<number[]>(DEFAULT_ARR);
  const [input, setInput] = useState(JSON.stringify(DEFAULT_ARR));
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'set' | 'cyclic'>('cyclic');

  const labels = approaches.length === 2 ? approaches : ['Hash Set O(n)/O(n)', 'In-Place Cyclic Placement O(n)/O(1)'];

  const trace = useMemo(
    () => (mode === 'set' ? setSteps(arr) : cyclicSteps(arr)),
    [mode, arr],
  );
  const transport = useTransport(trace.length);
  const step = trace[Math.min(transport.index, trace.length - 1)]!;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseArr(input);
    if (res.error) { setError(res.error); return; }
    setError(null);
    setArr(res.values!);
  };

  const n = arr.length;
  const W = 660;
  const H = 250;
  const padX = 30;
  const stride = Math.min(56, (W - 2 * padX) / Math.max(n, 1));
  const cellW = stride - 8;
  const cellY = 96;
  const cellH = 46;
  const cellX = (i: number) => padX + i * stride;
  const center = (i: number) => cellX(i) + cellW / 2;
  const isCyclic = mode === 'cyclic';

  return (
    <div className="studio" data-studio="first-missing">
      {!open ? (
        <div className="studio-gate">
          <p className="meta" style={{ margin: '0 0 .6rem' }}>
            The swap-arc canvas stays closed until you ask for it — try the hint ladder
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
              const active = (i === 0 && mode === 'set') || (i === 1 && mode === 'cyclic');
              return (
                <button
                  key={label}
                  type="button"
                  className="studio-tab"
                  data-approach-tab={i}
                  aria-pressed={active}
                  onClick={() => setMode(i === 0 ? 'set' : 'cyclic')}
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
                  aria-label={`${isCyclic ? 'Cyclic placement' : 'Hash-set baseline'} — step ${transport.index + 1} of ${trace.length}, array [${arr.join(', ')}].`}>
                  {/* valid window [1..n] band */}
                  {n > 0 && (
                    <g data-valid-window>
                      <rect x={cellX(0) - 6} y={cellY - 30} width={n * stride} height={cellH + 38} rx={10}
                        fill="color-mix(in srgb, var(--status-success) 8%, transparent)"
                        stroke="var(--status-success)" strokeDasharray="5 4" strokeWidth={1.2} opacity={0.9} />
                      <text x={cellX(0)} y={cellY - 36} fontSize={11} fontWeight={700}
                        fill="var(--success-text)">valid slots for values 1…{n}</text>
                    </g>
                  )}

                  {/* swap arc */}
                  {isCyclic && step.swap && (
                    <g data-swap-arc>
                      <path
                        className="swap-arc"
                        d={`M ${center(step.swap.from)} ${cellY - 6}
                            C ${center(step.swap.from)} ${cellY - 52}, ${center(step.swap.to)} ${cellY - 52}, ${center(step.swap.to)} ${cellY - 8}`}
                        markerEnd="url(#fmp-arrow)"
                      />
                      <text x={(center(step.swap.from) + center(step.swap.to)) / 2} y={cellY - 56}
                        textAnchor="middle" fontSize={11} fontWeight={750} fill="var(--accent, var(--focus-ring))">
                        swap
                      </text>
                    </g>
                  )}

                  {arr.map((v, i) => {
                    const active = step.i === i && step.note !== 'answer';
                    const inRange = v >= 1 && v <= n;
                    const ignored = isCyclic && (step.note === 'ignored' || step.note === 'dup') && active;
                    const placed = isCyclic && step.note === 'placed' && active;
                    const setHas = !isCyclic && (step.note === 'added' || step.note === 'dup' || step.note === 'probe');
                    return (
                      <g key={i} data-cell-index={i} data-value={v}>
                        <rect className={`cell${active ? ' cell-active' : ''}${ignored ? ' cell-ignored' : ''}${placed ? ' cell-placed' : ''}`}
                          x={cellX(i)} y={cellY} width={cellW} height={cellH} rx={7} />
                        <text x={center(i)} y={cellY + cellH / 2 + 5} textAnchor="middle" fontSize={14}
                          fontWeight={active ? 800 : 600} fill="var(--ink-primary)" style={{ pointerEvents: 'none' }}>
                          {v}
                        </text>
                        <text x={center(i)} y={cellY + cellH + 16} textAnchor="middle" fontSize={10}
                          fill="var(--ink-secondary)" style={{ pointerEvents: 'none' }}>idx {i}</text>
                        {active && (
                          <text x={center(i)} y={cellY + cellH + 34} textAnchor="middle" fontSize={11} fontWeight={750}
                            fill={ignored ? 'var(--warning-text)' : placed ? 'var(--success-text)' : 'var(--focus-ring)'}>
                            {isCyclic
                              ? step.note === 'swap' ? '→ home' : step.note === 'placed' ? 'home ✓' : step.note === 'ignored' ? 'out of range' : step.note === 'dup' ? 'duplicate' : ''
                              : setHas ? (step.note === 'probe' ? `probe ${v}` : `+ ${v}`) : ''}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* hash-set readout for the baseline */}
                  {!isCyclic && (
                    <g data-set-readout>
                      <text x={padX} y={H - 26} fontSize={11.5} fontWeight={700} fill="var(--ink-secondary)">
                        set contents after insert pass:
                      </text>
                      <text x={padX + 208} y={H - 26} fontSize={12} fill="var(--ink-primary)"
                        style={{ fontFamily: 'monospace' }}>
                        {'{'}{[...new Set(arr)].sort((x, y) => x - y).join(', ')}{'}'}
                      </text>
                    </g>
                  )}

                  {step.answer !== undefined && (
                    <text x={W - padX} y={40} textAnchor="end" fontSize={17} fontWeight={800}
                      fill="var(--success-text)" data-answer>
                      answer = {step.answer}
                    </text>
                  )}
                  <defs>
                    <marker id="fmp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7"
                      orient="auto-start-reverse">
                      <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--accent, var(--focus-ring))" />
                    </marker>
                  </defs>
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
                <label className="meta" htmlFor="fmp-input">Array (ints, ≤ {MAX_N} values)</label>
                <input id="fmp-input" data-fmp-input value={input} onChange={(e) => setInput(e.target.value)}
                  aria-invalid={error ? 'true' : undefined} spellCheck={false} />
                <div className="btn-row" style={{ marginTop: '.4rem' }}>
                  <button type="submit" className="btn">Apply</button>
                  <button type="button" className="btn" data-fmp-reset
                    onClick={() => { setInput(JSON.stringify(DEFAULT_ARR)); setArr(DEFAULT_ARR); setError(null); }}>
                    Default fixture
                  </button>
                </div>
                {error && <p className="studio-error" role="alert" data-input-error>{error}</p>}
              </form>

              <h3 className="studio-subhead">Space/time contrast</h3>
              <table className="mini-table" data-complexity-table>
                <tbody>
                  <tr className={mode === 'set' ? 'row-active' : undefined}>
                    <th scope="row">Hash set</th><td><code>O(n)</code> time · <code>O(n)</code> space</td>
                  </tr>
                  <tr className={mode === 'cyclic' ? 'row-active' : undefined}>
                    <th scope="row">Cyclic placement</th><td><code>O(n)</code> time · <code>O(1)</code> space</td>
                  </tr>
                </tbody>
              </table>
              <p className="meta" style={{ marginTop: '.5rem' }}>
                Invariant: value <code>x</code> lives at index <code>x−1</code> whenever
                1 ≤ x ≤ n — out-of-range values and duplicates never move.
              </p>
              <p className="meta">
                <span className="badge" data-status="verified_executed">Verified Code</span>{' '}
                both approaches tested locally (negatives, duplicates, already-1…n, empty,
                fuzz equivalence) in <code>web/tests/flagship-problems.test.ts</code>.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

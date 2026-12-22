import { useMemo, useState } from 'react';
import { waterTrace, type WaterApproach } from '../../engines/rainWater';
import { Narration, TransportBar, useTransport } from './Transport';

const KEYS: WaterApproach[] = ['brute', 'prefix', 'stack', 'two'];
const DEFAULT_HEIGHTS = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];
const MAX_N = 24;
const MAX_H = 15;

/** Complexity badge parsed verbatim from the registry approach label. */
function complexityOf(label: string): string | null {
  return label.match(/O\([^)]*\)(?:\s*\/\s*O\([^)]*\))?/)?.[0] ?? null;
}

function parseHeights(raw: string): { heights?: number[]; error?: string } {
  const text = raw.trim().replace(/^\[|\]$/g, '');
  if (!text) return { error: 'Enter at least one bar height, e.g. [0,1,0,2].' };
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length > MAX_N) return { error: `At most ${MAX_N} bars (got ${parts.length}).` };
  const heights: number[] = [];
  for (const p of parts) {
    if (!/^-?\d+$/.test(p)) return { error: `“${p}” is not an integer — heights are whole numbers 0–${MAX_H}.` };
    const v = Number(p);
    if (v < 0 || v > MAX_H) return { error: `Height ${v} out of bounds — use integers 0–${MAX_H}.` };
    heights.push(v);
  }
  if (heights.length === 0) return { error: 'Enter at least one bar height.' };
  return { heights };
}

/**
 * PROB-LC-0042 studio — editable elevation bars, live water fill, four
 * approach tabs that actually animate their own state (pointers, prefix
 * arrays, stack), watch table, and honest Verified-Code provenance.
 */
export default function RainWaterStudio({ approaches }: { approaches: string[] }) {
  const [open, setOpen] = useState(false);
  const [heights, setHeights] = useState<number[]>(DEFAULT_HEIGHTS);
  const [input, setInput] = useState(JSON.stringify(DEFAULT_HEIGHTS));
  const [error, setError] = useState<string | null>(null);
  const [approachIdx, setApproachIdx] = useState(0);

  const labels = approaches.length === 4 ? approaches : [
    'Brute Force O(n^2)',
    'Prefix/Suffix Max O(n)/O(n)',
    'Monotonic Stack O(n)/O(n)',
    'Two Pointers O(n)/O(1)',
  ];

  const trace = useMemo(
    () => waterTrace(KEYS[approachIdx] ?? 'brute', heights),
    [approachIdx, heights],
  );
  const transport = useTransport(trace.length);
  const step = trace[Math.min(transport.index, trace.length - 1)]!;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseHeights(input);
    if (res.error) {
      setError(res.error); // role="alert" — prior valid heights stay on the canvas
      return;
    }
    setError(null);
    setHeights(res.heights!);
  };

  /* ---- geometry ---- */
  const n = heights.length;
  const W = 660;
  const H = 300;
  const padX = 26;
  const baseY = H - 46;
  const topY = 24;
  const unit = (baseY - topY) / (MAX_H + 1);
  const barW = Math.min(46, (W - 2 * padX) / n - 4);
  const stride = (W - 2 * padX) / n;
  const barX = (i: number) => padX + i * stride + (stride - barW) / 2;

  return (
    <div className="studio" data-studio="rain-water">
      {!open ? (
        <div className="studio-gate">
          <p className="meta" style={{ margin: '0 0 .6rem' }}>
            The step-through canvas stays closed until you ask for it — work the hint ladder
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
              return (
                <button
                  key={label}
                  type="button"
                  className="studio-tab"
                  data-approach-tab={i}
                  aria-pressed={approachIdx === i}
                  onClick={() => setApproachIdx(i)}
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
                  aria-label={`Elevation bars with trapped water — step ${transport.index + 1} of ${trace.length}, ${n} bars, total ${step.total} units.`}>
                  {/* ground line */}
                  <line x1={padX - 8} y1={baseY} x2={W - padX + 8} y2={baseY}
                    stroke="var(--border-subtle)" strokeWidth={1.5} />
                  {heights.map((h, i) => {
                    const x = barX(i);
                    const barH = h * unit;
                    const w = step.water[i] ?? 0;
                    const waterH = w * unit;
                    const active = step.active?.includes(i);
                    const pointerL = step.pointers?.left === i;
                    const pointerR = step.pointers?.right === i;
                    return (
                      <g key={i} data-bar={i} data-water={w}>
                        {waterH > 0 && (
                          <rect className="water-fill" x={x} y={baseY - barH - waterH}
                            width={barW} height={waterH} data-water-fill={i} />
                        )}
                        <rect className={`bar${active ? ' bar-active' : ''}`}
                          x={x} y={baseY - barH} width={barW} height={Math.max(barH, 1.5)}
                          data-bar-rect={i} />
                        {(pointerL || pointerR) && (
                          <text x={x + barW / 2} y={baseY + 16} textAnchor="middle" fontSize={12} fontWeight={750}
                            fill="var(--focus-ring)" data-pointer={pointerL ? 'left' : 'right'}>
                            {pointerL ? 'L' : 'R'}
                          </text>
                        )}
                        <text x={x + barW / 2} y={baseY + 32} textAnchor="middle" fontSize={10}
                          fill="var(--ink-secondary)" style={{ pointerEvents: 'none' }}>
                          {h}
                        </text>
                      </g>
                    );
                  })}
                  <text x={W - padX} y={topY - 6} textAnchor="end" fontSize={12} fontWeight={700}
                    fill="var(--ink-primary)" data-total>
                    total water: {step.total}
                  </text>
                </svg>
              </div>

              <Narration text={step.narration} />
              <TransportBar
                index={transport.index} total={transport.total} playing={transport.playing}
                atStart={transport.atStart} onBack={transport.back} onToggle={transport.toggle}
                onForward={transport.forward} onReset={transport.reset}
              />

              {(step.prefix || step.suffix || step.stack) && (
                <div className="studio-state" data-studio-state>
                  {step.prefix && (
                    <p className="mono-line">
                      <span className="meta">prefix:</span>{' '}
                      {step.prefix.map((v, i) => (
                        <span key={i} className="state-cell" data-prefix={i}>{v ?? '·'}</span>
                      ))}
                    </p>
                  )}
                  {step.suffix && (
                    <p className="mono-line">
                      <span className="meta">suffix:</span>{' '}
                      {step.suffix.map((v, i) => (
                        <span key={i} className="state-cell" data-suffix={i}>{v ?? '·'}</span>
                      ))}
                    </p>
                  )}
                  {step.stack && (
                    <p className="mono-line">
                      <span className="meta">stack (bottom → top):</span>{' '}
                      {step.stack.length === 0
                        ? <span className="state-cell">empty</span>
                        : step.stack.map((v, i) => (
                          <span key={`${v}-${i}`} className="state-cell" data-stack-cell>{v}</span>
                        ))}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <form className="studio-field" onSubmit={submit} noValidate>
                <label className="meta" htmlFor="rain-input">
                  Heights (ints 0–{MAX_H}, ≤ {MAX_N} bars)
                </label>
                <input
                  id="rain-input" data-heights-input value={input}
                  onChange={(e) => setInput(e.target.value)}
                  aria-invalid={error ? 'true' : undefined}
                  aria-describedby={error ? 'rain-error' : undefined}
                  spellCheck={false}
                />
                <div className="btn-row" style={{ marginTop: '.4rem' }}>
                  <button type="submit" className="btn">Apply</button>
                  <button type="button" className="btn" data-heights-reset
                    onClick={() => { setInput(JSON.stringify(DEFAULT_HEIGHTS)); setHeights(DEFAULT_HEIGHTS); setError(null); }}>
                    Default fixture
                  </button>
                </div>
                {error && (
                  <p className="studio-error" id="rain-error" role="alert" data-input-error>
                    {error}
                  </p>
                )}
              </form>

              <h3 className="studio-subhead">Watch table</h3>
              <div className="watch-scroll" tabIndex={0} role="region" aria-label="Step watch table">
                <table className="watch-table" data-watch-table>
                  <thead>
                    <tr><th>#</th><th>Action</th><th>Δ</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {trace.map((s, i) => (
                      <tr key={i} aria-current={i === transport.index ? 'step' : undefined}
                        data-watch-row={i} onClick={() => transport.setIndex(i)}
                        style={{ cursor: 'pointer' }}>
                        <td>{i + 1}</td>
                        <td>{s.narration}</td>
                        <td>{s.delta || '—'}</td>
                        <td>{s.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="meta" style={{ marginTop: '.6rem' }}>
                <span className="badge" data-status="verified_executed">Verified Code</span>{' '}
                implementations tested locally in{' '}
                <code>web/tests/flagship-problems.test.ts</code> (all four approaches proven
                equivalent, incl. fuzz fixtures) — no external judge verdict implied.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

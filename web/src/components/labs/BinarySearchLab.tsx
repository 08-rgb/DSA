import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { binarySearchTrace, buggyBinarySearchTrace, optimalComparisons, type BsStep } from '../../engines/binarySearch';

const DEFAULT_ARRAY = [4, 12, 19, 25, 36, 48, 59, 72, 84, 96];

/**
 * Guided Discovery lab for binary search (VIZ-BSEARCH-DISCOVERY-001):
 * prediction-before-reveal gate, step trace with interval highlight, and the
 * missing-+1 failure mode with cycle detection (maxSteps = 50).
 */
export default function BinarySearchLab() {
  const [arrayText, setArrayText] = useState(DEFAULT_ARRAY.join(', '));
  const [target, setTarget] = useState(72);
  const [applied, setApplied] = useState<{ arr: number[]; target: number }>({ arr: DEFAULT_ARRAY, target: 72 });
  const [failure, setFailure] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const arr = applied.arr;
  const steps = useMemo<BsStep[]>(
    () => (failure ? buggyBinarySearchTrace(arr, applied.target) : binarySearchTrace(arr, applied.target)),
    [arr, applied.target, failure],
  );

  const apply = () => {
    const nums = arrayText.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n));
    if (nums.length < 1 || nums.length > 64) {
      setError('Enter 1–64 numbers (lab limit N ≤ 64).');
      return;
    }
    const sorted = [...nums].sort((a, b) => a - b);
    if (sorted.join(',') !== nums.join(',')) {
      setError('Binary search needs a sorted array — apply will sort it for you.');
      setApplied({ arr: sorted, target: Number(target) || sorted[0]! });
      setArrayText(sorted.join(', '));
      setPrediction(null);
      setRevealed(false);
      return;
    }
    setError(null);
    setApplied({ arr: nums, target: Number(target) || nums[0]! });
    setPrediction(null);
    setRevealed(false);
  };

  const compsUsed = steps.filter((s) => s.cmp !== null).length;
  const found = steps.some((s) => s.found);
  const looped = steps.some((s) => s.loopDetected);
  const optimal = optimalComparisons(arr.length);

  const cellW = Math.min(64, Math.max(34, Math.floor(760 / arr.length)));
  const width = Math.max(420, arr.length * cellW + 60);
  const last = steps[steps.length - 1]!;

  return (
    <LabShell<BsStep>
      labId="viz-bsearch-discovery"
      title="Binary Search — Guided Discovery"
      subtitle={`sorted array · target ${applied.target} · optimal bound ⌈log₂(n+1)⌉ = ${optimal}`}
      steps={steps}
      controls={
        <>
          <label className="meta" style={{ fontSize: '0.82rem' }}>
            Array
            <input
              type="text" value={arrayText} onChange={(e) => setArrayText(e.target.value)}
              aria-label="Sorted array values"
              style={{ marginLeft: '0.4rem', padding: '0.35rem 0.6rem', fontFamily: 'var(--font-mono)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-cell)', background: 'var(--surface-canvas)', color: 'var(--ink-primary)', width: '15rem' }}
            />
          </label>
          <label className="meta" style={{ fontSize: '0.82rem' }}>
            Target
            <input
              type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))}
              aria-label="Search target"
              style={{ marginLeft: '0.4rem', padding: '0.35rem 0.5rem', width: '5.5rem', fontFamily: 'var(--font-mono)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-cell)', background: 'var(--surface-canvas)', color: 'var(--ink-primary)' }}
            />
          </label>
          <button type="button" className="btn" onClick={apply}>Apply</button>
          <button type="button" className="chip" aria-pressed={failure} onClick={() => { setFailure((v) => !v); setPrediction(null); setRevealed(false); }}>
            Failure mode {failure ? 'ON' : 'off'}
          </button>
          {error && <span role="alert" className="badge warn">{error}</span>}
        </>
      }
      render={(step) => (
        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} 150`} width={width} role="img" aria-label={`Search interval visualization: ${step.narration}`}>
            {arr.map((v, i) => {
              const inInterval = i >= step.lo && i < step.hi;
              const isMid = step.mid === i;
              const isFound = step.found && isMid;
              const gone = !inInterval;
              return (
                <g key={i} transform={`translate(${30 + i * cellW}, 34)`}>
                  <rect
                    width={cellW - 6} height="44" rx="5"
                    fill={isFound ? 'color-mix(in srgb, var(--status-success) 20%, var(--surface-card))' : isMid ? 'color-mix(in srgb, var(--focus-ring) 16%, var(--surface-card))' : gone ? 'var(--surface-canvas)' : 'var(--surface-subtle)'}
                    stroke={isFound ? 'var(--status-success)' : isMid ? 'var(--focus-ring)' : 'var(--border-subtle)'}
                    strokeWidth={isMid || isFound ? 3 : 1.5}
                    opacity={gone ? 0.35 : 1}
                  />
                  <text x={(cellW - 6) / 2} y="28" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700" fill="var(--ink-primary)" opacity={gone ? 0.4 : 1}>
                    {v}
                  </text>
                  <text x={(cellW - 6) / 2} y="58" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-secondary)">
                    {i}
                  </text>
                  {isMid && (
                    <text x={(cellW - 6) / 2} y="-8" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--focus-ring)">
                      mid ▼
                    </text>
                  )}
                </g>
              );
            })}
            {/* interval bracket */}
            {step.mid !== null && step.lo < step.hi && (
              <g>
                <line x1={30 + step.lo * cellW} y1="112" x2={30 + step.hi * cellW - 6} y2="112" stroke="var(--focus-ring)" strokeWidth="3" />
                <text x={30 + ((step.lo + step.hi) / 2) * cellW} y="130" textAnchor="middle" fontSize="11" fill="var(--focus-ring)" fontWeight="600" fontFamily="var(--font-mono)">
                  [{step.lo}, {step.hi}) · {step.remaining} left
                </text>
              </g>
            )}
            {step.loopDetected && (
              <text x="30" y="146" fontSize="12" fontWeight="700" fill="var(--status-error)">
                ⚠ Loop detected / invariant violated — see repair below.
              </text>
            )}
          </svg>
        </div>
      )}
      footer={(i, total) => (
        <div>
          {/* Prediction-before-reveal gate */}
          {!revealed && !failure && (
            <div className="callout" style={{ margin: '0.4rem 0' }}>
              <h4>Predict before you reveal</h4>
              <p className="meta" style={{ margin: '0.3rem 0 0.6rem' }}>
                How many comparisons does optimal binary search need on {arr.length} elements (worst case)?
              </p>
              <div className="btn-row">
                {[optimal - 1, optimal, optimal + 1].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="chip"
                    aria-pressed={prediction === n}
                    onClick={() => { setPrediction(n); setRevealed(true); }}
                  >
                    {n} comparisons
                  </button>
                ))}
              </div>
            </div>
          )}
          {revealed && prediction !== null && (
            <div className={`callout ${prediction === compsUsed || (!found && prediction === optimal) ? 'ok' : 'warn'}`} style={{ margin: '0.4rem 0' }}>
              <p className="meta" style={{ margin: 0 }}>
                You predicted <strong>{prediction}</strong>; this trace used{' '}
                <strong>{compsUsed}</strong> comparison{compsUsed === 1 ? '' : 's'}
                {found ? ` and found ${applied.target}` : found ? '' : ' (target absent)'}.
                Worst-case bound ⌈log₂({arr.length}+1)⌉ = {optimal} — halving is why search feels logarithmic.
              </p>
            </div>
          )}
          {i === total - 1 && !failure && (
            <div className="callout ok" style={{ margin: '0.4rem 0' }}>
              <p className="meta" style={{ margin: 0 }}>
                {found ? `Found in ${compsUsed} comparisons.` : 'Interval empty — target absent, and the invariant proves nothing was skipped.'}
                {' '}Remaining space after the last step: {last.remaining} candidate(s).
              </p>
            </div>
          )}
          {failure && i === total - 1 && (
            <div className="callout warn" role="alert" style={{ margin: '0.4rem 0' }}>
              <h4>{looped ? 'Loop detected / invariant violated' : 'Trace finished'}</h4>
              <p className="meta" style={{ margin: '0.3rem 0 0' }}>
                {looped
                  ? 'The buggy update (lo = mid, missing +1) revisited an identical interval. Repair: lo = mid + 1 — or keep the half-open invariant and set hi = mid when the probe is too large.'
                  : last.narration}
              </p>
            </div>
          )}
        </div>
      )}
    />
  );
}

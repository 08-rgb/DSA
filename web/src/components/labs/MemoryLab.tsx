import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { appendTrace, insertOverwriteFailureTrace, addrOf, ADDR_BASE, ADDR_STRIDE, type MemStep } from '../../engines/linearMemory';

const DEFAULT_VALUES = [12, 25, 36, 72, 84, 96, 42];

/**
 * Array Byte-Address & Cache-Line Lab (VIZ-ARRAY-MEMORY-001, LinearMemoryEngine)
 * — append/resize trace with exact copy accounting, address formula, and the
 * left-to-right insert overwrite failure mode from ARRAY_MEMORY_LAB.md.
 */
export default function MemoryLab() {
  const [failureMode, setFailureMode] = useState(false);
  const [input, setInput] = useState(DEFAULT_VALUES.join(', '));
  const [applied, setApplied] = useState(DEFAULT_VALUES);
  const [error, setError] = useState<string | null>(null);

  const steps = useMemo<MemStep[]>(
    () => (failureMode
      ? insertOverwriteFailureTrace(applied, 1, 9)
      : appendTrace(applied)),
    [failureMode, applied],
  );

  const apply = () => {
    const parts = input.split(',').map((s) => s.trim()).filter(Boolean);
    const nums = parts.map((p) => Number(p));
    if (nums.length === 0 || nums.length > 16 || nums.some((n) => !Number.isFinite(n))) {
      setError('Enter 1–16 comma-separated numbers (lab limit N ≤ 64 cells).');
      return;
    }
    setError(null);
    setApplied(nums);
  };

  const cellW = 74;
  // Width must cover the WIDEST step — traces grow (append/resize), and a
  // first-step width clipped cell i=7 at 1280px. Cells stay ≤16 (registry max).
  const maxCells = Math.max(8, ...steps.map((s) => s.cells.length));
  const width = Math.max(420, maxCells * cellW + 90);

  return (
    <LabShell<MemStep>
      labId="viz-array-memory"
      title={failureMode ? 'Insert — Failure Mode: left-to-right overwrite' : 'Array Byte-Address & Append/Resize Lab'}
      subtitle={`stride ${ADDR_STRIDE} B · base 0x${ADDR_BASE.toString(16).toUpperCase()} · addr(A[i]) = base + i × stride`}
      steps={steps}
      controls={
        <>
          <label className="meta" style={{ fontSize: '0.82rem' }}>
            Values
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && apply()}
              aria-label="Comma-separated array values"
              style={{
                marginLeft: '0.4rem', padding: '0.35rem 0.6rem', fontFamily: 'var(--font-mono)',
                border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-cell)',
                background: 'var(--surface-canvas)', color: 'var(--ink-primary)', width: '15rem',
              }}
            />
          </label>
          <button type="button" className="btn" onClick={apply}>Apply</button>
          <button
            type="button"
            className="chip"
            aria-pressed={failureMode}
            onClick={() => setFailureMode((v) => !v)}
            title="Run the buggy ascending shift and watch data get clobbered"
          >
            Failure mode {failureMode ? 'ON' : 'off'}
          </button>
          {error && <span role="alert" className="badge err">{error}</span>}
        </>
      }
      render={(step) => (
        <div style={{ overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} 190`} width={width} role="img" aria-label={`Memory cells: ${step.narration}`}>
            <text x="8" y="16" fontSize="11" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
              {failureMode ? `size=${step.size} · buggy insert shift` : `size=${step.size} · capacity=${step.capacity} · copies=${step.copies}`}
            </text>
            {step.cells.map((v, i) => {
              const isHi = step.hi.includes(i);
              const inSize = i < step.size;
              const isNew = isHi && step.kind === 'append';
              const isBug = isHi && step.kind === 'overwrite-bug';
              return (
                <g key={i} transform={`translate(${44 + i * cellW}, 44)`}>
                  <rect
                    width={cellW - 8} height="52" rx="6"
                    fill={isBug ? 'color-mix(in srgb, var(--status-error) 14%, var(--surface-card))' : isNew ? 'color-mix(in srgb, var(--status-success) 14%, var(--surface-card))' : inSize ? 'var(--surface-subtle)' : 'var(--surface-canvas)'}
                    stroke={isBug ? 'var(--status-error)' : isNew ? 'var(--status-success)' : isHi ? 'var(--focus-ring)' : 'var(--border-subtle)'}
                    strokeWidth={isHi ? 3 : 1.5}
                    strokeDasharray={inSize ? undefined : '4 3'}
                  />
                  <text x={(cellW - 8) / 2} y="32" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="17" fontWeight="700" fill="var(--ink-primary)">
                    {inSize ? v : '·'}
                  </text>
                  <text x={(cellW - 8) / 2} y="70" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-secondary)">
                    i={i}
                  </text>
                  <text x={(cellW - 8) / 2} y="84" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--focus-ring)">
                    0x{addrOf(i).toString(16).toUpperCase()}
                  </text>
                  {i % 16 === 0 && i > 0 && null}
                </g>
              );
            })}
            {/* cache-line bracket every 16 int32s is out of scope for small N;
                show the L1 line hint under index 0..3 instead */}
            {step.cells.length > 0 && (
              <g>
                <rect x="44" y="140" width={cellW * 4 - 8} height="18" rx="4" fill="none" stroke="var(--accent-systems)" strokeDasharray="5 4" />
                <text x={44 + (cellW * 4 - 8) / 2} y="153" textAnchor="middle" fontSize="10" fill="var(--accent-systems)" fontWeight="600">
                  First 16 bytes (4 × int32) of a 64-byte L1 cache line
                </text>
              </g>
            )}
            {step.kind === 'resize-copy' && step.addrOf && (
              <text x="44" y="180" fontSize="12" fill="var(--status-warning)" fontWeight="700" fontFamily="var(--font-mono)">
                copying slot {step.addrOf.index} → new buffer @ 0x2000 · copies={step.copies}
              </text>
            )}
            {step.kind === 'overwrite-bug' && (
              <text x="44" y="180" fontSize="12" fill="var(--status-error)" fontWeight="700">
                ★ data lost — this is why insertion shifts right-to-left
              </text>
            )}
          </svg>
        </div>
      )}
      footer={(i, total) => (
        <p className="meta" style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
          {i === total - 1 && !failureMode && (
            <>
              Resize copies scale with capacity, but each copy is “paid for” by the
              earlier growth — amortized append stays <strong>O(1)</strong> (potential Φ = 2·size − capacity).
            </>
          )}
          {failureMode && (
            <>
              The buggy ascending pass reads slots it just wrote. The repair:
              <code style={{ marginLeft: '0.3rem' }}>for (i = size−1; i ≥ index; i--) a[i+1] = a[i];</code>
            </>
          )}
        </p>
      )}
    />
  );
}

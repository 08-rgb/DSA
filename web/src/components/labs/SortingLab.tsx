import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { sortingTrace, SORT_PRESETS, type SortAlgo } from '../../engines/sorting';

const ALGOS: { id: SortAlgo; label: string }[] = [
  { id: 'merge', label: 'Merge Sort' },
  { id: 'quick', label: 'Quicksort' },
  { id: 'timsort', label: 'TimSort runs' },
];
const PRESETS = Object.keys(SORT_PRESETS);

/**
 * Sorting Lab — Merge Sort / Quicksort / TimSort run-merging as pure Step[]
 * traces. Bars encode value height; compare/write/range highlights follow the
 * interaction contract (step, play, reset, aria-live narration).
 */
export default function SortingLab({ initialAlgo = 'merge' }: { initialAlgo?: SortAlgo }) {
  const [algo, setAlgo] = useState<SortAlgo>(initialAlgo);
  const [preset, setPreset] = useState('mixed');
  const steps = useMemo(() => sortingTrace(algo, SORT_PRESETS[preset]!), [algo, preset]);

  return (
    <LabShell
      labId={`sorting-${algo}`}
      title="Sorting Lab — Merge, Quick & TimSort"
      subtitle="Deterministic traces: divide/merge windows, pivot partitions, natural runs"
      steps={steps}
      reducedMotion="instant_highlight"
      controls={
        <>
          <span className="meta" style={{ color: 'var(--ink-secondary)' }}>Algorithm</span>
          {ALGOS.map((a) => (
            <button
              key={a.id}
              type="button"
              className="chip"
              aria-pressed={algo === a.id}
              onClick={() => setAlgo(a.id)}
            >
              {a.label}
            </button>
          ))}
          <span className="meta" style={{ color: 'var(--ink-secondary)', marginLeft: '0.6rem' }}>Input</span>
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              className="chip"
              aria-pressed={preset === p}
              onClick={() => setPreset(p)}
            >
              {p}
            </button>
          ))}
        </>
      }
      render={(step) => {
        const values = step.values;
        const max = Math.max(...values.map(Math.abs), 1);
        const W = 640;
        const H = 220;
        const gap = 6;
        const barW = (W - gap * (values.length + 1)) / values.length;
        return (
          <svg viewBox={`0 0 ${W} ${H + 34}`} role="img" aria-label={`Sorting visualization: ${step.narration}`}>
            {values.map((v, i) => {
              const h = (Math.abs(v) / max) * (H - 40);
              const inRange = step.range && i >= step.range[0] && i <= step.range[1];
              const isCompare = step.compare && (step.compare[0] === i || step.compare[1] === i);
              const isWrite = step.write === i;
              const isPivot = step.pivots.includes(i);
              const inRun = step.runs?.some(([a, b]) => i >= a && i <= b);
              let fill = 'var(--surface-strong, #cbd5e1)';
              if (step.phase === 'sorted') fill = 'var(--status-success)';
              else if (isWrite) fill = 'var(--accent, #2563eb)';
              else if (isCompare) fill = 'var(--status-warning)';
              else if (isPivot) fill = 'var(--status-error)';
              else if (inRange) fill = 'var(--focus-ring)';
              else if (inRun) fill = 'var(--status-success)';
              const x = gap + i * (barW + gap);
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={H - Math.max(h, 4) - 24}
                    width={barW}
                    height={Math.max(h, 4)}
                    rx="4"
                    fill={fill}
                    opacity={inRange || isCompare || isWrite || isPivot || step.phase === 'sorted' ? 1 : 0.45}
                  />
                  <text
                    x={x + barW / 2}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="13"
                    fontFamily="var(--font-mono)"
                    fill="var(--ink-secondary)"
                  >
                    {v}
                  </text>
                  {(isCompare || isWrite || isPivot) && (
                    <text x={x + barW / 2} y={16} textAnchor="middle" fontSize="13" fill="var(--ink-primary)">
                      {isPivot ? 'pivot' : isWrite ? 'write' : 'compare'}
                    </text>
                  )}
                </g>
              );
            })}
            {step.range && (
              <text x={W / 2} y={H + 22} textAnchor="middle" fontSize="13" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                active window [{step.range[0]}..{step.range[1]}]
                {step.runs && step.runs.length > 0 ? ` · ${step.runs.length} run(s)` : ''}
              </text>
            )}
          </svg>
        );
      }}
    />
  );
}

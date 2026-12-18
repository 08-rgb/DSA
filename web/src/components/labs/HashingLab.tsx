import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { hashTrace, HASH_PRESET_KEYS, type HashScheme } from '../../engines/hashing';

const SCHEMES: { id: HashScheme; label: string }[] = [
  { id: 'linear', label: 'Linear probing' },
  { id: 'robinhood', label: 'Robin Hood' },
  { id: 'cuckoo', label: 'Cuckoo' },
];
const LOADS = [0.5, 0.6, 0.7, 0.8, 0.9];

/**
 * Hash Table Probing Lab — linear vs Robin Hood vs cuckoo insert traces with
 * a load-factor slider (load factor changes table size m = 2^⌈log₂(n/α)⌉).
 */
export default function HashingLab() {
  const [scheme, setScheme] = useState<HashScheme>('linear');
  const [load, setLoad] = useState(0.7);
  const steps = useMemo(() => hashTrace(scheme, HASH_PRESET_KEYS, load), [scheme, load]);

  return (
    <LabShell
      labId={`hashing-${scheme}`}
      title="Hash Table Probing Lab"
      subtitle="Same keys, three open-addressing policies — watch displacements and evictions"
      steps={steps}
      reducedMotion="instant_highlight"
      controls={
        <>
          <span className="meta" style={{ color: 'var(--ink-secondary)' }}>Scheme</span>
          {SCHEMES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="chip"
              aria-pressed={scheme === s.id}
              onClick={() => setScheme(s.id)}
            >
              {s.label}
            </button>
          ))}
          <span className="meta" style={{ color: 'var(--ink-secondary)', marginLeft: '0.6rem' }}>Load ≤</span>
          {LOADS.map((l) => (
            <button
              key={l}
              type="button"
              className="chip"
              aria-pressed={load === l}
              onClick={() => setLoad(l)}
            >
              {l.toFixed(1)}
            </button>
          ))}
        </>
      }
      footer={(i, total) => {
        const step = steps[i]!;
        const occupied = step.table.filter((x) => x !== null).length;
        return (
          <span className="meta" style={{ color: 'var(--ink-secondary)' }}>
            step {i + 1}/{total} · {occupied} occupied · scheme {scheme}
            {step.status === 'cycle' ? ' · FAILURE MODE SHOWN' : ''}
          </span>
        );
      }}
      render={(step) => {
        const m = step.table.length;
        const cols = Math.min(m, 16);
        const rows = Math.ceil(m / cols);
        const cellW = 68;
        const cellH = 46;
        const W = Math.max(cols * (cellW + 6), 400);
        const H = rows * (cellH + 26) + 16;
        return (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hash table: ${step.narration}`}>
            {step.table.map((v, slot) => {
              const r = Math.floor(slot / cols);
              const c = slot % cols;
              const x = 4 + c * (cellW + 6);
              const y = 8 + r * (cellH + 26);
              const isActive = step.active === slot;
              const inPath = step.probePath.includes(slot);
              const fill = isActive
                ? step.evicted !== null
                  ? 'var(--status-warning)'
                  : 'var(--focus-ring)'
                : inPath
                  ? 'color-mix(in srgb, var(--focus-ring) 25%, var(--surface-card))'
                  : v !== null
                    ? 'var(--surface-strong, #e2e8f0)'
                    : 'var(--surface-canvas)';
              const textColor = isActive && step.evicted === null ? '#fff' : 'var(--ink-primary)';
              return (
                <g key={slot}>
                  <rect x={x} y={y} width={cellW} height={cellH} rx="6" fill={fill} stroke="var(--border-subtle)" />
                  <text x={x + cellW / 2} y={y + cellH / 2 + 5} textAnchor="middle" fontSize="15" fontFamily="var(--font-mono)" fill={textColor}>
                    {v ?? '·'}
                  </text>
                  <text x={x + cellW / 2} y={y + cellH + 15} textAnchor="middle" fontSize="10" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                    {slot}
                  </text>
                </g>
              );
            })}
            {step.evicted !== null && (
              <text x={8} y={H - 4} fontSize="13" fill="var(--status-warning)">
                evicted: {step.evicted}
              </text>
            )}
          </svg>
        );
      }}
    />
  );
}

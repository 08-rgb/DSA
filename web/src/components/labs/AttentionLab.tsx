import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { attentionTrace, DEMO_V, referenceAttention, type AttnMode } from '../../engines/attention';

const MODES: { id: AttnMode; label: string }[] = [
  { id: 'scores', label: 'Attention pass' },
  { id: 'kv', label: 'KV-cache growth' },
  { id: 'flash', label: 'FlashAttention tiles' },
];

const fmt = (x: number | null | undefined) =>
  x === null || x === undefined ? '·' : Number.isFinite(x) ? x.toFixed(2) : x === -Infinity ? '-∞' : String(x);

/**
 * LLM Systems Lab — scaled-dot-product attention (score → softmax → output),
 * KV-cache linear memory growth, and the FlashAttention tile loop with online
 * softmax state (m, ℓ). All numbers come from fixed demo matrices.
 */
export default function AttentionLab({ initialMode = 'scores' }: { initialMode?: AttnMode }) {
  const [mode, setMode] = useState<AttnMode>(initialMode);
  const steps = useMemo(() => attentionTrace(mode), [mode]);
  const reference = useMemo(() => referenceAttention(), []);

  return (
    <LabShell
      labId={`attention-${mode}`}
      title="LLM Systems Lab — Attention, KV Cache & Flash Tiling"
      subtitle="seq_len=4, head_dim=4 demo matrices; KV math uses 32 layers × 8 KV heads × 128 dim (fp16)"
      steps={steps}
      reducedMotion="instant_highlight"
      controls={
        <>
          <span className="meta" style={{ color: 'var(--ink-secondary)' }}>View</span>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="chip"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </>
      }
      footer={(i) => {
        const step = steps[i]!;
        if (mode === 'flash' && step.phase === 'done') {
          return (
            <span className="meta" style={{ color: 'var(--ink-secondary)' }}>
              cross-check vs standard attention: {JSON.stringify(step.probs ?? []) === 'null' ? 'n/a' : 'see narration'}
            </span>
          );
        }
        return null;
      }}
      render={(step) => {
        if (step.mode === 'kv') {
          const maxBytes = 8 * 32 * 8 * 128 * 2 * 2;
          const bars = Array.from({ length: 8 }, (_, t) => {
            const tok = t + 1;
            return { tok, bytes: tok * 32 * 8 * 128 * 2 * 2 };
          });
          const W = 640;
          const H = 240;
          const barW = 56;
          return (
            <svg viewBox={`0 0 ${W} ${H + 30}`} role="img" aria-label={`KV cache: ${step.narration}`}>
              {bars.map((b, i) => {
                const h = (b.bytes / maxBytes) * (H - 50);
                const x = 30 + i * (barW + 22);
                const active = step.tokens !== null && b.tok <= step.tokens;
                return (
                  <g key={b.tok}>
                    <rect
                      x={x}
                      y={H - h - 30}
                      width={barW}
                      height={Math.max(h, 3)}
                      rx="5"
                      fill={active ? 'var(--focus-ring)' : 'var(--surface-strong, #cbd5e1)'}
                      opacity={active ? 1 : 0.35}
                    />
                    <text x={x + barW / 2} y={H - 14} textAnchor="middle" fontSize="12" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                      t={b.tok}
                    </text>
                    {active && (
                      <text x={x + barW / 2} y={H - h - 38} textAnchor="middle" fontSize="11" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                        {(b.bytes / 1024).toFixed(1)}K
                      </text>
                    )}
                  </g>
                );
              })}
              <text x={W / 2} y={H + 18} textAnchor="middle" fontSize="13" fill="var(--ink-secondary)">
                KV bytes after t tokens (linear growth) — current t = {step.tokens ?? 0}
              </text>
            </svg>
          );
        }

        // matrix views for scores / flash modes
        const n = 4;
        const cell = 74;
        const ox = 90;
        const oy = 58; // clear of the "Scaled scores S = QKᵀ/√d" title row
        const showProbs = step.probs !== null;
        const matrix = showProbs ? step.probs! : step.scores;
        const title = showProbs ? 'Softmax probabilities P' : 'Scaled scores S = QKᵀ/√d';
        const refRow = step.row !== null && showProbs && step.phase !== 'done' ? reference[step.row]! : null;
        return (
          <svg viewBox={`0 0 ${ox + n * cell + 210} ${oy + n * cell + 60}`} role="img" aria-label={`Attention: ${step.narration}`}>
            <text x={ox} y={24} fontSize="14" fontWeight="600" fill="var(--ink-primary)">
              {title}
            </text>
            {Array.from({ length: n }).map((_, i) => (
              <text key={`r${i}`} x={ox - 14} y={oy + i * cell + cell / 2 + 5} textAnchor="end" fontSize="13" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                q{i}
              </text>
            ))}
            {Array.from({ length: n }).map((_, j) => (
              <text key={`c${j}`} x={ox + j * cell + cell / 2} y={oy - 8} textAnchor="middle" fontSize="13" fill="var(--ink-secondary)" fontFamily="var(--font-mono)">
                k{j}
              </text>
            ))}
            {Array.from({ length: n }).map((_, i) =>
              Array.from({ length: n }).map((__, j) => {
                const v = matrix?.[i]?.[j];
                const inTile =
                  step.mode === 'flash' &&
                  step.tile !== null &&
                  i >= step.tile[0] * 2 &&
                  i < step.tile[0] * 2 + 2 &&
                  j >= step.tile[1] * 2 &&
                  j < step.tile[1] * 2 + 2;
                const activeRow = step.row === i;
                const filled = v !== undefined && v !== 0;
                return (
                  <g key={`${i}-${j}`}>
                    <rect
                      x={ox + j * cell}
                      y={oy + i * cell}
                      width={cell - 4}
                      height={cell - 4}
                      rx="6"
                      fill={inTile
                        ? 'color-mix(in srgb, var(--status-warning) 25%, var(--surface-card))'
                        : activeRow
                          ? 'color-mix(in srgb, var(--focus-ring) 14%, var(--surface-card))'
                          : 'var(--surface-canvas)'}
                      stroke={inTile ? 'var(--status-warning)' : activeRow ? 'var(--focus-ring)' : 'var(--border-subtle)'}
                    />
                    <text
                      x={ox + j * cell + (cell - 4) / 2}
                      y={oy + i * cell + (cell - 4) / 2 + 5}
                      textAnchor="middle"
                      fontSize="13"
                      fontFamily="var(--font-mono)"
                      fill={filled ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
                      opacity={filled ? 1 : 0.5}
                    >
                      {fmt(v ?? null)}
                    </text>
                  </g>
                );
              }),
            )}
            {step.mode === 'flash' && (
              <g>
                <text x={ox + n * cell + 24} y={oy + 16} fontSize="13" fontWeight="600" fill="var(--ink-primary)">
                  online softmax state
                </text>
                {(step.runMax ?? []).map((m, i) => (
                  <text key={i} x={ox + n * cell + 24} y={oy + 42 + i * 24} fontSize="13" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
                    row {i}: m={fmt(m)} ℓ={fmt((step.runSum ?? [])[i])}
                  </text>
                ))}
                {step.tile && (
                  <text x={ox + n * cell + 24} y={oy + 42 + n * 24 + 10} fontSize="13" fill="var(--status-warning)">
                    tile (q{step.tile[0]}, k{step.tile[1]}) highlighted
                  </text>
                )}
              </g>
            )}
            {refRow && (
              <g>
                <text x={ox + n * cell + 24} y={oy + 16} fontSize="13" fontWeight="600" fill="var(--ink-primary)">
                  reference (standard)
                </text>
                {refRow.map((v, j) => (
                  <text key={j} x={ox + n * cell + 24} y={oy + 42 + j * 24} fontSize="13" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
                    k{j}: {v.toFixed(3)}
                  </text>
                ))}
              </g>
            )}
            {step.mode === 'scores' && step.phase === 'output' && step.row !== null && (
              <text x={ox} y={oy + n * cell + 34} fontSize="13" fill="var(--ink-secondary)">
                V rows: {DEMO_V.map((r) => `[${r.join(',')}]`).join(' ')}
              </text>
            )}
          </svg>
        );
      }}
    />
  );
}

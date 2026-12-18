import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface TraceStep {
  narration: string;
}

interface LabShellProps<T extends TraceStep> {
  title: string;
  subtitle?: string;
  steps: T[];
  render: (step: T, index: number) => ReactNode;
  controls?: ReactNode;
  /** Rendered under the canvas (prediction gates, callouts, tables). */
  footer?: (index: number, total: number) => ReactNode;
  reducedMotion?: 'instant_highlight' | string;
  labId: string;
}

/**
 * Shared interaction-contract shell for every lab: step forward/back,
 * play/pause (1200ms ÷ speed), reset, speed slider 0.5x–4x, keyboard
 * (Space / ← / → / R), ARIA live narration, and reduced-motion support.
 */
export default function LabShell<T extends TraceStep>({
  title,
  subtitle,
  steps,
  render,
  controls,
  footer,
  labId,
}: LabShellProps<T>) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = steps.length;
  const step = steps[Math.min(index, total - 1)] as T;

  const next = useCallback(() => {
    setIndex((i) => {
      if (i >= total - 1) {
        setPlaying(false);
        return i;
      }
      return i + 1;
    });
  }, [total]);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  // Auto-play: 1200ms / speed; auto-pauses at the final step (contract).
  useEffect(() => {
    if (!playing) return;
    const ms = Math.round(1200 / speed);
    const id = window.setInterval(next, ms);
    return () => window.clearInterval(id);
  }, [playing, speed, next]);

  // Keyboard contract, scoped to the lab container.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === ' ' && tag === 'BUTTON') return; // let buttons handle Space
    if (e.key === ' ') {
      e.preventDefault();
      setPlaying((p) => !p);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key.toLowerCase() === 'r') {
      e.preventDefault();
      reset();
    }
  };

  const status = useMemo(
    () => `Step ${index + 1} / ${total}${playing ? ' · playing' : ''}`,
    [index, total, playing],
  );

  return (
    <div
      className="lab"
      ref={containerRef}
      onKeyDown={onKeyDown}
      data-lab-root
      role="group"
      aria-label={`${title} interactive laboratory`}
    >
      <div className="lab-head">
        <div>
          <h3>{title}</h3>
          {subtitle && (
            <p className="meta" style={{ margin: '0.15rem 0 0', color: 'var(--ink-secondary)', fontSize: '0.85rem' }}>
              {subtitle}
            </p>
          )}
        </div>
        <span className="badge accent" title="Deterministic client-side simulation — no backend">
          deterministic lab
        </span>
      </div>

      <div data-lab-canvas>{render(step, index)}</div>

      <p
        aria-live="polite"
        aria-atomic="true"
        className="meta"
        style={{
          minHeight: '2.6em',
          margin: '0.7rem 0 0',
          padding: '0.55rem 0.8rem',
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-cell)',
          fontSize: '0.9rem',
        }}
      >
        {step.narration}
      </p>

      <div className="lab-controls">
        <button type="button" className="btn" onClick={prev} disabled={index === 0} aria-label="Step back">
          ◀ Back
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
        <button type="button" className="btn" onClick={next} disabled={index >= total - 1} aria-label="Step forward">
          Step ▶
        </button>
        <button type="button" className="btn" onClick={reset} aria-label="Reset trace (R)">
          ↺ Reset
        </button>
        <label className="meta" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.82rem' }}>
          Speed
          <input
            className="speed"
            type="range"
            min={0.5}
            max={4}
            step={0.5}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Playback speed multiplier"
          />
          {speed}×
        </label>
        <span className="lab-status">{status}</span>
      </div>

      {controls && <div className="lab-controls" style={{ marginTop: '0.6rem' }}>{controls}</div>}
      {footer && <div style={{ marginTop: '0.9rem' }}>{footer(index, total)}</div>}

      <p className="meta" style={{ margin: '0.7rem 0 0', fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
        Keyboard: Space play/pause · ←/→ step · R reset — all transitions honor prefers-reduced-motion.
      </p>
    </div>
  );
}

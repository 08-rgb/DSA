import { useCallback, useEffect, useState } from 'react';

/**
 * Shared step transport for the flagship studios: Back / Play / Pause /
 * Step / Reset over a deterministic trace, with an aria-live narration line.
 */
export function useTransport(stepCount: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Any trace change (approach, fixture) rewinds to the start.
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [stepCount]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((i) => {
        if (i >= stepCount - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 750);
    return () => window.clearInterval(timer);
  }, [playing, stepCount]);

  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const forward = useCallback(() => setIndex((i) => Math.min(stepCount - 1, i + 1)), [stepCount]);
  const reset = useCallback(() => {
    setIndex(0);
    setPlaying(false);
  }, []);
  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= stepCount - 1) setIndex(0); // replay from the top
      return !p;
    });
  }, [index, stepCount]);

  return {
    index,
    playing,
    total: stepCount,
    atStart: index === 0,
    atEnd: index >= stepCount - 1,
    back,
    forward,
    reset,
    toggle,
    setIndex,
  };
}

interface BarProps {
  index: number;
  total: number;
  playing: boolean;
  atStart: boolean;
  onBack: () => void;
  onToggle: () => void;
  onForward: () => void;
  onReset: () => void;
}

export function TransportBar(props: BarProps) {
  const { index, total, playing, atStart, onBack, onToggle, onForward, onReset } = props;
  return (
    <div className="transport" role="group" aria-label="Step controls">
      <button type="button" className="btn" data-transport="back" onClick={onBack} disabled={atStart}>
        ← Back
      </button>
      <button type="button" className="btn primary" data-transport="play" onClick={onToggle}>
        {playing ? '❚❚ Pause' : index >= total - 1 ? '↻ Play' : '▶ Play'}
      </button>
      <button type="button" className="btn" data-transport="step" onClick={onForward} disabled={index >= total - 1}>
        Step →
      </button>
      <button type="button" className="btn" data-transport="reset" onClick={onReset}>
        Reset
      </button>
      <span className="progress" data-transport-progress aria-hidden="true">
        step {index + 1} / {total}
      </span>
    </div>
  );
}

export function Narration({ text }: { text: string }) {
  return (
    <p className="studio-narration" data-narration aria-live="polite" role="status">
      {text}
    </p>
  );
}

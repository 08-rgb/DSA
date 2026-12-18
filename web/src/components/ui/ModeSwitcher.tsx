import { useEffect, useState } from 'react';

const MODES = [
  { id: 'discovery', label: 'Discovery', hint: 'Guided narrative, mysteries and analogies' },
  { id: 'reference', label: 'Reference', hint: 'Definitions, invariants, complexity, APIs first' },
  { id: 'engineering', label: 'Engineering', hint: 'Production case studies and code archaeology' },
  { id: 'research', label: 'Research', hint: 'Proofs, theorems and evidence' },
] as const;

type Mode = (typeof MODES)[number]['id'];

/**
 * Discovery / Reference / Engineering / Research switcher. Sets data-mode on
 * the nearest [data-mode-root] ancestor; CSS in global.css collapses the
 * non-relevant section kinds. Persisted per-session in localStorage.
 */
export default function ModeSwitcher() {
  const [mode, setMode] = useState<Mode>('discovery');

  useEffect(() => {
    const stored = localStorage.getItem('dsa-mode') as Mode | null;
    if (stored && MODES.some((m) => m.id === stored)) setMode(stored);
  }, []);

  useEffect(() => {
    const root = document.querySelector('[data-mode-root]');
    if (root) root.setAttribute('data-mode', mode);
    localStorage.setItem('dsa-mode', mode);
  }, [mode]);

  return (
    <div className="filters" role="group" aria-label="Reading mode" data-mode-switcher>
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          className="chip"
          aria-pressed={mode === m.id}
          title={m.hint}
          onClick={() => setMode(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

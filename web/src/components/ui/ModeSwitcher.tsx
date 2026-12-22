import { useEffect, useState } from 'react';

const MODES = [
  { id: 'discovery', label: 'Discovery', hint: 'Guided narrative, mysteries and analogies' },
  { id: 'reference', label: 'Reference', hint: 'Definitions, invariants, complexity, APIs first' },
  { id: 'engineering', label: 'Engineering', hint: 'Production case studies and code archaeology' },
  { id: 'research', label: 'Research', hint: 'Proofs, theorems and evidence' },
] as const;

type Mode = (typeof MODES)[number]['id'];

function currentMode(): Mode {
  const root = document.querySelector('[data-mode-root]');
  const v = root?.getAttribute('data-mode');
  return (MODES.some((m) => m.id === v) ? v : 'discovery') as Mode;
}

/**
 * Discovery / Reference / Engineering / Research switcher. Sets data-mode on
 * the nearest [data-mode-root] ancestor; CSS in global.css collapses the
 * non-relevant section kinds. State comes from the rail — TopicView's
 * pre-paint script already resolved ?mode= (URL) over localStorage — and
 * every change is mirrored back into both so modes are shareable links.
 */
export default function ModeSwitcher() {
  const [mode, setMode] = useState<Mode>(() =>
    typeof document === 'undefined' ? 'discovery' : currentMode(),
  );

  useEffect(() => {
    const root = document.querySelector('[data-mode-root]');
    if (root) root.setAttribute('data-mode', mode);
    localStorage.setItem('dsa-mode', mode);
    try {
      const url = new URL(location.href);
      url.searchParams.set('mode', mode);
      history.replaceState(null, '', url);
    } catch {
      /* file:// or sandboxed — localStorage alone is fine */
    }
  }, [mode]);

  useEffect(() => {
    const onPop = () => setMode(currentMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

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

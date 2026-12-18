import { useCallback, useEffect, useRef, useState } from 'react';
import { loadSearchIndex, runQuery, type SearchDoc, type SearchIndex } from '../../lib/search';

/**
 * Universal command palette (Cmd/Ctrl+K). Lazy-loads the search index on
 * first open; keyboard-first with aria combobox semantics.
 */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchDoc[]>([]);
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const ensureIndex = useCallback(async () => {
    if (index) return index;
    setLoading(true);
    const idx = await loadSearchIndex();
    setIndex(idx);
    setLoading(false);
    return idx;
  }, [index]);

  const openPalette = useCallback(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    void ensureIndex();
  }, [ensureIndex]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setResults([]);
    setActive(0);
    restoreRef.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) close();
        else openPalette();
      }
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        close();
      }
    };
    const onOpen = () => openPalette();
    window.addEventListener('keydown', onKey);
    document.addEventListener('dsa:open-search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('dsa:open-search', onOpen);
    };
  }, [open, openPalette, close]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!index) {
      if (query.trim()) void ensureIndex().then((idx) => setResults(runQuery(idx, query)));
      return;
    }
    setResults(runQuery(index, query));
    setActive(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, index]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const go = (doc: SearchDoc | undefined) => {
    if (!doc) return;
    close();
    window.location.href = doc.route;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <div className="palette-backdrop" onClick={close} role="presentation">
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search DSA Universe"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          type="search"
          placeholder="Search topics, algorithms, problems, papers…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Search query"
          aria-controls="palette-results"
          aria-activedescendant={results[active] ? `palette-item-${active}` : undefined}
          role="combobox"
          aria-expanded="true"
          autoComplete="off"
        />
        {loading && query.trim() ? (
          <p className="empty">Building search index…</p>
        ) : results.length === 0 ? (
          <p className="empty">
            {query.trim() ? 'No matches. Try an alias, an id like DS-ARRAY-001, or a domain.' : 'Start typing to search 100 topics, 31 algorithms, 38 problems, 90 sources and more.'}
          </p>
        ) : (
          <ul id="palette-results" role="listbox" aria-label="Search results" ref={listRef}>
            {results.map((r, i) => (
              <li
                key={`${r.kind}:${r.id}`}
                id={`palette-item-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
              >
                <a
                  href={r.route}
                  onClick={(e) => {
                    e.preventDefault();
                    go(r);
                  }}
                >
                  <span className="kind">{r.kind}</span>
                  <span>{r.title}</span>
                  <span className="sub">{r.sub}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <footer>
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
          <span style={{ marginLeft: 'auto' }}>DSA Universe · V10 registries</span>
        </footer>
      </div>
    </div>
  );
}

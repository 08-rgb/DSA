import { useMemo, useState } from 'react';
// @ts-ignore — plain JS manifest shared with astro.config.mjs
import { topicLessonMap, algLessonMap } from '../../lib/book.mjs';

export interface ExplorerItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  kind: string;
  maturity: number;
  verification: string;
  status: string;
  summary?: string;
  accent?: string;
}

/** Canonical display groups for the domain pills — records keep their raw
 *  domain/family values; only the pill label + matching are normalized so no
 *  record is lost (case variants and known split families merge into one pill). */
const DOMAIN_ALIAS: Record<string, string> = {
  'Operating systems': 'Operating Systems',
  'Graph search': 'Graphs',
  'Graphs / AI Search': 'Graphs',
  'Dynamic programming': 'Design Paradigms',
  'Number theory': 'Number Theory',
  'Parallel algorithms': 'Parallel Algorithms',
};
const canonDomain = (d: string) => DOMAIN_ALIAS[d] ?? d;

/** Initial multi-domain selection from the query string (atlas cards). */
function initialSelection(): Set<string> | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('domain');
  if (!raw) return null;
  const set = new Set(
    raw
      .split(',')
      .map((s) => canonDomain(s.trim()))
      .filter(Boolean),
  );
  return set.size ? set : null;
}

/** Client-side faceted browser for the topic graph page (topics + algorithms). */
export default function Explorer({ items }: { items: ExplorerItem[] }) {
  const domains = useMemo(
    () => [...new Set(items.map((i) => canonDomain(i.domain)))].sort(),
    [items],
  );
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Set<string> | null>(initialSelection);
  const [showAlgs, setShowAlgs] = useState(true);

  const routeFor = (i: ExplorerItem): string => {
    const tm = topicLessonMap() as Map<string, string>;
    const am = algLessonMap() as Map<string, string>;
    return i.kind === 'algorithm' ? am.get(i.slug) ?? '' : tm.get(i.slug) ?? '';
  };

  const filtered = items.filter((i) => {
    if (!showAlgs && i.kind === 'algorithm') return false;
    if (sel && !sel.has(canonDomain(i.domain))) return false;
    if (q.trim()) {
      const hay = `${i.title} ${i.domain}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  const toggleDomain = (d: string) =>
    setSel((cur) => {
      if (!cur) return new Set([d]);
      if (cur.has(d)) {
        const next = new Set(cur);
        next.delete(d);
        return next.size ? next : null;
      }
      return new Set([...cur, d]);
    });

  return (
    <>
      <div className="filters" role="search">
        <input
          type="search"
          placeholder="Filter by title…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Filter topics"
        />
        <button type="button" className="chip" aria-pressed={showAlgs} onClick={() => setShowAlgs((v) => !v)}>
          Include algorithms
        </button>
      </div>
      <div className="filters" role="group" aria-label="Domains">
        <button type="button" className="chip" aria-pressed={sel === null} onClick={() => setSel(null)}>
          All domains
        </button>
        {domains.map((d) => (
          <button
            key={d}
            type="button"
            className="chip"
            aria-pressed={sel?.has(d) ?? false}
            onClick={() => toggleDomain(d)}
          >
            {d}{' '}
            <span>{items.filter((i) => canonDomain(i.domain) === d).length}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="meta" style={{ color: 'var(--ink-secondary)', fontSize: '.88rem' }}>
        {filtered.length} of {items.length} records shown
        {sel && sel.size > 1 ? ` · ${sel.size} domains selected` : ''}
      </p>
      <div className="card-grid">
        {filtered.map((i) => {
          const href = routeFor(i);
          if (!href) return null;
          return (
            <a
              key={`${i.kind}:${i.id}`}
              className="card card--link"
              href={href}
              style={i.accent ? { borderLeft: `3px solid var(${i.accent})` } : undefined}
            >
              <span className="meta">
                {i.domain} · {i.kind === 'algorithm' ? 'algorithm' : 'topic'}
              </span>
              <h3>{i.title}</h3>
              {i.summary && <p className="card-sum">{i.summary}</p>}
            </a>
          );
        })}
        {filtered.length === 0 && (
          <p className="meta" style={{ color: 'var(--ink-secondary)' }}>
            No records match these filters — try clearing the domain or search term.
          </p>
        )}
      </div>
    </>
  );
}

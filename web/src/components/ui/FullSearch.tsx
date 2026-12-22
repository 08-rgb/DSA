import { useEffect, useMemo, useState } from 'react';
import { loadSearchIndex, runQuery, type SearchDoc, type SearchIndex } from '../../lib/search';

/** Full-page faceted search (/search?q=…) — same index as the palette. */
const KIND_LABEL: Record<string, string> = {
  topic: 'Topic',
  algorithm: 'Algorithm',
  problem: 'Problem',
  case: 'Case study',
};

export default function FullSearch({ initialQuery = '' }: { initialQuery?: string }) {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSearchIndex().then((idx) => {
      setIndex(idx);
      setLoading(false);
    });
  }, []);

  // The static build cannot see the query string, so read ?q= on mount —
  // this is what makes /search?q=array populate the input and run on load.
  useEffect(() => {
    const fromUrl = () => new URLSearchParams(window.location.search).get('q') ?? '';
    const initial = fromUrl();
    if (initial) setQuery(initial);
    const onPop = () => setQuery(fromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const results: SearchDoc[] = useMemo(() => {
    if (!index) return [];
    const base = query.trim() ? runQuery(index, query, 200) : [];
    return kind === 'all' ? base : base.filter((r) => r.kind === kind);
  }, [index, query, kind]);

  const kinds = useMemo(() => {
    if (!index) return [];
    const all = query.trim() ? runQuery(index, query, 400) : [];
    return [...new Set(all.map((r) => r.kind))];
  }, [index, query]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search';
    window.history.replaceState({}, '', url);
  };

  return (
    <div>
      <form className="filters" role="search" onSubmit={onSubmit}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles, aliases, topics, families…"
          aria-label="Search query"
          autoFocus
          style={{ maxWidth: '480px' }}
        />
        <button className="btn primary" type="submit">Search</button>
      </form>

      <div className="filters" role="group" aria-label="Result kinds">
        <button type="button" className="chip" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
          All
        </button>
        {kinds.map((k) => (
          <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="meta" style={{ color: 'var(--ink-secondary)' }}>
        {loading ? 'Building search index…' : `${results.length} result${results.length === 1 ? '' : 's'}${query.trim() ? ` for “${query.trim()}”` : ''}`}
      </p>

      <div className="card-grid" style={{ marginTop: '1rem' }}>
        {results.map((r) => (
          <a key={`${r.kind}:${r.id}`} className="card" href={r.route}>
            <span className="meta">{r.kind}</span>
            <h3 style={{ fontSize: '1.02rem' }}>{r.title}</h3>
            <p className="meta">{r.sub}</p>
          </a>
        ))}
        {!loading && query.trim() && results.length === 0 && (
          <p className="meta" style={{ color: 'var(--ink-secondary)' }}>
            No matches — try an alias (e.g. “bisection”), a topic name, or a domain
            like “Graphs”.
          </p>
        )}
      </div>
    </div>
  );
}

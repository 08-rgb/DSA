import { useMemo, useState } from 'react';

export interface ExplorerItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  kind: string;
  maturity: number;
  verification: string;
  status: string;
}

const verifLabel: Record<string, string> = {
  verified_executed: 'verified_executed',
  partially_verified: 'partially_verified',
  reviewed_unexecuted: 'reviewed_unexecuted',
  verification_pending: 'verification_pending',
};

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

/** Client-side faceted browser for /explore (topics + algorithms). */
export default function Explorer({ items }: { items: ExplorerItem[] }) {
  const domains = useMemo(
    () => [...new Set(items.map((i) => canonDomain(i.domain)))].sort(),
    [items],
  );
  const [q, setQ] = useState('');
  const [domain, setDomain] = useState<string | null>(null);
  const [minMaturity, setMinMaturity] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showAlgs, setShowAlgs] = useState(true);

  const filtered = items.filter((i) => {
    if (!showAlgs && i.kind === 'algorithm') return false;
    if (domain && canonDomain(i.domain) !== domain) return false;
    if (i.maturity < minMaturity) return false;
    if (verifiedOnly && i.verification !== 'verified_executed') return false;
    if (q.trim()) {
      const hay = `${i.title} ${i.id} ${i.domain}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <>
      <div className="filters" role="search">
        <input
          type="search"
          placeholder="Filter by title or id…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Filter topics"
        />
        <button type="button" className="chip" aria-pressed={showAlgs} onClick={() => setShowAlgs((v) => !v)}>
          Include algorithms
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={verifiedOnly}
          onClick={() => setVerifiedOnly((v) => !v)}
          title="Only records whose code ran in the local verification harness"
        >
          verified_executed only
        </button>
        <label className="chip" style={{ cursor: 'pointer' }}>
          Maturity ≥ {minMaturity}
          <input
            type="range"
            min={0}
            max={8}
            value={minMaturity}
            onChange={(e) => setMinMaturity(Number(e.target.value))}
            aria-label="Minimum maturity level"
            style={{ width: 90, accentColor: 'var(--focus-ring)' }}
          />
        </label>
      </div>
      <div className="filters" role="group" aria-label="Domains">
        <button type="button" className="chip" aria-pressed={domain === null} onClick={() => setDomain(null)}>
          All domains
        </button>
        {domains.map((d) => (
          <button
            key={d}
            type="button"
            className="chip"
            aria-pressed={domain === d}
            onClick={() => setDomain(domain === d ? null : d)}
          >
            {d}{' '}
            <span>{items.filter((i) => canonDomain(i.domain) === d).length}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="meta" style={{ color: 'var(--ink-secondary)', fontSize: '.88rem' }}>
        {filtered.length} of {items.length} records shown
      </p>
      <div className="card-grid">
        {filtered.map((i) => (
          <a key={`${i.kind}:${i.id}`} className="card" href={i.kind === 'algorithm' ? `/algorithms/${i.slug}` : `/topics/${i.slug}`}>
            <span className="meta">
              {i.domain} · {i.kind === 'algorithm' ? 'algorithm' : 'topic'}
            </span>
            <h3>{i.title}</h3>
            <p className="meta" style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.5rem' }}>
              <span className="badge accent">M{i.maturity}/8</span>
              <span className={`badge ${i.verification === 'verified_executed' ? 'ok' : i.verification === 'verification_pending' || i.verification === 'partially_verified' ? 'warn' : ''}`}>
                {verifLabel[i.verification] ?? i.verification}
              </span>
              {i.status && i.status !== 'structured_catalog' && <span className="badge">{i.status.replaceAll('_', ' ')}</span>}
            </p>
          </a>
        ))}
        {filtered.length === 0 && (
          <p className="meta" style={{ color: 'var(--ink-secondary)' }}>
            No records match these filters — try clearing the domain or lowering the maturity threshold.
          </p>
        )}
      </div>
    </>
  );
}

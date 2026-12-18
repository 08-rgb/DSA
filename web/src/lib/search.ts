/**
 * Client-side search index (lazy-loaded by the command palette and the
 * search page). MiniSearch over every canonical registry entity: BM25-ish
 * term ranking with prefix + fuzzy matching over titles, aliases, ids,
 * domains and families. (Semantic/vector re-ranking is a documented
 * follow-up — see web/docs/ADR-001.)
 */
import MiniSearch from 'minisearch';
import type { Registries } from './types';

export interface SearchDoc {
  id: string;
  kind: string;
  title: string;
  sub: string;
  route: string;
  terms: string;
}

export type SearchIndex = MiniSearch<SearchDoc>;

function buildDocs(R: Registries): SearchDoc[] {
  const docs: SearchDoc[] = [];
  const push = (id: string, kind: string, title: string, sub: string, route: string, extra: string[] = []) => {
    docs.push({ id, kind, title, sub, route, terms: [title, ...extra].join(' ') });
  };
  for (const t of R.topics) {
    push(t.id, 'topic', t.title, t.domain, `/topics/${t.slug}`, [...(t.aliases ?? []), t.domain, t.id]);
  }
  for (const a of R.algorithms) {
    push(a.id, 'algorithm', a.title, a.family, `/algorithms/${a.slug}`, [...(a.aliases ?? []), a.family, a.time_worst, a.id]);
  }
  for (const p of R.problems) {
    push(p.id, 'problem', p.title, p.platform ?? p.source_platform ?? 'Problem', `/problems/${p.id}`, [p.id, ...(p.topics ?? [])]);
  }
  for (const s of R.sources) {
    push(s.id, 'paper', s.title, `${s.year ?? ''} ${s.venue ?? s.type}`.trim(), '/papers', [s.id, ...(s.authors ?? [])]);
  }
  for (const c of R.cases) {
    push(c.id, 'case', c.title, 'Engineering case', `/cases/${c.id}`, [c.id]);
  }
  for (const p of R.people) {
    push(p.id, 'person', p.name, 'Contributor', '/people', [p.id, ...(p.documented_contributions ?? []).join(' ')]);
  }
  for (const o of R.organizations) {
    const name = String(o.name ?? o.title ?? o.id);
    push(o.id, 'org', name, 'Organization', '/organizations', [o.id]);
  }
  return docs;
}

let indexPromise: Promise<SearchIndex> | null = null;

export function loadSearchIndex(): Promise<SearchIndex> {
  if (!indexPromise) {
    indexPromise = import('../generated/registries.json').then((mod) => {
      const R = mod as unknown as Registries;
      const docs = buildDocs(R);
      const ms = new MiniSearch<SearchDoc>({
        fields: ['title', 'terms', 'sub'],
        storeFields: ['kind', 'title', 'sub', 'route'],
        searchOptions: {
          boost: { title: 3 },
          prefix: true,
          fuzzy: 0.2,
          combineWith: 'AND',
        },
      });
      ms.addAll(docs);
      return ms;
    });
  }
  return indexPromise;
}

export function runQuery(index: SearchIndex, q: string, limit = 24): SearchDoc[] {
  const trimmed = q.trim();
  if (!trimmed) return [];
  return index.search(trimmed, { limit }).map((r) => r as unknown as SearchDoc & { score: number });
}

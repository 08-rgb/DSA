/**
 * Client-side search index (lazy-loaded by the command palette and the
 * search page). MiniSearch over every canonical registry entity: BM25-ish
 * term ranking with prefix + fuzzy matching over titles, aliases, ids,
 * domains and families. (Semantic/vector re-ranking is a documented
 * follow-up — see web/docs/ADR-001.)
 */
import MiniSearch from 'minisearch';
import type { Registries } from './types';
import { cleanTitleSlug } from './routes';
// @ts-ignore — plain JS manifest shared with astro.config.mjs
import { topicLessonMap, algLessonMap } from './book.mjs';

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
  const tm = topicLessonMap() as Map<string, string>;
  const am = algLessonMap() as Map<string, string>;
  const push = (id: string, kind: string, title: string, sub: string, route: string, extra: string[] = []) => {
    if (!route) return;
    docs.push({ id, kind, title, sub, route, terms: [title, ...extra].join(' ') });
  };
  // Only learner-facing entities are indexed: topics and algorithms map to
  // their book lessons, problems and case studies to their clean-slug pages.
  // Archive entities (sources, people, organizations) have no reader pages.
  for (const t of R.topics) {
    push(t.id, 'topic', t.title, t.domain, tm.get(t.slug) ?? '', [...(t.aliases ?? []), t.domain]);
  }
  for (const a of R.algorithms) {
    push(a.id, 'algorithm', a.title, a.family, am.get(a.slug) ?? '', [...(a.aliases ?? []), a.family, a.time_worst]);
  }
  for (const p of R.problems) {
    push(p.id, 'problem', p.title, p.platform ?? p.source_platform ?? 'Problem', `/problems/${cleanTitleSlug(p.title)}`, p.topics ?? []);
  }
  for (const c of R.cases) {
    push(c.id, 'case', c.title, 'Case study', `/cases/${cleanTitleSlug(c.title)}`, []);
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

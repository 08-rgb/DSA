/**
 * Central route map for the two-pillar book site.
 *
 * Everything learner-facing lives under `/data-structures` and `/algorithms`
 * (numbered chapters → lessons), plus the secondary surfaces: `/problems`,
 * `/cases`, `/labs`, `/graph`, `/search`. The homepage at `/` is the cover.
 *
 * Pure data + pure functions — safe for client islands (search, graph,
 * explorer) and for `astro.config.mjs` (redirect table generation).
 */

// ---------------------------------------------------------------------------
// Top-level surfaces
// ---------------------------------------------------------------------------

export const HUBS = {
  home: '/',
  structures: '/data-structures',
  algorithms: '/algorithms',
  problems: '/problems',
  cases: '/cases',
  labs: '/labs',
  graph: '/graph',
  search: '/search',
} as const;

/** Secondary destinations surfaced in the footer (not in the primary nav). */
export const FOOTER_LINKS = [
  { href: HUBS.labs, label: 'Interactive Labs' },
  { href: HUBS.graph, label: 'Topic Graph' },
  { href: HUBS.problems, label: 'Practice' },
  { href: HUBS.cases, label: 'Case Studies' },
  { href: HUBS.search, label: 'Search' },
] as const;

// ---------------------------------------------------------------------------
// Lesson URLs (imported from the pure book manifest so the astro config can
// generate a redirect table from exactly the same source of truth).
// ---------------------------------------------------------------------------

// @ts-ignore — plain JS manifest, shared with astro.config.mjs
import { PILLARS, LESSONS, topicLessonMap, algLessonMap, lessonUrl, chapterOf, adjacentLessons } from './book.mjs';

export { PILLARS, LESSONS, lessonUrl, chapterOf, adjacentLessons };

export type PillarKey = 'data-structures' | 'algorithms';

/** Route for a lesson object from the manifest. */
export function lessonPath(lesson: { pillar: PillarKey; chapter: number; slug: string }): string {
  return lessonUrl(lesson);
}

/** Old `/topics/<slug>` → owning lesson URL, or null if unmapped. */
export function topicRoute(slug: string): string | null {
  return (topicLessonMap() as Map<string, string>).get(slug) ?? null;
}

/** Old `/algorithms/<slug>` → owning lesson URL, or null if unmapped. */
export function algorithmRoute(slug: string): string | null {
  return (algLessonMap() as Map<string, string>).get(slug) ?? null;
}

// ---------------------------------------------------------------------------
// Clean slugs for practice + case-study pages (namespaces kept; IDs dropped).
// ---------------------------------------------------------------------------

/** Title → clean URL slug ("Trapping Rain Water with Two Pointers" → ...). */
export function cleanTitleSlug(title: string): string {
  return String(title)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Build-time registry accessors. Imported ONLY from .astro frontmatter and
 * other build-time modules — never from client islands (islands lazy-import
 * ../generated/registries.json themselves when they need data).
 */
import raw from '../generated/registries.json';
import type {
  AlgorithmRecord,
  CaseRecord,
  ProblemRecord,
  Registries,
  SourceRecord,
  TopicRecord,
  IdEntry,
} from './types';

export const R = raw as unknown as Registries;

export const counts = R.meta.counts;

export function topicsByDomain(domain: string): TopicRecord[] {
  return R.topics.filter((t) => t.domain === domain);
}

export const DOMAINS: string[] = [...new Set(R.topics.map((t) => t.domain))].sort();

/** Domain → accent CSS custom property (from design-tokens chapter_accents). */
export function domainAccent(domain: string): string {
  const map: Record<string, string> = {
    Foundations: '--accent-foundations',
    Mathematics: '--accent-math',
    'Data Structures': '--accent-arrays',
    Trees: '--accent-trees',
    Graphs: '--accent-graphs',
    'Design Paradigms': '--accent-recursion',
    Algorithms: '--accent-search',
    'Advanced Data Structures': '--accent-trees',
    'Advanced Algorithms': '--accent-search',
    Systems: '--accent-systems',
    'Operating Systems': '--accent-systems',
    Databases: '--accent-systems',
    Compilers: '--accent-systems',
    Networking: '--accent-systems',
    'Distributed Computing': '--accent-systems',
    AI: '--accent-ai',
    'Machine Learning': '--accent-ai',
    'Deep Learning': '--accent-ai',
    'Large Language Models': '--accent-ai',
    'GPU Computing': '--accent-ai',
    'Quantum Computing': '--accent-frontier',
    'Research Frontier': '--accent-frontier',
    Specialized: '--accent-frontier',
    'Scientific Computing': '--accent-math',
  };
  return map[domain] ?? '--accent-foundations';
}

export function lookup(id: string): IdEntry | undefined {
  return R.idIndex[id];
}

export function topicBySlug(slug: string): TopicRecord | undefined {
  return R.topics.find((t) => t.slug === slug);
}

export function algorithmBySlug(slug: string): AlgorithmRecord | undefined {
  return R.algorithms.find((a) => a.slug === slug);
}

export function caseById(id: string): CaseRecord | undefined {
  return R.cases.find((c) => c.id === id);
}

export function sourceById(id: string): SourceRecord | undefined {
  return R.sources.find((s) => s.id === id);
}

export function problemById(id: string): ProblemRecord | undefined {
  return R.problems.find((p) => p.id === id);
}

/** All canonical ids a topic record answers to (id + code_ids). */
export function topicIds(t: TopicRecord): Set<string> {
  return new Set([t.id, ...(t.code_ids ?? [])]);
}

/** Outgoing relationships (entity → other) for a set of ids. */
export function relationshipsFor(ids: Set<string>) {
  return R.relationships.filter((r) => ids.has(r.source) || ids.has(r.target));
}

/** Prerequisite edges touching a set of ids (both directions). */
export function prerequisitesFor(ids: Set<string>) {
  return R.prerequisites.filter((p) => ids.has(p.source) || ids.has(p.target));
}

/** Problems that reference any of the given ids. */
export function problemsFor(ids: Set<string>): ProblemRecord[] {
  return R.problems.filter(
    (p) =>
      (p.topics ?? []).some((t) => ids.has(t)) ||
      (p.canonical_topic_id ? ids.has(p.canonical_topic_id) : false),
  );
}

/** Visualizations targeting any of the given ids. */
export function visualizationsFor(ids: Set<string>): VisualizationRecordLike[] {
  return R.visualizations.filter((v) => ids.has(v.target_entity));
}

type VisualizationRecordLike = Registries['visualizations'][number];

/** Sources referenced by a topic/case/problem record. */
export function sourcesFor(sourceIds: string[]): SourceRecord[] {
  return sourceIds.map((id) => sourceById(id)).filter((s): s is SourceRecord => Boolean(s));
}

/** The 8 flagship showcase units named in IMPLEMENTATION_ORDER (matched by
 *  canonical title keywords; only registry-backed matches are returned). */
export const FLAGSHIP_MATCHES: Array<{ label: string; match: (t: TopicRecord) => boolean }> = [
  { label: 'Arrays & Memory', match: (t) => t.slug === 'arrays' },
  { label: 'Linked Lists', match: (t) => /linked list/i.test(t.title) },
  { label: 'Binary Search', match: (t) => /binary search/i.test(t.title) },
  { label: 'Recursion', match: (t) => /^recursion/i.test(t.title) },
  { label: "Dijkstra's Algorithm", match: (t) => /dijkstra/i.test(t.title) },
  { label: 'Dynamic Programming', match: (t) => /dynamic programming/i.test(t.title) },
  { label: 'Segment Trees', match: (t) => /segment tree/i.test(t.title) },
  { label: 'LLM Infrastructure', match: (t) => /kv cache|llm|transformer/i.test(t.title) },
];

export function flagshipTopics(): TopicRecord[] {
  const out: TopicRecord[] = [];
  const seen = new Set<string>();
  for (const { match } of FLAGSHIP_MATCHES) {
    const hit = R.topics.find((t) => match(t) && !seen.has(t.id));
    if (hit) {
      out.push(hit);
      seen.add(hit.id);
    }
  }
  return out;
}

/** Curated learning paths — transcribed verbatim (structure + wording of the
 *  step names) from DSA_UNIVERSE/02_KNOWLEDGE_ARCHITECTURE/LEARNING_PATHS.md. */
export interface LearningPath {
  id: string;
  name: string;
  goal: string;
  steps: string[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'PATH-CURIOUS-001',
    name: 'The Curious Explorer',
    goal: 'First-principles understanding from zero background',
    steps: ['Memory Hierarchy', 'Arrays', 'Linked Lists', 'Binary Search', 'Recursion', 'Trees', 'Graphs', 'Dijkstra', 'DP', 'How LLMs Remember (KV Cache)'],
  },
  {
    id: 'PATH-ACADEMIC-001',
    name: 'Undergraduate CS & GATE',
    goal: 'Formal proofs, recurrences, asymptotic rigor, OS/DB/Compiler theory',
    steps: ['Asymptotics & Induction', 'Core Structures', 'Sorting Lower Bounds', 'Balanced Trees', 'Graph Theory & Flows', 'NP-Completeness', 'OS/DB/Compiler Algorithms'],
  },
  {
    id: 'PATH-INTERVIEW-001',
    name: 'Algorithmic Problem Solving',
    goal: 'Transferable patterns for engineering interviews without rote memorization',
    steps: ['Arrays & Two Pointers', 'Sliding Window', 'Monotonic Stack', 'Binary Search on Answer', 'Trees & LCA', 'Graphs & Shortest Paths', 'DP State Design'],
  },
  {
    id: 'PATH-CP-001',
    name: 'Competitive Programming',
    goal: 'High-speed advanced structures & mathematical techniques',
    steps: ['Prefix/Difference', 'Binary Lifting', 'Segment Trees & Lazy Prop', 'Fenwick Trees', 'DSU Rollback', 'String Hashing/KMP/Z', 'Max Flow', 'Bitmask/Digit DP'],
  },
  {
    id: 'PATH-SYSTEMS-001',
    name: 'Systems, Storage & Databases',
    goal: 'How real infrastructure moves bytes efficiently',
    steps: ['CPU Cache & Alignment', 'Dynamic Arrays (listobject.c)', 'Quicklists (quicklist.c)', "B-Trees & Lehman-Yao (nbtree)", 'LSM-Trees & Bloom Filters', 'Consensus (Raft)'],
  },
  {
    id: 'PATH-AI-LLM-001',
    name: 'AI, Vector Search & LLM Infrastructure',
    goal: 'Algorithms powering modern deep learning & inference',
    steps: ['Linear Algebra & Tensors', 'Autodiff Graphs', 'Skip Lists', 'HNSW Vector Search', 'GPU Memory Hierarchy', 'FlashAttention Tiling', 'PagedAttention KV Cache'],
  },
  {
    id: 'PATH-THEORY-001',
    name: 'Theory & Research Frontier',
    goal: 'Advanced models, lower bounds, and open questions',
    steps: ['Amortized Potential', 'Randomized/Las Vegas', 'Approximation & Online', 'Streaming & Sketches', 'Succinct/External Memory', 'Learning-Augmented & Quantum Algorithms'],
  },
];

/** Best-effort link from a learning-path step label to a canonical topic. */
export function pathStepRoute(step: string): string | null {
  const key = step
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .trim();
  const words = key.split(/\s+/).filter((w) => w.length > 2 && !['and', 'the', 'with'].includes(w));
  if (!words.length) return null;
  let best: { score: number; route: string } | null = null;
  for (const t of R.topics) {
    const hay = `${t.title} ${t.aliases.join(' ')}`.toLowerCase();
    const score = words.filter((w) => hay.includes(w)).length / words.length;
    if (score >= 0.6 && (!best || score > best.score)) best = { score, route: `/topics/${t.slug}` };
  }
  return best?.route ?? null;
}

/**
 * The 12 balanced atlas clusters from the Phase-2 domain atlas — shared by
 * the homepage atlas and the Knowledge Graph domain legend so both always
 * agree on grouping, accent and coverage (all 22 registry domains).
 */
import { R, domainAccent } from './registry';

export interface AtlasCluster {
  name: string;
  icon: string;
  hook: string;
  domains: string[];
  count: number;
  avg: number;
  accent: string;
  href: string;
}

const RAW: Array<{ name: string; icon: string; hook: string; domains: string[] }> = [
  { name: 'Mathematics', icon: 'icon-math', hook: 'Proofs, invariants and the models behind every bound.', domains: ['Mathematics'] },
  { name: 'Algorithms & Paradigms', icon: 'icon-algo', hook: 'Divide, conquer, greed and dynamic programming — with honest complexity.', domains: ['Algorithms', 'Advanced Algorithms', 'Design Paradigms'] },
  { name: 'Data Structures', icon: 'icon-ds', hook: 'Arrays to tries: how layout shapes speed.', domains: ['Data Structures', 'Advanced Data Structures'] },
  { name: 'Trees & Graphs', icon: 'icon-tree', hook: 'Traversals, shortest paths and decomposition.', domains: ['Trees', 'Graphs'] },
  { name: 'Systems & OS', icon: 'icon-systems', hook: 'Schedulers, memory, networks and compilers — the machine under the code.', domains: ['Systems', 'Operating Systems', 'Compilers', 'Networking'] },
  { name: 'Databases & Distributed', icon: 'icon-db', hook: 'Indexes, transactions, replication and consensus.', domains: ['Databases', 'Distributed Computing'] },
  { name: 'AI & Machine Learning', icon: 'icon-ai', hook: 'From linear models to deep networks — the algorithms behind learning.', domains: ['AI', 'Deep Learning'] },
  { name: 'Large Language Models', icon: 'icon-llm', hook: 'Attention, KV caches and the inference stack.', domains: ['Large Language Models'] },
  { name: 'Scientific & Quantum', icon: 'icon-sci', hook: 'Numerical methods, transforms and quantum primitives.', domains: ['Scientific Computing', 'Quantum Computing'] },
  { name: 'Research Frontier', icon: 'icon-frontier', hook: 'Open problems and emerging techniques.', domains: ['Research Frontier'] },
  { name: 'Specialized', icon: 'icon-special', hook: 'Niche structures and curated deep dives.', domains: ['Specialized'] },
  { name: 'Foundations', icon: 'icon-found', hook: 'First principles: how computation actually runs.', domains: ['Foundations'] },
];

export const ATLAS_CLUSTERS: AtlasCluster[] = RAW.map((c) => {
  const topics = R.topics.filter((t) => c.domains.includes(t.domain));
  const avg = topics.length ? topics.reduce((a, t) => a + t.maturity_level, 0) / topics.length : 0;
  return {
    ...c,
    count: topics.length,
    avg,
    accent: domainAccent(c.domains[0]!),
    href: `/explore?domain=${encodeURIComponent(c.domains.join(','))}`,
  };
});

/** Domain → owning atlas cluster (first match wins — domains are unique to one cluster). */
const DOMAIN_TO_CLUSTER = new Map<string, AtlasCluster>();
for (const c of ATLAS_CLUSTERS) for (const d of c.domains) DOMAIN_TO_CLUSTER.set(d, c);

export function clusterOfDomain(domain: string): AtlasCluster {
  return DOMAIN_TO_CLUSTER.get(domain) ?? ATLAS_CLUSTERS[ATLAS_CLUSTERS.length - 1]!;
}

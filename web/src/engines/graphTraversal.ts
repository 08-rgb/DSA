/**
 * GraphTraversalEngine — BFS, DFS and Dijkstra step traces on a small
 * deterministic graph. Pure, DOM-free; ≤ 20 nodes per interaction contract.
 */

export interface GraphDef {
  n: number;
  labels: string[];
  edges: Array<{ u: number; v: number; w: number }>;
  /** Undirected edges render both directions (default true for BFS/DFS). */
  undirected?: boolean;
}

export interface GraphStep {
  phase: 'init' | 'enqueue' | 'visit' | 'relax' | 'settle' | 'done';
  current: number | null;
  visiting: number[];
  visited: number[];
  frontier: number[];
  settled: number[];
  dist: (number | null)[];
  prev: (number | null)[];
  activeEdge: { u: number; v: number; w: number } | null;
  edgeAccepted: boolean | null;
  narration: string;
}

function neighbors(g: GraphDef, u: number): Array<{ v: number; w: number }> {
  const out: Array<{ v: number; w: number }> = [];
  for (const e of g.edges) {
    if (e.u === u) out.push({ v: e.v, w: e.w });
    if (g.undirected !== false && e.v === u) out.push({ v: e.u, w: e.w });
  }
  return out.sort((a, b) => a.v - b.v);
}

function snap(
  g: GraphDef,
  base: Partial<GraphStep> & { phase: GraphStep['phase']; narration: string },
): GraphStep {
  return {
    current: null,
    visiting: [],
    visited: [],
    frontier: [],
    settled: [],
    dist: new Array<number | null>(g.n).fill(null),
    prev: new Array<number | null>(g.n).fill(null),
    activeEdge: null,
    edgeAccepted: null,
    ...base,
  };
}

export function bfsTrace(g: GraphDef, start: number): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<number>([start]);
  const queue = [start];
  const order: number[] = [];
  const dist: (number | null)[] = new Array<number | null>(g.n).fill(null);
  const prev: (number | null)[] = new Array<number | null>(g.n).fill(null);
  dist[start] = 0;

  steps.push(snap(g, { phase: 'init', frontier: [...queue], dist: [...dist], prev: [...prev], narration: `BFS from ${g.labels[start]}: enqueue start, dist = 0.` }));
  while (queue.length) {
    const u = queue.shift()!;
    order.push(u);
    steps.push(snap(g, {
      phase: 'visit', current: u, visiting: [u], visited: [...order], frontier: [...queue],
      dist: [...dist], prev: [...prev],
      narration: `Dequeue ${g.labels[u]} at distance ${dist[u]} — first visit is the shortest hop path.`,
    }));
    for (const { v, w } of neighbors(g, u)) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        dist[v] = dist[u]! + 1;
        prev[v] = u;
        steps.push(snap(g, {
          phase: 'enqueue', current: u, visiting: [v], visited: [...order], frontier: [...queue],
          dist: [...dist], prev: [...prev], activeEdge: { u, v, w }, edgeAccepted: true,
          narration: `Edge ${g.labels[u]}→${g.labels[v]}: unseen — enqueue at distance ${dist[v]}.`,
        }));
      }
    }
  }
  steps.push(snap(g, { phase: 'done', visited: order, dist: [...dist], prev: [...prev], narration: `BFS complete — visit order ${order.map((i) => g.labels[i]).join(' → ')}. Every edge crossed at most once: O(V + E).` }));
  return steps;
}

export function dfsTrace(g: GraphDef, start: number): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<number>();
  const order: number[] = [];
  const prev: (number | null)[] = new Array<number | null>(g.n).fill(null);
  steps.push(snap(g, { phase: 'init', narration: `DFS from ${g.labels[start]}: depth-first stack discipline.` }));
  const walk = (u: number, parent: number | null): void => {
    visited.add(u);
    order.push(u);
    steps.push(snap(g, {
      phase: 'visit', current: u, visiting: [u], visited: [...order], prev: [...prev],
      narration: `Descend into ${g.labels[u]}${parent !== null ? ` via ${g.labels[parent]}` : ''} — recurse.`,
    }));
    for (const { v, w } of neighbors(g, u)) {
      if (!visited.has(v)) {
        prev[v] = u;
        steps.push(snap(g, {
          phase: 'relax', current: u, visiting: [v], visited: [...order], prev: [...prev],
          activeEdge: { u, v, w }, edgeAccepted: true,
          narration: `Tree edge ${g.labels[u]}→${g.labels[v]} — recurse deeper.`,
        }));
        walk(v, u);
      } else {
        steps.push(snap(g, {
          phase: 'relax', current: u, visited: [...order], prev: [...prev], activeEdge: { u, v, w }, edgeAccepted: false,
          narration: `${g.labels[v]} already visited — skip ${g.labels[u]}→${g.labels[v]} (back/cross edge).`,
        }));
      }
    }
  };
  walk(start, null);
  steps.push(snap(g, { phase: 'done', visited: order, prev: [...prev], narration: `DFS complete — order ${order.map((i) => g.labels[i]).join(' → ')}.` }));
  return steps;
}

export function dijkstraTrace(g: GraphDef, start: number): GraphStep[] {
  const steps: GraphStep[] = [];
  const dist: (number | null)[] = new Array(g.n).fill(null);
  const prev: (number | null)[] = new Array(g.n).fill(null);
  const settled = new Set<number>();
  dist[start] = 0;

  steps.push(snap(g, { phase: 'init', dist: [...dist], prev: [...prev], narration: `Dijkstra from ${g.labels[start]}: dist[${g.labels[start]}] = 0, all others ∞.` }));

  while (settled.size < g.n) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < g.n; i++) {
      if (!settled.has(i) && dist[i] !== null && dist[i]! < best) {
        best = dist[i]!;
        u = i;
      }
    }
    if (u === -1) break; // remaining vertices unreachable
    settled.add(u);
    steps.push(snap(g, {
      phase: 'settle', current: u, settled: [...settled], dist: [...dist], prev: [...prev],
      narration: `Settle ${g.labels[u]} at distance ${dist[u]} — its distance is now final (greedy choice over ${g.n - settled.size} candidates).`,
    }));
    for (const { v, w } of neighbors(g, u)) {
      if (settled.has(v)) continue;
      const alt = dist[u]! + w;
      const before = dist[v];
      const relax = before === null || alt < before;
      if (relax) {
        dist[v] = alt;
        prev[v] = u;
      }
      steps.push(snap(g, {
        phase: relax === true ? 'relax' : 'visit', current: u, settled: [...settled], dist: [...dist], prev: [...prev],
        activeEdge: { u, v, w }, edgeAccepted: relax,
        narration: relax
          ? `Relax ${g.labels[u]}→${g.labels[v]}: ${before === null ? '∞' : before} → ${alt} via weight ${w}.`
          : `No improve: ${g.labels[u]}→${g.labels[v]} gives ${dist[u]! + w} ≥ ${before}.`,
      }));
    }
  }
  steps.push(snap(g, {
    phase: 'done', settled: [...settled], dist: [...dist], prev: [...prev],
    narration: `Dijkstra complete — shortest distances ${dist.map((d, i) => `${g.labels[i]}=${d === null ? '∞' : d}`).join(', ')}. Requires non-negative weights.`,
  }));
  return steps;
}

/** Reference shortest paths (Bellman-Ford relaxation) for engine tests. */
export function referenceDistances(g: GraphDef, start: number): (number | null)[] {
  const dist: (number | null)[] = new Array(g.n).fill(null);
  dist[start] = 0;
  for (let i = 0; i < g.n - 1; i++) {
    let changed = false;
    for (const e of g.edges) {
      const pairs: Array<[number, number]> = [[e.u, e.v]];
      if (g.undirected !== false) pairs.push([e.v, e.u]);
      for (const [a, b] of pairs) {
        if (dist[a] !== null && (dist[b] === null || dist[a]! + e.w < dist[b]!)) {
          dist[b] = dist[a]! + e.w;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  return dist;
}

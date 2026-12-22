import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { R } from '../../lib/registry';
import { ATLAS_CLUSTERS, clusterOfDomain, type AtlasCluster } from '../../lib/atlas';
import { topicLessonMap, algLessonMap } from '../../lib/book.mjs';

/* ------------------------------------------------------------------ data */

interface GNode {
  id: string;
  /** Position in the node list — what lands in HTML (ids never do). */
  idx?: number;
  label: string;
  kind: 'topic' | 'algorithm';
  route: string;
  domain: string;
  cluster: AtlasCluster;
  layer: number;
  status: string;
  maturity?: number;
}
interface GEdge {
  source: string;
  target: string;
  relation: string;
  prereq: boolean;
}

/** Six layered-DAG rows — domain → row, refined along prerequisite edges. */
const LAYER_NAMES = [
  'Foundations & math',
  'Core data structures',
  'Search & sort',
  'Trees, graphs & DP',
  'Systems, DB & compilers',
  'AI, LLM & frontier',
];
const TOPIC_LAYER: Record<string, number> = {
  Foundations: 0, Mathematics: 0,
  'Data Structures': 1, 'Advanced Data Structures': 1, Specialized: 1,
  Algorithms: 2, 'Advanced Algorithms': 2,
  Trees: 3, Graphs: 3, 'Design Paradigms': 3,
  Systems: 4, 'Operating Systems': 4, Databases: 4, Compilers: 4, Networking: 4,
  'Distributed Computing': 4, 'Scientific Computing': 4,
  AI: 5, 'Deep Learning': 5, 'Large Language Models': 5, 'Research Frontier': 5, 'Quantum Computing': 5,
};
const FAMILY_LAYER: Record<string, number> = {
  'Number theory': 0,
  'Linked Lists / Functional Graphs': 1, Retrieval: 1,
  Searching: 2, Sorting: 2, Strings: 2, 'Text compression': 2, Transforms: 2, Geometry: 2,
  Graphs: 3, 'Graph search': 3, 'Graphs / AI Search': 3, 'Dynamic programming': 3, 'Sequences / DP': 3,
  'Operating systems': 4, Databases: 4, Compilers: 4, 'Parallel algorithms': 4, Numerics: 4, Graphics: 4,
  AI: 5, Alignment: 5,
};

/** Algorithm families colour via their topic domain. */
const ALGO_DOMAIN: Record<string, string> = {
  'Number theory': 'Mathematics',
  'Linked Lists / Functional Graphs': 'Data Structures',
  Retrieval: 'Data Structures',
  Searching: 'Algorithms',
  Sorting: 'Algorithms',
  Strings: 'Algorithms',
  'Text compression': 'Algorithms',
  Transforms: 'Mathematics',
  Geometry: 'Algorithms',
  Graphs: 'Graphs',
  'Graph search': 'Graphs',
  'Graphs / AI Search': 'Graphs',
  'Dynamic programming': 'Design Paradigms',
  'Sequences / DP': 'Design Paradigms',
  'Operating systems': 'Operating Systems',
  Databases: 'Databases',
  Compilers: 'Compilers',
  'Parallel algorithms': 'Systems',
  Numerics: 'Scientific Computing',
  Graphics: 'Scientific Computing',
  AI: 'AI',
  Alignment: 'Large Language Models',
};

/** Landmark labels always visible at rest — verified canonical titles. */
const LANDMARKS = new Set([
  'Arrays (Static, Dynamic, Multidimensional & Circular)',
  'Linked Lists (Singly, Doubly, Circular & Unrolled)',
  'Stacks & Monotonic Stacks',
  'Hash Tables (Chaining, Open Addressing & SwissTable)',
  'Binary Search',
  'Merge Sort & External k-Way Merge',
  'Binary Trees, BSTs & Self-Balancing Trees (AVL, Red-Black, B-Tree)',
  'B-Trees & B+ Trees (Disk/Page Indexes)',
  'Graphs, Representations & Traversals',
  "Dijkstra's Shortest Path Algorithm",
  'Dynamic Programming (Memoization, Tabulation & Optimization)',
  'Recursion, Call Stacks & Divide-and-Conquer',
  'Segment Trees & Lazy Propagation',
  'CPU, Memory Hierarchy & Computational Models',
  'Operating Systems: Scheduling & Virtual Memory Paging',
  'Database Internals: B-Link Trees & LSM-Trees',
  'Compiler Dominators, SSA Form, Liveness & Graph-Coloring Register Allocation',
  'FlashAttention: IO-Aware Exact Attention with SRM Tiling',
  'PagedAttention & Virtual-Memory KV Caching (vLLM)',
]);
const landmarkOf = (label: string) => LANDMARKS.has(label);

/* --------------------------------------------------------------- geometry */

const ROW_H = 124;
const SPACING = 56;
const PAD_L = 200;
const PAD_R = 104;
const PAD_T = 80;
const PAD_B = 64;
const LABEL_MAX = 30;

interface Pt { x: number; y: number }

/**
 * Deterministic 1-D label relaxation: keep every label inside [lo, hi],
 * enforce pairwise gaps, and pull each label back toward its node anchor.
 * Two full relaxation sweeps + a final spacing/clamp pass — no randomness.
 */
function declutter(anchors: number[], widths: number[], lo: number, hi: number, minGap = 8): number[] {
  const n = anchors.length;
  const xs = [...anchors];
  const clamp = (i: number) => {
    const a = lo + widths[i]! / 2;
    const b = hi - widths[i]! / 2;
    xs[i] = Math.min(b, Math.max(a, xs[i]!));
  };
  for (let iter = 0; iter < 50; iter++) {
    for (let i = 1; i < n; i++) {
      const need = (widths[i - 1]! + widths[i]!) / 2 + minGap;
      const d = need - (xs[i]! - xs[i - 1]!);
      if (d > 0) {
        xs[i - 1] = xs[i - 1]! - d / 2;
        xs[i] = xs[i]! + d / 2;
      }
    }
    for (let i = 0; i < n; i++) {
      clamp(i);
      xs[i] = (xs[i]! + anchors[i]!) / 2; // pull home
    }
  }
  for (let i = 1; i < n; i++) {
    const need = (widths[i - 1]! + widths[i]!) / 2 + minGap;
    if (xs[i]! - xs[i - 1]! < need) xs[i] = xs[i - 1]! + need;
  }
  for (let i = 0; i < n; i++) clamp(i);
  return xs;
}

/* ------------------------------------------------------------------- BFS */

function bfsPath(from: string, to: string, adjacency: Map<string, string[]>): string[] | null {
  if (from === to) return [from];
  const prev = new Map<string, string>();
  const seen = new Set([from]);
  const queue = [from];
  let head = 0;
  while (head < queue.length) {
    const x = queue[head++]!;
    for (const y of adjacency.get(x) ?? []) {
      if (seen.has(y)) continue;
      seen.add(y);
      prev.set(y, x);
      if (y === to) {
        const path = [to];
        let c = to;
        while (c !== from) {
          c = prev.get(c)!;
          path.push(c);
        }
        return path.reverse();
      }
      queue.push(y);
    }
  }
  return null;
}

/* -------------------------------------------------------------- component */

/**
 * Interactive Knowledge Graph — layered deterministic DAG layout, pan/zoom
 * with explicit controls, clickable domain legend, BFS learning-path tracer,
 * roving-keyboard traversal with a list equivalent, inspector with calm
 * title-case typography, and edge counts computed from the ACTUAL rendered
 * dataset (never raw registry totals).
 */
export default function KnowledgeGraph() {
  const [showRels, setShowRels] = useState(true);
  const [showPrereq, setShowPrereq] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [spot, setSpot] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [path, setPath] = useState<{ nodes: string[]; directed: boolean } | null>(null);
  const [fromId, setFromId] = useState('TOP-MEMORY-HIERARCHY-001');
  const [toId, setToId] = useState('AI-ATTN-FLASH-001');
  const [traceMsg, setTraceMsg] = useState<string | null>(null);
  const [view, setView] = useState({ k: 1, tx: 0, ty: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });

  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fittedRef = useRef(false);
  const dragRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  /* ---- nodes + edges (static import; toggles filter at render) ---- */
  const { nodes, allEdges } = useMemo(() => {
    const nodes: GNode[] = [];
    const byId = new Map<string, GNode>();
    const tm = topicLessonMap() as Map<string, string>;
    const am = algLessonMap() as Map<string, string>;
    for (const t of R.topics) {
      const n: GNode = {
        id: t.id, label: t.title, kind: 'topic', route: tm.get(t.slug) ?? '/',
        domain: t.domain, cluster: clusterOfDomain(t.domain),
        layer: TOPIC_LAYER[t.domain] ?? 2, status: t.status, maturity: t.maturity_level,
      };
      nodes.push(n);
      byId.set(t.id, n);
      for (const cid of t.code_ids ?? []) byId.set(cid, n);
    }
    for (const a of R.algorithms) {
      const n: GNode = {
        id: a.id, label: a.title, kind: 'algorithm', route: am.get(a.slug) ?? '/',
        domain: a.family,
        cluster: clusterOfDomain(ALGO_DOMAIN[a.family] ?? 'Algorithms'),
        layer: FAMILY_LAYER[a.family] ?? 2, status: a.status,
      };
      nodes.push(n);
      byId.set(a.id, n);
      for (const cid of a.code_ids ?? []) byId.set(cid, n);
    }
    nodes.forEach((n, i) => { n.idx = i; });
    const allEdges: GEdge[] = [];
    for (const p of R.prerequisites) {
      if (byId.has(p.source) && p.source !== p.target && byId.has(p.target)) {
        allEdges.push({ source: p.source, target: p.target, relation: 'prerequisite-of', prereq: true });
      }
    }
    for (const r of R.relationships) {
      if (byId.has(r.source) && r.source !== r.target && byId.has(r.target)) {
        allEdges.push({ source: r.source, target: r.target, relation: r.relation, prereq: false });
      }
    }
    // Refine rows along the DAG: a target sits at least one row below its prereqs.
    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (const e of allEdges) {
        if (!e.prereq) continue;
        const s = byId.get(e.source);
        const t = byId.get(e.target);
        if (s && t && t.layer < Math.min(5, s.layer + 1)) {
          t.layer = Math.min(5, s.layer + 1);
          moved = true;
        }
      }
      if (!moved) break;
    }
    return { nodes, allEdges };
  }, []);

  const edges = useMemo(
    () => allEdges.filter((e) => (e.prereq ? showPrereq : showRels)),
    [allEdges, showPrereq, showRels],
  );

  /* ---- layered layout (deterministic) ---- */
  const { positions, world } = useMemo(() => {
    const byLayer: GNode[][] = Array.from({ length: 6 }, () => []);
    for (const n of nodes) byLayer[n.layer]!.push(n);
    const clusterIdx = new Map(ATLAS_CLUSTERS.map((c, i) => [c.name, i]));
    for (const row of byLayer) {
      row.sort((a, b) =>
        (clusterIdx.get(a.cluster.name) ?? 99) - (clusterIdx.get(b.cluster.name) ?? 99) ||
        a.label.localeCompare(b.label));
    }
    const maxCount = Math.max(...byLayer.map((r) => r.length), 1);
    const worldW = PAD_L + maxCount * SPACING + PAD_R;
    const worldH = PAD_T + 6 * ROW_H + PAD_B;
    const centerX = PAD_L + (maxCount * SPACING) / 2;
    const positions: Record<string, Pt> = {};
    byLayer.forEach((row, layer) => {
      const y = PAD_T + layer * ROW_H + ROW_H / 2;
      const startX = centerX - ((row.length - 1) * SPACING) / 2;
      row.forEach((n, i) => {
        positions[n.id] = { x: startX + i * SPACING, y };
      });
    });
    return { positions, world: { w: worldW, h: worldH } };
  }, [nodes]);

  /* ---- canvas box size (CSS pins the height → zero layout jump) ---- */
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fitView = useCallback(() => {
    if (!size.w || !size.h) return;
    const k = Math.min(size.w / world.w, size.h / world.h) * 0.97;
    setView({ k, tx: (size.w - world.w * k) / 2, ty: (size.h - world.h * k) / 2 });
  }, [size, world]);

  useEffect(() => {
    if (!fittedRef.current && size.w > 0 && size.h > 0) {
      fittedRef.current = true;
      fitView();
    }
  }, [size, fitView]);

  const zoomAt = useCallback((factor: number, mx: number, my: number) => {
    setView((v) => {
      const k = Math.min(6, Math.max(0.2, v.k * factor));
      const scale = k / v.k;
      return { k, tx: mx - (mx - v.tx) * scale, ty: my - (my - v.ty) * scale };
    });
  }, []);

  const zoomBy = useCallback((factor: number) => {
    zoomAt(factor, size.w / 2, size.h / 2);
  }, [zoomAt, size]);

  const fitSelection = useCallback(() => {
    if (!selected || !size.w) return;
    const p = positions[selected];
    if (!p) return;
    const k = Math.min(3.2, Math.max(1.4, size.w / 900));
    setView({ k, tx: size.w / 2 - p.x * k, ty: size.h / 2 - p.y * k });
  }, [selected, positions, size]);

  /* wheel zoom — native, non-passive so the page never scrolls */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0016), e.clientX - rect.left, e.clientY - rect.top);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [zoomAt, size.w]);

  /* ---- selection helpers ---- */
  const byId = useMemo(() => {
    const m = new Map<string, GNode>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  const ego = useMemo(() => {
    if (!selected) return null;
    const neighborIds = new Set<string>([selected]);
    const incident: GEdge[] = [];
    for (const e of edges) {
      if (e.source === selected || e.target === selected) {
        neighborIds.add(e.source);
        neighborIds.add(e.target);
        incident.push(e);
      }
    }
    const chain: string[] = [];
    const seen = new Set<string>([selected]);
    let cursor = selected;
    while (chain.length < 6) {
      const incoming = edges.find((e) => e.prereq && e.target === cursor && !seen.has(e.source));
      if (!incoming) break;
      chain.push(incoming.source);
      seen.add(incoming.source);
      cursor = incoming.source;
    }
    return { neighborIds, incident, chain };
  }, [selected, edges]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return new Set<string>();
    return new Set(
      nodes.filter((n) => n.label.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)).map((n) => n.id),
    );
  }, [query, nodes]);

  const pathSet = useMemo(() => new Set(path?.nodes ?? []), [path]);
  const pathEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    if (!path) return keys;
    for (let i = 0; i < path.nodes.length - 1; i++) keys.add(`${path.nodes[i]}>${path.nodes[i + 1]}`);
    return keys;
  }, [path]);

  const dimmed = useCallback(
    (n: GNode) => {
      if (spot && n.cluster.name !== spot) return true;
      if (path) return !pathSet.has(n.id);
      if (selected && ego && !ego.neighborIds.has(n.id)) return true;
      if (matches.size > 0 && !matches.has(n.id)) return true;
      return false;
    },
    [spot, path, pathSet, selected, ego, matches],
  );

  /* ---- labels: collect per row, relax horizontally, never clip ---- */
  const labels = useMemo(() => {
    type Item = { id: string; ax: number; y: number; text: string; big: boolean };
    const rows: Item[][] = Array.from({ length: 6 }, () => []);
    for (const n of nodes) {
      const p = positions[n.id];
      if (!p || dimmed(n)) continue;
      const interesting =
        n.id === selected || matches.has(n.id) || (ego?.neighborIds.has(n.id) ?? false) || landmarkOf(n.label);
      if (!interesting) continue;
      const text = n.label.length > LABEL_MAX ? n.label.slice(0, LABEL_MAX - 1) + '…' : n.label;
      rows[n.layer]!.push({ id: n.id, ax: p.x, y: p.y, text, big: n.id === selected });
    }
    const out: Array<Item & { x: number }> = [];
    rows.forEach((row) => {
      if (!row.length) return;
      row.sort((a, b) => a.ax - b.ax);
      const widths = row.map((r) => r.text.length * 6.15 + 12);
      const xs = declutter(row.map((r) => r.ax), widths, 14, world.w - 14);
      row.forEach((r, i) => out.push({ ...r, x: xs[i]!, y: r.y - 15 }));
    });
    return out;
  }, [nodes, positions, selected, matches, ego, dimmed, world]);

  /* ---- path tracer ---- */
  const adjacency = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of allEdges) {
      if (!e.prereq) continue;
      if (!m.has(e.source)) m.set(e.source, []);
      m.get(e.source)!.push(e.target);
    }
    return m;
  }, [allEdges]);

  const runTrace = useCallback(() => {
    const directed = bfsPath(fromId, toId, adjacency);
    if (directed) {
      setPath({ nodes: directed, directed: true });
      setTraceMsg(`Shortest prerequisite chain: ${directed.length} steps.`);
      setSelected(null);
      return;
    }
    // Honest fallback — direction ignored, still only the prerequisite DAG.
    const undirected = new Map<string, string[]>();
    for (const [k, vs] of adjacency) {
      if (!undirected.has(k)) undirected.set(k, []);
      for (const v of vs) {
        undirected.get(k)!.push(v);
        if (!undirected.has(v)) undirected.set(v, []);
        undirected.get(v)!.push(k);
      }
    }
    const u = bfsPath(fromId, toId, undirected);
    if (u) {
      setPath({ nodes: u, directed: false });
      setTraceMsg('No prerequisite chain in this direction — showing the undirected route through the DAG.');
      setSelected(null);
      return;
    }
    setPath(null);
    setTraceMsg('These two nodes are not connected through the prerequisite DAG.');
  }, [fromId, toId, adjacency]);

  const clearAll = useCallback(() => {
    setPath(null);
    setTraceMsg(null);
    setSelected(null);
    setSpot(null);
    setQuery('');
  }, []);

  /* ---- keyboard: roving focus, spatial arrows, Enter, Escape ---- */
  const focusNode = useCallback((id: string) => {
    setFocusId(id);
    const active = document.activeElement;
    if (svgRef.current && (svgRef.current.contains(active) || active === document.body)) {
      const idx = byId.get(id)?.idx;
      if (idx !== undefined) svgRef.current.querySelector<SVGGElement>(`[data-node-idx="${idx}"]`)?.focus();
    }
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const cur = focusId ?? selected ?? nodes[0]?.id;
      if (!cur) return;
      const p = positions[cur];
      if (!p) return;
      const dirs: Record<string, [number, number]> = {
        ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1],
      };
      if (dirs[e.key]) {
        e.preventDefault();
        const [dx, dy] = dirs[e.key]!;
        let best: { id: string; score: number } | null = null;
        for (const n of nodes) {
          if (n.id === cur) continue;
          const q = positions[n.id]!;
          const along = (q.x - p.x) * dx + (q.y - p.y) * dy;
          if (along <= 4) continue;
          const across = Math.abs((q.x - p.x) * dy - (q.y - p.y) * dx);
          const score = along + across * 2.4;
          if (!best || score < best.score) best = { id: n.id, score };
        }
        if (best) focusNode(best.id);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelected(null);
        setPath(null);
        setTraceMsg(null);
      }
    },
    [focusId, selected, nodes, positions, focusNode],
  );

  const edgeCounts = useMemo(() => {
    const prereq = edges.filter((e) => e.prereq).length;
    return { prereq, rels: edges.length - prereq, total: edges.length };
  }, [edges]);

  const nodeOptions = useMemo(
    () => [...nodes].sort((a, b) => a.label.localeCompare(b.label)),
    [nodes],
  );

  const ready = size.w > 0;
  const selectedNode = selected ? byId.get(selected) : undefined;

  return (
    <div className="graph-wrap">
      <div>
        <div className="filters" role="group" aria-label="Graph controls">
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Find node…" aria-label="Find node"
          />
          <button type="button" className="chip" aria-pressed={showPrereq} onClick={() => setShowPrereq((v) => !v)}>
            prerequisite edges
          </button>
          <button type="button" className="chip" aria-pressed={showRels} onClick={() => setShowRels((v) => !v)}>
            conceptual relationships
          </button>
          <span className="zoom-controls" role="group" aria-label="Zoom and pan">
            <button type="button" className="chip" data-zoom-in onClick={() => zoomBy(1.25)} aria-label="Zoom in">Zoom +</button>
            <button type="button" className="chip" data-zoom-out onClick={() => zoomBy(0.8)} aria-label="Zoom out">Zoom −</button>
            <button type="button" className="chip" data-zoom-reset onClick={fitView}>Reset View</button>
            <button type="button" className="chip" data-zoom-fit disabled={!selected} onClick={fitSelection}>Fit Selection</button>
          </span>
          <button type="button" className="chip" onClick={clearAll}>Clear</button>
        </div>

        <div className="graph-tracer" role="group" aria-label="Trace shortest learning path">
          <label className="meta" htmlFor="trace-from">Trace path from</label>
          <select
            id="trace-from"
            value={String(Math.max(0, nodeOptions.findIndex((n) => n.id === fromId)))}
            onChange={(e) => setFromId(nodeOptions[Number(e.target.value)]?.id ?? fromId)}
            aria-label="Path start node"
          >
            {nodeOptions.map((n, i) => <option key={n.id} value={String(i)}>{n.label}</option>)}
          </select>
          <span aria-hidden="true" className="tracer-arrow">→</span>
          <label className="meta" htmlFor="trace-to">to</label>
          <select
            id="trace-to"
            value={String(Math.max(0, nodeOptions.findIndex((n) => n.id === toId)))}
            onChange={(e) => setToId(nodeOptions[Number(e.target.value)]?.id ?? toId)}
            aria-label="Path end node"
          >
            {nodeOptions.map((n, i) => <option key={n.id} value={String(i)}>{n.label}</option>)}
          </select>
          <button type="button" className="btn primary" data-trace-run onClick={runTrace}>Trace path</button>
          {path && (
            <button type="button" className="chip" data-trace-clear onClick={() => { setPath(null); setTraceMsg(null); }}>
              clear path
            </button>
          )}
        </div>
        {traceMsg && <p className="meta" data-trace-msg role="status">{traceMsg}</p>}

        <div className="graph-legend" role="group" aria-label="Domain legend — spotlight one cluster">
          {ATLAS_CLUSTERS.map((c) => (
            <button
              key={c.name}
              type="button"
              className="legend-chip"
              data-legend={c.name}
              aria-pressed={spot === c.name}
              title={`${c.count} topics · ${c.domains.join(', ')}`}
              onClick={() => setSpot((s) => (s === c.name ? null : c.name))}
            >
              <span className="legend-swatch" style={{ background: `var(${c.accent})` }} aria-hidden="true" />
              {c.name}
              <span className="legend-count">{c.count}</span>
            </button>
          ))}
        </div>

        <div className="graph-canvas" data-graph-canvas ref={canvasRef}>
          {!ready && (
            <div className="graph-loading" role="status" aria-live="polite">
              <p className="empty">Loading knowledge graph…</p>
            </div>
          )}
          {ready && (
            <svg
              ref={svgRef}
              viewBox={`0 0 ${size.w} ${size.h}`}
              role="group"
              aria-label={`Layered knowledge graph: ${nodes.length} nodes, ${edgeCounts.total} rendered edges (${edgeCounts.prereq} prerequisite, ${edgeCounts.rels} relationships). Arrow keys move between nodes, Enter selects, Escape clears.`}
              className="graph-svg"
              onKeyDown={onKeyDown}
              onPointerDown={(e) => {
                if ((e.target as Element).closest('[data-node-idx]')) return;
                dragRef.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
              }}
              onPointerMove={(e) => {
                const d = dragRef.current;
                if (!d) return;
                setView((v) => ({ ...v, tx: d.tx + (e.clientX - d.x), ty: d.ty + (e.clientY - d.y) }));
              }}
              onPointerUp={() => { dragRef.current = null; }}
              onPointerLeave={() => { dragRef.current = null; }}
            >
              <defs>
                <marker id="kg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--ink-secondary)" />
                </marker>
                <marker id="kg-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--focus-ring)" />
                </marker>
              </defs>

              <g transform={`translate(${view.tx},${view.ty}) scale(${view.k})`}>
                {/* layer bands + row headings */}
                {LAYER_NAMES.map((name, layer) => {
                  const y = PAD_T + layer * ROW_H;
                  return (
                    <g key={name} data-layer-band={layer}>
                      {layer % 2 === 0 && (
                        <rect x={10} y={y + 6} width={world.w - 20} height={ROW_H - 12} rx={12}
                          fill="var(--surface-canvas)" opacity={0.6} />
                      )}
                      <text x={24} y={y + ROW_H / 2 + 4} fontSize={12.5} fontWeight={650}
                        fill="var(--ink-secondary)"
                        style={{ paintOrder: 'stroke', stroke: 'var(--surface-card)', strokeWidth: 4, pointerEvents: 'none' }}>
                        {name}
                      </text>
                    </g>
                  );
                })}

                {/* edges */}
                {edges.map((e, i) => {
                  const a = positions[e.source];
                  const b = positions[e.target];
                  if (!a || !b) return null;
                  const hot = (selected && (e.source === selected || e.target === selected)) ||
                    (path && pathEdgeKeys.has(`${e.source}>${e.target}`));
                  const dim =
                    (selected && !hot) ||
                    (path && !hot) ||
                    (spot && !(byId.get(e.source)?.cluster.name === spot && byId.get(e.target)?.cluster.name === spot)) ||
                    (matches.size > 0 && !(matches.has(e.source) || matches.has(e.target)));
                  return (
                    <line
                      key={`e${i}`}
                      data-edge
                      data-edge-kind={e.prereq ? 'prereq' : 'rel'}
                      x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                      stroke={hot ? 'var(--focus-ring)' : e.prereq ? 'var(--status-success)' : 'var(--border-subtle)'}
                      strokeWidth={hot ? 2.6 : e.prereq ? 1.5 : 1}
                      strokeDasharray={e.prereq ? '5 4' : undefined}
                      opacity={dim ? 0.08 : hot ? 1 : 0.5}
                      markerEnd={hot ? 'url(#kg-arrow-hot)' : e.prereq ? 'url(#kg-arrow)' : undefined}
                    />
                  );
                })}

                {/* nodes */}
                {nodes.map((n) => {
                  const p = positions[n.id];
                  if (!p) return null;
                  const isSelected = n.id === selected;
                  const inPath = pathSet.has(n.id);
                  const isFocus = n.id === focusId;
                  const dim = dimmed(n);
                  const isMatch = matches.has(n.id);
                  const accent = `var(${n.cluster.accent})`;
                  return (
                    <g
                      key={n.id}
                      data-node-idx={n.idx}
                      data-node-kind={n.kind}
                      data-node-cluster={n.cluster.name}
                      data-path-node={inPath ? 'true' : undefined}
                      transform={`translate(${p.x},${p.y})`}
                      style={{ cursor: 'pointer', opacity: dim ? 0.15 : 1 }}
                      tabIndex={(focusId ?? nodes[0]?.id) === n.id ? 0 : -1}
                      role="button"
                      aria-label={`${n.kind === 'topic' ? 'Topic' : 'Algorithm'}: ${n.label}. ${n.cluster.name}.`}
                      aria-pressed={isSelected}
                      onFocus={() => setFocusId(n.id)}
                      onClick={() => setSelected(isSelected ? null : n.id)}
                      onKeyDown={(ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault();
                          setSelected(isSelected ? null : n.id);
                        }
                      }}
                    >
                      {isFocus && <circle r={14.5} fill="none" stroke="var(--focus-ring)" strokeWidth={2} strokeDasharray="3 2.5" />}
                      {isSelected && <circle r={15} fill="none" stroke="var(--focus-ring)" strokeWidth={2.5} />}
                      {inPath && !isSelected && <circle r={13} fill="none" stroke="var(--focus-ring)" strokeWidth={2} />}
                      {n.kind === 'topic' ? (
                        <circle r={isSelected ? 9 : 7.5}
                          fill={isSelected ? 'var(--focus-ring)' : accent}
                          stroke={isMatch ? 'var(--status-warning)' : 'var(--surface-card)'}
                          strokeWidth={isMatch ? 3 : 1.6} />
                      ) : (
                        <rect x={-6.5} y={-6.5} width={13} height={13} rx={2} transform="rotate(45)"
                          fill={isSelected ? 'var(--focus-ring)' : accent}
                          stroke={isMatch ? 'var(--status-warning)' : 'var(--surface-card)'}
                          strokeWidth={isMatch ? 3 : 1.6} />
                      )}
                    </g>
                  );
                })}

                {/* decluttered labels */}
                {labels.map((l) => (
                  <text
                    key={`l-${l.id}`}
                    x={l.x} y={l.y}
                    textAnchor="middle"
                    fontSize={l.big ? 12.5 : 11}
                    fontWeight={l.big ? 750 : 600}
                    fill="var(--ink-primary)"
                    style={{ paintOrder: 'stroke', stroke: 'var(--surface-card)', strokeWidth: 3.5, pointerEvents: 'none' }}
                  >
                    {l.text}
                  </text>
                ))}
              </g>
            </svg>
          )}
        </div>

        <p className="meta graph-footer" data-graph-counts>
          <span data-count-nodes>{nodes.length}</span> nodes ·{' '}
          <span data-count-prereq>{edgeCounts.prereq}</span> prerequisite edges ·{' '}
          <span data-count-rels>{edgeCounts.rels}</span> relationships ·{' '}
          <span data-count-edges>{edgeCounts.total}</span> edges rendered — counted live from the graph above.
          Dashed green = prerequisite DAG (validated acyclic) · grey = conceptual relationships
          (cycles allowed) · circles = topics, diamonds = algorithms. Scroll to zoom, drag to pan.
        </p>

        <details className="graph-a11y-list">
          <summary>Browse the graph as a list (keyboard &amp; screen-reader equivalent)</summary>
          {LAYER_NAMES.map((name, layer) => {
            const row = nodes.filter((n) => n.layer === layer).sort((a, b) => a.label.localeCompare(b.label));
            if (!row.length) return null;
            return (
              <div key={name}>
                <h3>{name}</h3>
                <ul>
                  {row.map((n) => (
                    <li key={n.id}>
                      <button type="button" className="chip" data-list-node={n.idx} onClick={() => setSelected(n.id)}>
                        {n.label} <span className="meta">({n.kind})</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </details>
      </div>

      <aside className="panel graph-inspector" aria-live="polite">
        <h2>Node inspector</h2>

        {path && (
          <div className="path-panel" data-path-panel>
            <p className="meta" style={{ margin: '0 0 .4rem' }}>
              {path.directed
                ? `Shortest prerequisite chain — ${path.nodes.length} steps.`
                : 'Undirected route through the prerequisite DAG (no directed chain exists).'}
            </p>
            <ol data-path-steps>
              {path.nodes.map((id, i) => (
                <li key={id}>
                  <button type="button" className="chip" onClick={() => { setSelected(id); setPath(null); }}>
                    <span className="meta">{i + 1}.</span> {byId.get(id)?.label ?? id}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}

        {!selectedNode && !path && (
          <p className="meta" style={{ margin: 0 }}>
            Select a node to trace its prerequisites upward, list direct relationships, and jump
            to the canonical page — or trace a learning path between two nodes above.
          </p>
        )}

        {selectedNode && (
          <div data-inspector-node>
            <div className="chip-row" style={{ marginBottom: '.4rem' }}>
              <span className="badge accent">{selectedNode.kind}</span>
            </div>
            <h3 data-inspector-title>{selectedNode.label}</h3>
            <p className="meta" data-inspector-summary style={{ margin: '.15rem 0 .3rem' }}>
              {selectedNode.kind} · {selectedNode.cluster.name} · {selectedNode.domain}
            </p>
            <div className="btn-row" style={{ margin: '.6rem 0' }}>
              <a className="btn primary" href={selectedNode.route}>Open the lesson →</a>
            </div>

            {ego && ego.chain.length > 0 && (
              <>
                <h3 className="inspector-sub">Prerequisite path (up the DAG)</h3>
                <ol style={{ paddingLeft: '1.1rem', fontSize: '.85rem', margin: 0 }}>
                  {ego.chain.map((id) => (
                    <li key={id} style={{ margin: '.25rem 0' }}>
                      <button type="button" className="chip" onClick={() => setSelected(id)}>
                        {byId.get(id)?.label ?? id}
                      </button>
                    </li>
                  ))}
                  <li style={{ margin: '.25rem 0' }}><strong>{selectedNode.label}</strong></li>
                </ol>
              </>
            )}

            <h3 className="inspector-sub">Direct edges ({ego?.incident.length ?? 0})</h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: '.83rem', maxHeight: '26vh', overflowY: 'auto' }}>
              {(ego?.incident ?? []).map((e, i) => {
                const otherId = e.source === selected ? e.target : e.source;
                const other = byId.get(otherId);
                return (
                  <li key={i} style={{ margin: '.3rem 0' }}>
                    <span className="badge" title="relation">{e.relation.replaceAll('_', ' ')}</span>{' '}
                    <button type="button" className="chip" onClick={() => setSelected(otherId)}>
                      {other?.label ?? otherId}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

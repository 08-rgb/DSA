import { useEffect, useMemo, useRef, useState } from 'react';

interface Node {
  id: string;
  label: string;
  kind: 'topic' | 'algorithm';
  route: string;
  domain: string;
}
interface Edge {
  source: string;
  target: string;
  relation: 'prerequisite-of' | string;
}

/** Deterministic PRNG so the layout is stable across reloads. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ego-centric knowledge graph: topics + algorithms as nodes, prerequisite DAG
 * and conceptual relationships as edges, deterministic force layout computed
 * in a single pass at mount (no d3 dependency — layout math only).
 */
export default function KnowledgeGraph() {
  const [data, setData] = useState<{ nodes: Node[]; edges: Edge[] } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [showRels, setShowRels] = useState(true);
  const [showPrereq, setShowPrereq] = useState(true);
  const [query, setQuery] = useState('');
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let cancelled = false;
    import('../../generated/registries.json').then((mod) => {
      if (cancelled) return;
      const R = mod as any;
      const nodes: Node[] = [];
      const byId = new Map<string, Node>();
      for (const t of R.topics) {
        const n: Node = { id: t.id, label: t.title, kind: 'topic', route: `/topics/${t.slug}`, domain: t.domain };
        nodes.push(n);
        byId.set(t.id, n);
        for (const cid of t.code_ids ?? []) byId.set(cid, n);
      }
      for (const a of R.algorithms) {
        const n: Node = { id: a.id, label: a.title, kind: 'algorithm', route: `/algorithms/${a.slug}`, domain: a.family };
        nodes.push(n);
        byId.set(a.id, n);
      }
      const edges: Edge[] = [];
      for (const p of R.prerequisites) {
        if (byId.has(p.source) && byId.has(p.target)) edges.push({ source: p.source, target: p.target, relation: 'prerequisite-of' });
      }
      if (showRels) {
        for (const r of R.relationships) {
          if (byId.has(r.source) && byId.has(r.target) && r.source !== r.target) {
            edges.push({ source: r.source, target: r.target, relation: r.relation });
          }
        }
      }
      setData({ nodes, edges: showPrereq ? edges : edges.filter((e) => e.relation !== 'prerequisite-of') });
    });
    return () => { cancelled = true; };
  }, [showRels, showPrereq]);

  // Force layout (repulsion + springs + centering), deterministic seed.
  useEffect(() => {
    if (!data) return;
    const rand = mulberry32(42);
    const W = 960;
    const H = 640;
    const pos: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
    const n = data.nodes.length;
    data.nodes.forEach((node, i) => {
      const angle = (i / n) * Math.PI * 2;
      pos[node.id] = {
        x: W / 2 + Math.cos(angle) * (240 + rand() * 60),
        y: H / 2 + Math.sin(angle) * (180 + rand() * 50),
        vx: 0,
        vy: 0,
      };
    });
    const index = new Map(data.nodes.map((node, i) => [node.id, i]));
    for (let tick = 0; tick < 320; tick++) {
      const alpha = 1 - tick / 320;
      // repulsion
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = data.nodes[i]!;
          const b = data.nodes[j]!;
          const pa = pos[a.id]!;
          const pb = pos[b.id]!;
          let dx = pa.x - pb.x;
          let dy = pa.y - pb.y;
          let d2 = dx * dx + dy * dy || 0.01;
          if (d2 < 40000) {
            const f = (2600 * alpha) / d2;
            const d = Math.sqrt(d2);
            dx /= d; dy /= d;
            pa.vx += dx * f; pa.vy += dy * f;
            pb.vx -= dx * f; pb.vy -= dy * f;
          }
        }
      }
      // springs
      for (const e of data.edges) {
        const pa = pos[e.source];
        const pb = pos[e.target];
        if (!pa || !pb) continue;
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const rest = e.relation === 'prerequisite-of' ? 90 : 130;
        const f = ((d - rest) * 0.045 * alpha);
        pa.vx += (dx / d) * f; pa.vy += (dy / d) * f;
        pb.vx -= (dx / d) * f; pb.vy -= (dy / d) * f;
      }
      // centering + integrate
      for (const node of data.nodes) {
        const p = pos[node.id]!;
        p.vx += ((W / 2 - p.x) * 0.006) * alpha;
        p.vy += ((H / 2 - p.y) * 0.006) * alpha;
        p.vx *= 0.85; p.vy *= 0.85;
        p.x += p.vx; p.y += p.vy;
        p.x = Math.max(40, Math.min(W - 40, p.x));
        p.y = Math.max(30, Math.min(H - 30, p.y));
      }
      void index;
    }
    const flat: Record<string, { x: number; y: number }> = {};
    for (const [id, p] of Object.entries(pos)) flat[id] = { x: p.x, y: p.y };
    setPositions(flat);
  }, [data]);

  const byId = useMemo(() => {
    const m = new Map<string, Node>();
    data?.nodes.forEach((node) => m.set(node.id, node));
    return m;
  }, [data]);

  // Ego neighborhood of the selection + prerequisite path upward.
  const ego = useMemo(() => {
    if (!selected || !data) return null;
    const neighborIds = new Set<string>([selected]);
    const edges = data.edges.filter((e) => {
      if (e.source === selected || e.target === selected) {
        neighborIds.add(e.source);
        neighborIds.add(e.target);
        return true;
      }
      return false;
    });
    // prerequisite chain upward (prereqs of prereqs)
    const chain: string[] = [];
    let cursor = selected;
    const seen = new Set<string>([selected]);
    while (chain.length < 6) {
      const incoming = data.edges.find((e) => e.relation === 'prerequisite-of' && e.target === cursor && !seen.has(e.source));
      if (!incoming) break;
      chain.push(incoming.source);
      seen.add(incoming.source);
      cursor = incoming.source;
    }
    return { neighborIds, edges, chain };
  }, [selected, data]);

  const matches = useMemo(() => {
    if (!query.trim() || !data) return new Set<string>();
    const q = query.trim().toLowerCase();
    return new Set(
      data.nodes.filter((node) => node.label.toLowerCase().includes(q) || node.id.toLowerCase().includes(q)).map((node) => node.id),
    );
  }, [query, data]);

  if (!data) {
    return <div className="graph-canvas"><p className="empty" style={{ padding: '2rem', color: 'var(--ink-secondary)' }}>Loading knowledge graph…</p></div>;
  }

  const W = 960;
  const H = 640;
  const selectedNode = selected ? byId.get(selected) : undefined;

  return (
    <div className="graph-wrap">
      <div>
        <div className="filters" role="group" aria-label="Graph filters">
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
          {selected && (
            <button type="button" className="chip" onClick={() => setSelected(null)}>
              clear selection
            </button>
          )}
        </div>
        <div className="graph-canvas">
          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Knowledge graph: ${data.nodes.length} nodes, ${data.edges.length} edges. Use the search field and node list for keyboard access.`}>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--ink-secondary)" />
              </marker>
              <marker id="arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--focus-ring)" />
              </marker>
            </defs>
            {data.edges.map((e, i) => {
              const a = positions[e.source];
              const b = positions[e.target];
              if (!a || !b) return null;
              const hot = ego && (e.source === selected || e.target === selected);
              const dim = selected && !hot;
              const isPrereq = e.relation === 'prerequisite-of';
              return (
                <line
                  key={i}
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={hot ? 'var(--focus-ring)' : isPrereq ? 'var(--status-success)' : 'var(--border-subtle)'}
                  strokeWidth={hot ? 2.5 : isPrereq ? 1.6 : 1}
                  strokeDasharray={isPrereq ? '5 4' : undefined}
                  opacity={dim ? 0.12 : hot ? 1 : 0.55}
                  markerEnd={hot ? 'url(#arrow-hot)' : undefined}
                />
              );
            })}
            {data.nodes.map((node) => {
              const p = positions[node.id];
              if (!p) return null;
              const isSelected = node.id === selected;
              const inEgo = ego?.neighborIds.has(node.id);
              const isMatch = matches.has(node.id);
              const dim = (selected && !inEgo) || (matches.size > 0 && !isMatch);
              const r = node.kind === 'algorithm' ? 7 : 9;
              return (
                <g
                  key={node.id}
                  transform={`translate(${p.x},${p.y})`}
                  style={{ cursor: 'pointer', opacity: dim ? 0.22 : 1 }}
                  onClick={() => setSelected(isSelected ? null : node.id)}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setSelected(isSelected ? null : node.id); } }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.kind}: ${node.label}`}
                  aria-pressed={isSelected}
                >
                  <circle
                    r={r}
                    fill={isSelected ? 'var(--focus-ring)' : node.kind === 'algorithm' ? 'var(--accent-search)' : 'var(--accent-graphs)'}
                    stroke={isMatch ? 'var(--status-warning)' : 'var(--surface-card)'}
                    strokeWidth={isMatch ? 3 : 1.5}
                  />
                  {(isSelected || inEgo || isMatch) && (
                    <text y={-14} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-primary)" style={{ paintOrder: 'stroke', stroke: 'var(--surface-card)', strokeWidth: 3 }}>
                      {node.label.length > 34 ? node.label.slice(0, 33) + '…' : node.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <p className="meta" style={{ color: 'var(--ink-secondary)', fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
          Solid green dashed = prerequisite DAG (validated acyclic) · grey = conceptual relationships
          (cycles allowed) · blue = algorithms · click any node for its ego neighborhood.
          {data.nodes.length} nodes, {data.edges.length} edges.
        </p>
      </div>

      <aside className="panel" aria-live="polite" style={{ position: 'sticky', top: '4.6rem' }}>
        <h2>Node inspector</h2>
        {!selectedNode && !query && (
          <p className="meta" style={{ color: 'var(--ink-secondary)', margin: 0 }}>
            Select a node to trace its prerequisites upward, list direct relationships, and jump
            to the canonical page.
          </p>
        )}
        {query && matches.size > 0 && !selectedNode && (
          <ul style={{ listStyle: 'none', margin: '0.4rem 0 0', padding: 0, fontSize: '0.88rem', maxHeight: '30vh', overflowY: 'auto' }}>
            {[...matches].slice(0, 10).map((id) => (
              <li key={id} style={{ margin: '0.3rem 0' }}>
                <button type="button" className="chip" onClick={() => { setSelected(id); setQuery(''); }}>
                  {byId.get(id)?.label ?? id}
                </button>
              </li>
            ))}
          </ul>
        )}
        {selectedNode && (
          <div>
            <span className="badge accent">{selectedNode.kind}</span>
            <h3 style={{ fontFamily: 'var(--font-display)', margin: '0.5rem 0 0.3rem', fontSize: '1.05rem' }}>{selectedNode.label}</h3>
            <code className="badge">{selectedNode.id}</code>
            <p className="meta" style={{ color: 'var(--ink-secondary)' }}>{selectedNode.domain}</p>
            <div className="btn-row" style={{ margin: '0.6rem 0' }}>
              <a className="btn primary" href={selectedNode.route}>Open canonical page →</a>
            </div>
            {ego && ego.chain.length > 0 && (
              <>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-secondary)', margin: '1rem 0 0.4rem' }}>
                  Prerequisite path (up the DAG)
                </h3>
                <ol style={{ paddingLeft: '1.1rem', fontSize: '0.85rem', margin: 0 }}>
                  {ego.chain.map((id) => (
                    <li key={id} style={{ margin: '0.25rem 0' }}>
                      <button type="button" className="chip" onClick={() => setSelected(id)}>{byId.get(id)?.label ?? id}</button>
                    </li>
                  ))}
                  <li style={{ margin: '0.25rem 0' }}><strong>{selectedNode.label}</strong></li>
                </ol>
              </>
            )}
            {ego && (
              <>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-secondary)', margin: '1rem 0 0.4rem' }}>
                  Direct edges ({ego.edges.length})
                </h3>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: '0.83rem', maxHeight: '30vh', overflowY: 'auto' }}>
                  {ego.edges.map((e, i) => {
                    const otherId = e.source === selected ? e.target : e.source;
                    const other = byId.get(otherId);
                    return (
                      <li key={i} style={{ margin: '0.3rem 0' }}>
                        <span className="badge" title="relation">{e.relation}</span>{' '}
                        <button type="button" className="chip" onClick={() => setSelected(otherId)}>{other?.label ?? otherId}</button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

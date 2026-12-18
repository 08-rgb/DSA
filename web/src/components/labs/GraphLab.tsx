import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { bfsTrace, dfsTrace, dijkstraTrace, type GraphDef, type GraphStep } from '../../engines/graphTraversal';

/** Deterministic 6-node demo graph (undirected, non-negative weights). */
const GRAPH: GraphDef = {
  n: 6,
  labels: ['A', 'B', 'C', 'D', 'E', 'F'],
  edges: [
    { u: 0, v: 1, w: 7 },
    { u: 0, v: 2, w: 9 },
    { u: 1, v: 2, w: 10 },
    { u: 1, v: 3, w: 15 },
    { u: 2, v: 3, w: 11 },
    { u: 2, v: 4, w: 6 },
    { u: 3, v: 4, w: 3 },
    { u: 3, v: 5, w: 5 },
    { u: 4, v: 5, w: 8 },
  ],
};

const POS = [
  { x: 70, y: 70 },
  { x: 230, y: 40 },
  { x: 150, y: 150 },
  { x: 330, y: 120 },
  { x: 260, y: 230 },
  { x: 420, y: 210 },
];

type Mode = 'bfs' | 'dfs' | 'dijkstra';

/** BFS/DFS/Dijkstra traversal lab (GraphTraversalEngine). */
export default function GraphLab({ start = 0, initialMode = 'dijkstra' }: { start?: number; initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);

  const steps = useMemo<GraphStep[]>(
    () => (mode === 'bfs' ? bfsTrace(GRAPH, start) : mode === 'dfs' ? dfsTrace(GRAPH, start) : dijkstraTrace(GRAPH, start)),
    [mode, start],
  );

  return (
    <LabShell<GraphStep>
      labId="viz-graph-traversal"
      title={`Graph traversal — ${mode === 'bfs' ? 'BFS' : mode === 'dfs' ? 'DFS' : "Dijkstra's algorithm"}`}
      subtitle={`6 nodes · 9 edges · start ${GRAPH.labels[start]} · limit N ≤ 20 nodes`}
      steps={steps}
      controls={
        <div className="btn-row" role="group" aria-label="Traversal mode">
          {(['bfs', 'dfs', 'dijkstra'] as Mode[]).map((m) => (
            <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m === 'bfs' ? 'BFS' : m === 'dfs' ? 'DFS' : 'Dijkstra'}
            </button>
          ))}
        </div>
      }
      render={(step) => (
        <svg viewBox="0 0 500 270" role="img" aria-label={`Graph state: ${step.narration}`}>
          {GRAPH.edges.map((e, i) => {
            const active = step.activeEdge && ((step.activeEdge.u === e.u && step.activeEdge.v === e.v) || (step.activeEdge.u === e.v && step.activeEdge.v === e.u));
            const a = POS[e.u]!;
            const b = POS[e.v]!;
            const color = active
              ? step.edgeAccepted
                ? 'var(--status-success)'
                : 'var(--status-error)'
              : 'var(--border-subtle)';
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={active ? 3.5 : 2} />
                <text
                  x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4}
                  textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)"
                  fill={active ? color : 'var(--ink-secondary)'} fontWeight={active ? 700 : 400}
                >
                  {mode === 'dijkstra' ? e.w : ''}
                </text>
              </g>
            );
          })}
          {GRAPH.labels.map((label, i) => {
            const p = POS[i]!;
            const isCurrent = step.current === i;
            const isVisiting = step.visiting.includes(i);
            const isVisited = step.visited.includes(i) || step.settled.includes(i);
            const isFrontier = step.frontier.includes(i);
            const fill = isCurrent
              ? 'var(--focus-ring)'
              : isVisiting
                ? 'color-mix(in srgb, var(--status-success) 30%, var(--surface-card))'
                : isFrontier
                  ? 'color-mix(in srgb, var(--status-warning) 22%, var(--surface-card))'
                  : isVisited
                    ? 'var(--surface-subtle)'
                    : 'var(--surface-card)';
            const stroke = isCurrent ? 'var(--focus-ring)' : isVisited ? 'var(--status-success)' : 'var(--border-subtle)';
            const d = step.dist[i];
            return (
              <g key={label}>
                <circle cx={p.x} cy={p.y} r="26" fill={fill} stroke={stroke} strokeWidth={isCurrent ? 4 : 2} />
                <text x={p.x} y={p.y + 5} textAnchor="middle" fontWeight="700" fontSize="15" fill={isCurrent ? '#fff' : 'var(--ink-primary)'}>
                  {label}
                </text>
                {mode === 'dijkstra' && (
                  <text x={p.x} y={p.y + 44} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--focus-ring)">
                    {d === null ? '∞' : `d=${d}`}
                  </text>
                )}
                {mode !== 'dijkstra' && isVisited && (
                  <text x={p.x} y={p.y + 42} textAnchor="middle" fontSize="10" fill="var(--status-success)" fontWeight="700">
                    visited
                  </text>
                )}
              </g>
            );
          })}
          <g fontSize="11" fontFamily="var(--font-sans)">
            <circle cx="16" cy="255" r="7" fill="var(--focus-ring)" />
            <text x="30" y="259" fill="var(--ink-secondary)">current</text>
            <circle cx="112" cy="255" r="7" fill="color-mix(in srgb, var(--status-warning) 22%, var(--surface-card))" stroke="var(--border-subtle)" />
            <text x="126" y="259" fill="var(--ink-secondary)">frontier/queue</text>
            <circle cx="238" cy="255" r="7" fill="var(--surface-subtle)" stroke="var(--status-success)" stroke-width="2" />
            <text x="252" y="259" fill="var(--ink-secondary)">visited/settled</text>
          </g>
        </svg>
      )}
      footer={(i, total) =>
        mode === 'dijkstra' && i === total - 1 ? (
          <p className="meta" style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            Greedy settlement + relaxation is safe because all weights are non-negative — that is
            exactly the invariant Dijkstra’s proof needs (and where Bellman–Ford takes over for
            negative edges).
          </p>
        ) : null
      }
    />
  );
}

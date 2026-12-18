import { useMemo, useState } from 'react';
import LabShell from './LabShell';
import { bTreeTrace, TREE_PRESET_KEYS, type BTreeNode } from '../../engines/treeB';

type KeyPreset = 'growth' | 'sorted' | 'clustered';
const PRESETS: Record<KeyPreset, number[]> = {
  growth: TREE_PRESET_KEYS,
  sorted: Array.from({ length: 14 }, (_, i) => (i + 1) * 3),
  clustered: [50, 25, 75, 10, 30, 60, 80, 5, 15, 28, 35, 55, 65, 78, 85],
};

interface Placed {
  node: BTreeNode;
  x: number;
  y: number;
}

/** Layout: leaves on one row, parents centered over children (classic tidy-ish layout). */
function layout(root: BTreeNode): { placed: Placed[]; width: number; height: number } {
  const placed: Placed[] = [];
  let leafX = 0;
  const LEAF_W = 150;
  const NODE_GAP = 26;
  const LEVEL_H = 92;

  const depth = (n: BTreeNode): number =>
    n.children ? 1 + Math.max(...depthOfChildren(n)) : 0;
  const depthOfChildren = (n: BTreeNode) => (n.children ?? []).map(depth);

  const place = (n: BTreeNode, level: number): number => {
    if (!n.children) {
      const x = leafX;
      leafX += LEAF_W + NODE_GAP;
      placed.push({ node: n, x, y: level * LEVEL_H });
      return x;
    }
    const xs = n.children.map((c) => place(c, level + 1));
    const x = (xs[0]! + xs[xs.length - 1]!) / 2;
    placed.push({ node: n, x, y: level * LEVEL_H });
    return x;
  };
  place(root, 0);
  const maxDepth = depth(root);
  return { placed, width: leafX + NODE_GAP, height: (maxDepth + 1) * LEVEL_H };
}

/**
 * Tree Lab — B-tree (order 5) inserts with node splits, median promotion and
 * height growth, all as deterministic Step[] narration.
 */
export default function TreeLab() {
  const [preset, setPreset] = useState<KeyPreset>('growth');
  const steps = useMemo(() => bTreeTrace(PRESETS[preset]), [preset]);
  const tree = steps[steps.length - 1]!.root; // placeholder for initial paint
  void tree;

  return (
    <LabShell
      labId={`btree-${preset}`}
      title="B-Tree Node-Split Lab (order 5)"
      subtitle="Max 4 keys per node — overflow splits at the median, promotions bubble upward"
      steps={steps}
      reducedMotion="instant_highlight"
      controls={
        <>
          <span className="meta" style={{ color: 'var(--ink-secondary)' }}>Insert order</span>
          {(Object.keys(PRESETS) as KeyPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              className="chip"
              aria-pressed={preset === p}
              onClick={() => setPreset(p)}
            >
              {p}
            </button>
          ))}
        </>
      }
      render={(step) => {
        const { placed, width, height } = layout(step.root);
        const W = Math.max(width, 480);
        const H = Math.max(height + 30, 240);
        const NODE_W = 132;
        return (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`B-tree: ${step.narration}`}>
            {/* edges */}
            {placed.map(({ node, x, y }) =>
              (node.children ?? []).map((c) => {
                const child = placed.find((p) => p.node.id === c.id)!;
                return (
                  <line
                    key={`${node.id}-${c.id}`}
                    x1={x + NODE_W / 2}
                    y1={y + 44}
                    x2={child.x + NODE_W / 2}
                    y2={child.y}
                    stroke="var(--border-subtle)"
                    strokeWidth="2"
                  />
                );
              }),
            )}
            {placed.map(({ node, x, y }) => {
              const onPath = step.path.includes(node.id);
              const isSplit = step.split === node.id;
              const fill = isSplit
                ? 'color-mix(in srgb, var(--status-warning) 30%, var(--surface-card))'
                : onPath
                  ? 'color-mix(in srgb, var(--focus-ring) 18%, var(--surface-card))'
                  : 'var(--surface-card)';
              const stroke = isSplit ? 'var(--status-warning)' : onPath ? 'var(--focus-ring)' : 'var(--border-subtle)';
              const kw = NODE_W / Math.max(node.keys.length, 1);
              return (
                <g key={node.id}>
                  <rect x={x} y={y} width={NODE_W} height={44} rx="8" fill={fill} stroke={stroke} strokeWidth={onPath || isSplit ? 2 : 1} />
                  {node.keys.map((k, i) => (
                    <g key={i}>
                      {i > 0 && (
                        <line x1={x + i * kw} y1={y + 4} x2={x + i * kw} y2={y + 40} stroke="var(--border-subtle)" />
                      )}
                      <text
                        x={x + i * kw + kw / 2}
                        y={y + 28}
                        textAnchor="middle"
                        fontSize="14"
                        fontFamily="var(--font-mono)"
                        fill={step.promoted === k && isSplit ? 'var(--status-error)' : 'var(--ink-primary)'}
                        fontWeight={step.promoted === k && isSplit ? 700 : 400}
                      >
                        {k}
                      </text>
                    </g>
                  ))}
                  {node.children === null && (
                    <text x={x + NODE_W / 2} y={y + 58} textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
                      leaf
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        );
      }}
    />
  );
}

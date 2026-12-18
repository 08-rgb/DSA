/**
 * BTreeSplitEngine — deterministic insert trace for a B-tree of order 5
 * (max 4 keys per node, min 2 except the root), including node splits and
 * height growth. Pure, DOM-free; the tree is cloned into every step.
 */

export interface BTreeNode {
  /** Unique id assigned in creation order (stable across steps). */
  id: number;
  keys: number[];
  /** null for leaves. */
  children: BTreeNode[] | null;
}

export interface BTreeStep {
  narration: string;
  root: BTreeNode;
  /** Node ids along the descent path of the current insert. */
  path: number[];
  /** Node id being split this step (null otherwise). */
  split: number | null;
  /** Key promoted to the parent (or new root) this step. */
  promoted: number | null;
  phase: 'init' | 'descend' | 'insert' | 'split' | 'promote' | 'height' | 'done';
}

const MAX_KEYS = 4;

export const TREE_PRESET_KEYS = [10, 20, 5, 15, 25, 30, 12, 35, 40, 8, 18];

function clone(node: BTreeNode | null): BTreeNode | null {
  if (!node) return null;
  return {
    id: node.id,
    keys: [...node.keys],
    children: node.children ? node.children.map(clone) : null,
  };
}

export function bTreeTrace(input: number[]): BTreeStep[] {
  const steps: BTreeStep[] = [];
  let nextId = 0;
  let root: BTreeNode = { id: nextId++, keys: [], children: null };
  let height = 1;

  const push = (s: Omit<BTreeStep, 'root'> & { root?: BTreeNode }) => {
    steps.push({ root: (clone(s.root ?? root) as BTreeNode), ...s } as BTreeStep);
  };

  push({
    narration: `Empty B-tree of order 5 (max ${MAX_KEYS} keys/node). Insert [${input.join(', ')}].`,
    path: [], split: null, promoted: null, phase: 'init',
  });

  for (const key of input) {
    // ---- descend to leaf, collecting path
    const pathIds: number[] = [];
    let node: BTreeNode = root;
    for (;;) {
      pathIds.push(node.id);
      if (node.children === null) break;
      let i = 0;
      while (i < node.keys.length && node.keys[i]! < key) i++;
      push({
        narration: `Insert ${key}: at node [${node.keys.join(', ')}] → ${i < node.keys.length && node.keys[i] === key ? 'duplicate, ignored' : `child ${i}`}.`,
        path: [...pathIds], split: null, promoted: null, phase: 'descend',
      });
      if (i < node.keys.length && node.keys[i] === key) { node = null as never; break; }
      node = node.children[i]!;
    }
    if (!node) continue; // duplicate

    // duplicate guard also covers leaves (internal nodes checked during descent)
    if (node.keys.includes(key)) continue;

    // ---- insert into leaf (or root if leaf empty)
    let i = node.keys.length;
    while (i > 0 && node.keys[i - 1]! > key) i--;
    node.keys.splice(i, 0, key);
    push({
      narration: `Insert ${key} into leaf [${node.keys.join(', ')}].`,
      path: pathIds, split: null, promoted: null, phase: 'insert',
    });

    // ---- split overflow up the path
    let overflow: BTreeNode | null = node;
    let overflowPath = [...pathIds];
    while (overflow && overflow.keys.length > MAX_KEYS) {
      const keys = overflow.keys;
      const mid = keys.length >> 1; // for 5 keys → index 2
      const promoted = keys[mid]!;
      const left: BTreeNode = { id: nextId++, keys: keys.slice(0, mid), children: null };
      const right: BTreeNode = { id: nextId++, keys: keys.slice(mid + 1), children: null };
      if (overflow.children) {
        left.children = overflow.children.slice(0, mid + 1);
        right.children = overflow.children.slice(mid + 1);
      }
      push({
        narration: `Node [${keys.join(', ')}] overflows (${keys.length} > ${MAX_KEYS}) — split at median ${promoted}.`,
        path: overflowPath, split: overflow.id, promoted, phase: 'split',
      });

      const parentId = overflowPath[overflowPath.length - 2];
      if (parentId === undefined) {
        // grow height
        root = { id: nextId++, keys: [promoted], children: [left, right] };
        height++;
        push({
          narration: `Root split — promote ${promoted} into a new root; tree height is now ${height}.`,
          path: [root.id], split: overflow.id, promoted, phase: 'height',
        });
        overflow = null;
      } else {
        // find parent object along overflowPath
        let parent: BTreeNode = root;
        for (const id of overflowPath.slice(0, -1)) {
          if (parent.id === id) break;
          parent = parent.children!.find((c) => c.id === id) ?? parent;
        }
        // locate parent by walking from root with the path (ids are creation-ordered,
        // but children arrays keep identity — resolve precisely):
        parent = resolve(root, overflowPath.slice(0, -1))!;
        const childIdx = parent.children!.findIndex((c) => c.id === overflow.id);
        parent.keys.splice(childIdx, 0, promoted);
        parent.children!.splice(childIdx, 1, left, right);
        push({
          narration: `Promote ${promoted} into parent [${parent.keys.join(', ')}] — children split into [${left.keys.join(', ')}] | [${right.keys.join(', ')}].`,
          path: [...overflowPath.slice(0, -1), parent.id], split: overflow.id, promoted, phase: 'promote',
        });
        overflow = parent;
        overflowPath = overflowPath.slice(0, -1);
      }
    }
  }

  push({
    narration: `Done: ${input.length} keys inserted; in-order traversal is sorted (B-tree property holds).`,
    path: [], split: null, promoted: null, phase: 'done',
  });
  void height;
  return steps;

  function resolve(from: BTreeNode, ids: number[]): BTreeNode | null {
    let node: BTreeNode | null = from;
    for (const id of ids) {
      if (!node) return null;
      if (node.id === id) continue;
      node = node.children?.find((c) => c.id === id) ?? null;
    }
    return node;
  }
}

/** In-order key list (sortedness oracle for tests). */
export function inOrder(root: BTreeNode | null): number[] {
  if (!root) return [];
  if (!root.children) return [...root.keys];
  const out: number[] = [];
  root.children.forEach((c, i) => {
    out.push(...inOrder(c));
    if (i < root.keys.length) out.push(root.keys[i]!);
  });
  return out;
}

/** Search oracle for tests: does the key exist? */
export function bTreeSearch(root: BTreeNode | null, key: number): boolean {
  let node = root;
  while (node) {
    if (node.keys.includes(key)) return true;
    if (!node.children) return false;
    let i = 0;
    while (i < node.keys.length && node.keys[i]! < key) i++;
    node = node.children[i] ?? null;
  }
  return false;
}

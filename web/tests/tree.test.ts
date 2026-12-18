import { describe, expect, it } from 'vitest';
import { bTreeTrace, TREE_PRESET_KEYS, inOrder, bTreeSearch, type BTreeNode } from '../src/engines/treeB';

const MAX_KEYS = 4;

function assertInvariants(node: BTreeNode, isRoot: boolean, depth = 0): number {
  // key ordering
  for (let i = 1; i < node.keys.length; i++) {
    expect(node.keys[i]).toBeGreaterThan(node.keys[i - 1]!);
  }
  // fanout bounds (order 5: max 4 keys, min 2 except root)
  expect(node.keys.length).toBeLessThanOrEqual(MAX_KEYS);
  if (!isRoot && node.keys.length > 0) {
    expect(node.keys.length).toBeGreaterThanOrEqual(2);
  }
  if (node.children === null) {
    expect(depth).toBeGreaterThanOrEqual(0);
    return depth;
  }
  // children = keys + 1, all leaves at the same depth
  expect(node.children.length).toBe(node.keys.length + 1);
  const depths = node.children.map((c) => assertInvariants(c, false, depth + 1));
  expect(new Set(depths).size).toBe(1);
  return depths[0]!;
}

describe('BTreeSplitEngine', () => {
  it('inserts all keys with a sorted in-order traversal', () => {
    const steps = bTreeTrace(TREE_PRESET_KEYS);
    const root = steps.at(-1)!.root;
    expect(inOrder(root)).toEqual([...TREE_PRESET_KEYS].sort((a, b) => a - b));
    for (const k of TREE_PRESET_KEYS) expect(bTreeSearch(root, k)).toBe(true);
    expect(bTreeSearch(root, 999)).toBe(false);
    assertInvariants(root, true);
  });

  it('emits splits, promotions and at least one height growth on the growth preset', () => {
    const steps = bTreeTrace(TREE_PRESET_KEYS);
    expect(steps.some((s) => s.phase === 'split')).toBe(true);
    expect(steps.some((s) => s.phase === 'promote' || s.phase === 'height')).toBe(true);
    expect(steps.some((s) => s.phase === 'height')).toBe(true); // 11 keys force a root split
    for (const s of steps) expect(s.narration.length).toBeGreaterThan(10);
  });

  it('is deterministic across runs', () => {
    expect(bTreeTrace(TREE_PRESET_KEYS)).toEqual(bTreeTrace(TREE_PRESET_KEYS));
  });

  it('handles fully sorted input (worst-case splits) within bounds', () => {
    const sorted = Array.from({ length: 14 }, (_, i) => (i + 1) * 3);
    const steps = bTreeTrace(sorted);
    const root = steps.at(-1)!.root;
    expect(inOrder(root)).toEqual(sorted);
    assertInvariants(root, true);
    // sorted inserts must have triggered splits
    expect(steps.filter((s) => s.phase === 'split').length).toBeGreaterThanOrEqual(2);
  });

  it('ignores duplicates without corrupting the tree', () => {
    const steps = bTreeTrace([10, 10, 20, 10, 20]);
    const root = steps.at(-1)!.root;
    expect(inOrder(root)).toEqual([10, 20]);
    assertInvariants(root, true);
  });

  it('split narration names the promoted median', () => {
    const steps = bTreeTrace(TREE_PRESET_KEYS);
    const splitSteps = steps.filter((s) => s.phase === 'split');
    expect(splitSteps.length).toBeGreaterThan(0);
    for (const s of splitSteps) {
      expect(s.promoted).not.toBeNull();
      expect(s.narration).toContain(String(s.promoted));
    }
  });
});

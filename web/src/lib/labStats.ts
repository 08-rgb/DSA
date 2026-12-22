/**
 * Honest static step counts for the playable labs. Every input below mirrors
 * the lab component's opening defaults exactly — the badge reports the length
 * of the deterministic trace the lab shows on first launch (no estimates).
 */
import { appendTrace } from '../engines/linearMemory';
import { binarySearchTrace } from '../engines/binarySearch';
import { dijkstraTrace, type GraphDef } from '../engines/graphTraversal';
import { editDistanceTrace } from '../engines/dpTable';
import { sortingTrace, SORT_PRESETS } from '../engines/sorting';
import { hashTrace, HASH_PRESET_KEYS } from '../engines/hashing';
import { bTreeTrace, TREE_PRESET_KEYS } from '../engines/treeB';
import { attentionTrace } from '../engines/attention';

/** Mirrors GraphLab's GRAPH constant + start=0, mode='dijkstra'. */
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
} as GraphDef;

export const LAB_STEPS = {
  memory: appendTrace([12, 25, 36, 72, 84, 96, 42]).length,
  binarySearch: binarySearchTrace([4, 12, 19, 25, 36, 48, 59, 72, 84, 96], 72).length,
  graph: dijkstraTrace(GRAPH, 0).length,
  dp: editDistanceTrace('kitten', 'sitting').length,
  sorting: sortingTrace('merge', SORT_PRESETS['mixed'] ?? []).length,
  hashing: hashTrace('linear', HASH_PRESET_KEYS, 0.7).length,
  btree: bTreeTrace(TREE_PRESET_KEYS).length,
  flash: attentionTrace('scores').length,
  paged: attentionTrace('kv').length,
} as const;

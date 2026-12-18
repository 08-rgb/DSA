/**
 * AttentionTilingEngine — deterministic traces for (a) the scaled-dot-product
 * attention pass with softmax, (b) KV-cache memory growth, and (c) the
 * FlashAttention tile loop with online softmax (running max/sum). Pure,
 * DOM-free. All inputs are fixed small matrices so every number is stable.
 */

export type AttnMode = 'scores' | 'kv' | 'flash';

export interface AttnStep {
  narration: string;
  mode: AttnMode;
  phase: string;
  /** Score matrix S = QKᵀ/√d (rows filled progressively in 'scores' mode). */
  scores: number[][] | null;
  /** Softmax probabilities (rows filled progressively). */
  probs: number[][] | null;
  /** Row being computed right now. */
  row: number | null;
  /** KV mode: tokens so far / bytes used. */
  tokens: number | null;
  bytes: number | null;
  /** Flash mode: current tile [blockRow, blockCol] of (query, key) blocks. */
  tile: [number, number] | null;
  /** Per-row online-softmax running max (m) and sum (ℓ). */
  runMax: number[] | null;
  runSum: number[] | null;
}

/** Fixed 4×4 demo: head_dim d = 4, seq_len = 4 (hand-stable values). */
export const DEMO_Q = [
  [1.0, 0.0, 0.5, 0.0],
  [0.0, 1.0, 0.0, 0.5],
  [0.5, 0.5, 1.0, 0.0],
  [0.0, 0.0, 0.0, 1.0],
];
export const DEMO_K = [
  [1.0, 0.0, 0.0, 0.0],
  [0.0, 1.0, 0.0, 0.0],
  [0.0, 0.0, 1.0, 0.0],
  [0.5, 0.5, 0.0, 0.5],
];
export const DEMO_V = [
  [1.0, 0.0],
  [0.0, 1.0],
  [1.0, 1.0],
  [0.5, 0.5],
];

const D = 4;
const SCALE = Math.sqrt(D);

/** KV-cache size formula (fp16 = 2 bytes): t · layers · kv_heads · head_dim · 2 (K and V). */
export const KV_PARAMS = { layers: 32, kvHeads: 8, headDim: 128, bytesPerElem: 2 };

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i]! * b[i]!;
  return s;
}
function softmax(row: number[]): number[] {
  const mx = Math.max(...row);
  const exps = row.map((x) => Math.exp(x - mx));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((x) => x / sum);
}
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

/** Reference full attention (exported so tests can compare Flash vs standard). */
export function referenceAttention(): number[][] {
  const S = DEMO_Q.map((q) => DEMO_K.map((k) => dot(q, k) / SCALE));
  return S.map((row) => {
    const p = softmax(row);
    return DEMO_V[0]!.map((_, c) => r6(p.reduce((acc, pij, j) => acc + pij * DEMO_V[j]![c]!, 0)));
  });
}

export function attentionTrace(mode: AttnMode): AttnStep[] {
  const steps: AttnStep[] = [];
  const n = DEMO_Q.length;
  const push = (s: Omit<AttnStep, 'scores' | 'probs' | 'tokens' | 'bytes' | 'tile' | 'runMax' | 'runSum'> &
                Partial<Pick<AttnStep, 'scores' | 'probs' | 'tokens' | 'bytes' | 'tile' | 'runMax' | 'runSum'>>) => {
    steps.push({
      scores: null, probs: null, tokens: null, bytes: null, tile: null, runMax: null, runSum: null,
      ...s,
    } as AttnStep);
  };

  if (mode === 'scores') {
    const S: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const P: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    push({
      narration: `Attention pass on seq_len=4, head_dim=4: compute S = QKᵀ/√4 for every query row.`,
      mode, phase: 'init', row: null,
    });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        S[i]![j] = r6(dot(DEMO_Q[i]!, DEMO_K[j]!) / SCALE);
        push({
          narration: `S[${i}][${j}] = q${i}·k${j}/√4 = ${S[i]![j]}.`,
          mode, phase: 'score', row: i, scores: S.map((r) => [...r]),
        });
      }
      P[i] = softmax(S[i]!).map(r6);
      push({
        narration: `Softmax row ${i}: [${P[i]!.map((x) => x.toFixed(3)).join(', ')}] sums to ${r6(P[i]!.reduce((a, b) => a + b, 0)).toFixed(3)}.`,
        mode, phase: 'softmax', row: i, scores: S.map((r) => [...r]), probs: P.map((r) => [...r]),
      });
      const out = DEMO_V[0]!.map((_, c) => r6(P[i]!.reduce((acc, pij, j) => acc + pij * DEMO_V[j]![c]!, 0)));
      push({
        narration: `Output row ${i} = Σⱼ pᵢⱼ·vⱼ = [${out.map((x) => x.toFixed(3)).join(', ')}] (convex combination of V rows).`,
        mode, phase: 'output', row: i, scores: S.map((r) => [...r]), probs: P.map((r) => [...r]),
      });
    }
    push({ narration: 'Attention complete: every output row is a probability-weighted average of value vectors.', mode, phase: 'done', row: null, scores: S, probs: P });
  } else if (mode === 'kv') {
    const { layers, kvHeads, headDim, bytesPerElem } = KV_PARAMS;
    push({
      narration: `KV cache accounting: ${layers} layers × ${kvHeads} KV heads × ${headDim} dim × 2 (K and V) × ${bytesPerElem} B/element.`,
      mode, phase: 'init', tokens: 0, bytes: 0,
    });
    for (let t = 1; t <= 8; t++) {
      const bytes = t * layers * kvHeads * headDim * 2 * bytesPerElem;
      push({
        narration: `After token ${t}: cache = ${t}·${layers}·${kvHeads}·${headDim}·2·${bytesPerElem} = ${bytes} B (${(bytes / 1024).toFixed(1)} KiB) — grows LINEARLY with t; naive re-attention would recompute ${t}×${t} scores each step.`,
        mode, phase: 'grow', tokens: t, bytes,
      });
    }
    push({ narration: 'KV cache trades memory for avoiding quadratic recomputation — PagedAttention (vLLM) adds fragmentation control on top.', mode, phase: 'done', tokens: 8, bytes: 8 * layers * kvHeads * headDim * 2 * bytesPerElem });
  } else {
    // FlashAttention: 4×4 scores in 2×2 tiles, online softmax per query row.
    const BLOCK = 2;
    const S: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const P: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const runMax = new Array(n).fill(-Infinity);
    const runSum = new Array(n).fill(0);
    push({
      narration: `FlashAttention: tile the 4×4 score matrix into 2×2 blocks; keep only running max m and sum ℓ per row (online softmax) — never materialize full S in SRAM.`,
      mode, phase: 'init', row: null, runMax: [...runMax], runSum: [...runSum],
    });
    for (let br = 0; br < n / BLOCK; br++) {
      for (let bc = 0; bc < n / BLOCK; bc++) {
        // load tile: compute scores for rows [br*2, +2) × cols [bc*2, +2)
        const tileScores: number[][] = [];
        for (let i = br * BLOCK; i < (br + 1) * BLOCK; i++) {
          const rowVals: number[] = [];
          for (let j = bc * BLOCK; j < (bc + 1) * BLOCK; j++) {
            const s = r6(dot(DEMO_Q[i]!, DEMO_K[j]!) / SCALE);
            S[i]![j] = s;
            rowVals.push(s);
          }
          tileScores.push(rowVals);
        }
        // online softmax update per row in this block-row
        for (let i = br * BLOCK; i < (br + 1) * BLOCK; i++) {
          const rowSlice = tileScores[i - br * BLOCK]!;
          const tileMax = Math.max(...rowSlice);
          const oldMax = runMax[i]!;
          const newMax = Math.max(oldMax, tileMax);
          // scale previous sum, add this tile's exponentials
          const scaled = runSum[i]! * Math.exp(oldMax - newMax);
          // previously stored exp values were computed w.r.t. oldMax — rescale them too
          if (newMax > oldMax) {
            const f = Math.exp(oldMax - newMax);
            for (let j = 0; j < n; j++) if (P[i]![j] !== 0) P[i]![j] = P[i]![j]! * f;
          }
          let add = 0;
          rowSlice.forEach((s, k) => {
            const e = Math.exp(s - newMax);
            add += e;
            const j = bc * BLOCK + k;
            P[i]![j] = e; // unnormalized for now
          });
          runSum[i] = scaled + add;
          runMax[i] = newMax;
          push({
            narration: `Tile (q-block ${br}, k-block ${bc}) row ${i}: running max m=${r6(newMax!)}, sum ℓ=${r6(runSum[i]!)}.`,
            mode, phase: 'tile', row: i, tile: [br, bc],
            scores: S.map((r) => [...r]), runMax: [...runMax], runSum: [...runSum.map(r6)],
          });
        }
      }
      // rescale accumulated probabilities for rows of this block-row once all k-blocks seen
      for (let i = br * BLOCK; i < (br + 1) * BLOCK; i++) {
        for (let j = 0; j < n; j++) {
          if (P[i]![j] !== undefined && P[i]![j] !== 0) P[i]![j] = r6(P[i]![j]! / runSum[i]!);
        }
        push({
          narration: `Rescale row ${i}: divide accumulated exponentials by ℓ=${r6(runSum[i]!)} → softmax row [${P[i]!.map((x) => x.toFixed(3)).join(', ')}].`,
          mode, phase: 'rescale', row: i, tile: null,
          scores: S.map((r) => [...r]), probs: P.map((r) => [...r]), runMax: [...runMax], runSum: [...runSum.map(r6)],
        });
      }
    }
    push({ narration: 'FlashAttention finished: identical softmax to the standard pass, O(BLOCK) extra memory per row.', mode, phase: 'done', row: null, scores: S, probs: P, runMax: [...runMax], runSum: [...runSum.map(r6)] });
  }

  return steps;
}

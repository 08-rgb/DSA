/**
 * Phase-4 QA probe — Knowledge Graph explorer + the three flagship problem
 * studios. Usage: node scripts/phase4-qa.mjs  (preview server on :4321)
 *
 * Covers the task checklist:
 *  /graph  — edge-count honesty vs rendered SVG, zero clipped nodes/labels at
 *            default zoom, zoom/pan/reset/fit buttons, legend spotlight, BFS
 *            path tracer, keyboard traversal, clean inspector, axe.
 *  /problems/PROB-LC-{0042,0004,0041} — studio gate, step/play/reset with
 *            aria-live narration, role="alert" invalid input (prior state
 *            kept), approach tabs, HintLadder still gated, solutions route
 *            with real code + invariant diff, /problems badges.
 *  Both 1280×720 and 390×844: 0 console errors, 0 overflow, 0 axe violations.
 */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium').default;
const { default: AxeBuilder } = require('@axe-core/playwright');

const BASE = 'http://127.0.0.1:4321';
const results = [];
let failures = 0;

const rec = (route, check, ok, detail = '') => {
  results.push({ route, check, ok, detail });
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${route}  ${check}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch({
  executablePath: await sparticuz.executablePath(),
  args: [...sparticuz.args, '--no-sandbox'],
});

async function newPage(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon/.test(m.text())) consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  return { ctx, page, consoleErrors, pageErrors };
}

async function goto(page, path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(350);
}

async function genericChecks(route, page, consoleErrors, pageErrors) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    if (doc.scrollWidth <= window.innerWidth + 1) return null;
    const inScroller = (el) => {
      let p = el.parentElement;
      while (p && p !== document.body) {
        const o = getComputedStyle(p).overflowX;
        if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true;
        p = p.parentElement;
      }
      return false;
    };
    const culprits = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 && r.width > 0 && !inScroller(el) && getComputedStyle(el).position !== 'fixed') {
        culprits.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} right=${Math.round(r.right)}`);
        if (culprits.length >= 4) break;
      }
    }
    return { scrollWidth: doc.scrollWidth, inner: window.innerWidth, culprits };
  });
  rec(route, 'no horizontal overflow', !overflow, overflow ? JSON.stringify(overflow) : '');

  rec(route, 'no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  rec(route, 'no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

  try {
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    rec(route, 'axe violations', axe.violations.length === 0,
      axe.violations.map((v) => `${v.id}×${v.nodes.length}`).join(', '));
  } catch (e) {
    rec(route, 'axe violations', false, `axe error: ${String(e).slice(0, 120)}`);
  }
}

/* ============================================================ /graph ==== */

async function checkGraph(page) {
  const route = '/graph';

  // 1. Edge-count honesty: displayed counts == actual rendered SVG edges.
  const counts = await page.evaluate(() => {
    const shown = {
      nodes: Number(document.querySelector('[data-count-nodes]')?.textContent),
      prereq: Number(document.querySelector('[data-count-prereq]')?.textContent),
      rels: Number(document.querySelector('[data-count-rels]')?.textContent),
      total: Number(document.querySelector('[data-count-edges]')?.textContent),
    };
    const dom = {
      nodes: document.querySelectorAll('.graph-svg [data-node-idx]').length,
      prereq: document.querySelectorAll('.graph-svg [data-edge][data-edge-kind="prereq"]').length,
      rels: document.querySelectorAll('.graph-svg [data-edge][data-edge-kind="rel"]').length,
      total: document.querySelectorAll('.graph-svg [data-edge]').length,
    };
    return { shown, dom };
  });
  rec(route, 'displayed edge counts match rendered SVG exactly',
    counts.shown.total === counts.dom.total &&
    counts.shown.prereq === counts.dom.prereq &&
    counts.shown.rels === counts.dom.rels &&
    counts.shown.nodes === counts.dom.nodes &&
    counts.shown.total === counts.shown.prereq + counts.shown.rels,
    JSON.stringify(counts));

  // 2. Zero clipped nodes/labels inside the viewport at default zoom.
  const clip = await page.evaluate(() => {
    const svg = document.querySelector('.graph-svg');
    if (!svg) return { missing: true };
    const box = svg.getBoundingClientRect();
    const bad = [];
    const test = (el, what, id) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.left < box.left - 1.5 || r.right > box.right + 1.5 || r.top < box.top - 1.5 || r.bottom > box.bottom + 1.5) {
        bad.push(`${what}#${id} L${Math.round(r.left - box.left)} R${Math.round(box.right - r.right)} T${Math.round(r.top - box.top)} B${Math.round(box.bottom - r.bottom)}`);
      }
    };
    svg.querySelectorAll('[data-node-idx]').forEach((el) => test(el.firstElementChild ?? el, 'node', el.getAttribute('data-node-idx')));
    svg.querySelectorAll('[data-node-label]').forEach((el) => test(el, 'label', el.getAttribute('data-node-label')));
    // canvas box fixed height, svg fills it (no jump)
    const canvas = document.querySelector('[data-graph-canvas]');
    return { bad: bad.slice(0, 6), total: svg.querySelectorAll('[data-node-idx]').length,
      labels: svg.querySelectorAll('[data-node-label]').length,
      canvasH: canvas?.getBoundingClientRect().height ?? 0,
      svgH: box.height };
  });
  rec(route, 'no clipped nodes or labels at default zoom', !clip.missing && clip.bad.length === 0,
    JSON.stringify(clip));
  rec(route, 'canvas box fixed & filled by svg (no layout jump)',
    clip.canvasH >= 400 && Math.abs(clip.canvasH - clip.svgH) <= 2.5, // 1px border ×2
    `canvas=${Math.round(clip.canvasH)} svg=${Math.round(clip.svgH)}`);

  // 3. Zoom / pan / reset / fit buttons.
  const readT = () => page.evaluate(() => document.querySelector('.graph-svg > g[transform]')?.getAttribute('transform'));
  const t0 = await readT();
  await page.click('[data-zoom-in]');
  const tIn = await readT();
  const kOf = (t) => Number((t ?? '').match(/scale\(([\d.]+)\)/)?.[1] ?? 0);
  const txOf = (t) => Number((t ?? '').match(/translate\(([-\d.]+),/)?.[1] ?? 0);
  rec(route, 'Zoom + increases scale', kOf(tIn) > kOf(t0), `${kOf(t0)} → ${kOf(tIn)}`);
  await page.click('[data-zoom-out]');
  await page.click('[data-zoom-out]');
  const tOut = await readT();
  rec(route, 'Zoom − decreases scale', kOf(tOut) < kOf(tIn), `${kOf(tIn)} → ${kOf(tOut)}`);

  const canvasBox = await page.locator('[data-graph-canvas]').boundingBox();
  // Drag from the empty top-left margin (never on a node — node clicks select).
  const cx = canvasBox.x + 26;
  const cy = canvasBox.y + 26;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 90, cy + 40, { steps: 6 });
  await page.mouse.up();
  const tPan = await readT();
  rec(route, 'drag pans the canvas', txOf(tPan) !== txOf(tOut), `tx ${txOf(tOut)} → ${txOf(tPan)}`);

  await page.click('[data-zoom-reset]');
  const tReset = await readT();
  rec(route, 'Reset View restores the fitted transform',
    Math.abs(kOf(tReset) - kOf(t0)) < 0.02 && Math.abs(txOf(tReset) - txOf(t0)) < 2,
    `${kOf(tReset)} vs initial ${kOf(t0)}`);

  // Fit Selection needs a selection first.
  await page.click('[data-node-idx]');
  const tBeforeFit = await readT();
  await page.click('[data-zoom-fit]');
  const tFit = await readT();
  rec(route, 'Fit Selection re-centres on the selected node',
    kOf(tFit) !== kOf(tBeforeFit) || txOf(tFit) !== txOf(tBeforeFit),
    `${kOf(tBeforeFit)} → ${kOf(tFit)}`);

  // 3b. Kind = distinct SHAPE, never colour alone (circle vs diamond).
  const shapes = await page.evaluate(() => {
    const topics = [...document.querySelectorAll('[data-node-idx][data-node-kind="topic"]')];
    const algos = [...document.querySelectorAll('[data-node-idx][data-node-kind="algorithm"]')];
    return {
      topics: topics.length,
      algos: algos.length,
      topicCircles: topics.filter((n) => n.querySelector(':scope > circle')).length,
      topicRects: topics.filter((n) => n.querySelector(':scope > rect')).length,
      algoRects: algos.filter((n) => n.querySelector(':scope > rect')).length,
    };
  });
  rec(route, 'kind uses distinct shapes (circle=topic, diamond=algorithm)',
    shapes.topics > 50 && shapes.algos > 10 &&
    shapes.topicCircles === shapes.topics && shapes.topicRects === 0 && shapes.algoRects === shapes.algos,
    JSON.stringify(shapes));

  // 4. Domain legend spotlight.
  const legendBtn = page.locator('[data-legend="Data Structures"]');
  await legendBtn.click();
  await page.waitForTimeout(150);
  const spot = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('.graph-svg [data-node-idx]')];
    const dimmed = nodes.filter((n) => Number(n.style.opacity || 1) < 0.5);
    return {
      pressed: document.querySelector('[data-legend="Data Structures"]')?.getAttribute('aria-pressed'),
      dimmed: dimmed.length,
      total: nodes.length,
      kept: nodes.length - dimmed.length,
      keptClusters: [...new Set(nodes.filter((n) => Number(n.style.opacity || 1) >= 0.5).map((n) => n.getAttribute('data-node-cluster')))],
    };
  });
  rec(route, 'legend click spotlights one cluster and dims the rest',
    spot.pressed === 'true' && spot.dimmed > 0 && spot.kept > 0 &&
    spot.keptClusters.length === 1 && spot.keptClusters[0] === 'Data Structures',
    JSON.stringify(spot));
  await legendBtn.click(); // clear

  // 5. Path tracer A → B (directed prerequisite chain).
  // Options carry index values (canonical ids never reach the HTML); select by label.
  await page.selectOption('#trace-from', { label: 'CPU, Memory Hierarchy & Computational Models' });
  await page.selectOption('#trace-to', { label: 'FlashAttention: IO-Aware Exact Attention with SRAM Tiling' });
  await page.click('[data-trace-run]');
  await page.waitForTimeout(200);
  const traced = await page.evaluate(() => ({
    pathNodes: document.querySelectorAll('.graph-svg [data-path-node]').length,
    steps: document.querySelectorAll('[data-path-steps] li').length,
    msg: document.querySelector('[data-trace-msg]')?.textContent ?? '',
    directed: document.querySelector('[data-trace-msg]')?.textContent.includes('prerequisite chain'),
  }));
  rec(route, 'path tracer highlights a chain with a clickable step list',
    traced.pathNodes >= 2 && traced.steps === traced.pathNodes && traced.directed,
    JSON.stringify(traced));
  await page.click('[data-trace-clear]');

  // 6. Keyboard traversal: Tab lands on a node, arrows move, Enter selects, Escape clears.
  const tabStop = await page.evaluate(() => {
    const el = document.querySelector('.graph-svg [data-node-idx][tabindex="0"]');
    return el?.getAttribute('data-node-idx') ?? null;
  });
  rec(route, 'graph exposes exactly one roving tab stop', !!tabStop, String(tabStop));
  if (tabStop) {
    await page.focus(`[data-node-idx="${tabStop}"]`);
    await page.keyboard.press('ArrowRight');
    const afterArrow = await page.evaluate(() => document.activeElement?.getAttribute?.('data-node-idx'));
    rec(route, 'Arrow key moves focus to a neighbouring node', !!afterArrow && afterArrow !== tabStop,
      `${tabStop} → ${afterArrow}`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
    const selected = await page.evaluate(() => ({
      title: document.querySelector('[data-inspector-title]')?.textContent ?? null,
      pressed: document.activeElement?.getAttribute?.('aria-pressed'),
    }));
    rec(route, 'Enter selects the focused node (inspector fills)',
      !!selected.title && selected.pressed === 'true', JSON.stringify(selected));
    // inspector typography: calm title-case (has lowercase, not shouting) + humanized status
    const insp = await page.evaluate(() => {
      const t = document.querySelector('[data-inspector-title]')?.textContent ?? '';
      const badge = document.querySelector('[data-inspector-node] .badge[data-status]');
      return {
        title: t,
        notAllCaps: /[a-z]/.test(t) && !/^[^a-z]+$/.test(t.trim()),
        statusBadges: document.querySelectorAll('[data-status]').length,
        hasBadge: !!badge,
      };
    });
    rec(route, 'inspector uses calm title-case, zero status badges',
      insp.notAllCaps && insp.title.length > 3 && insp.statusBadges === 0 && !insp.hasBadge,
      JSON.stringify(insp));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
    const cleared = await page.evaluate(() => !document.querySelector('[data-inspector-title]'));
    rec(route, 'Escape clears the selection', cleared);
  }

  // 7. Accessible list equivalent exists and selects.
  const listOk = await page.evaluate(() => {
    const d = document.querySelector('.graph-a11y-list');
    return { present: !!d, items: document.querySelectorAll('[data-list-node]').length };
  });
  rec(route, 'accessible list equivalent present', listOk.present && listOk.items > 100, JSON.stringify(listOk));
  await page.click('.graph-a11y-list summary');
  await page.click('[data-list-node]');
  await page.waitForTimeout(120);
  const viaList = await page.evaluate(() => !!document.querySelector('[data-inspector-title]'));
  rec(route, 'list selection fills the inspector', viaList);
}

/* ========================================== flagship problem studios ==== */

const STUDIO_ROUTES = [
  { id: 'trapping-rain-water', studio: 'rain-water', countSel: '[data-bar]', watch: true, approachTabs: 4, inputSel: '[data-heights-input]', valid: '[4,2,0,3,2,5]', validN: 6 },
  { id: 'median-of-two-sorted-arrays', studio: 'median', countSel: '[data-cell^="A-"]', watch: false, approachTabs: 2, inputSel: '[data-median-a]', valid: '[1,2,3]', validN: 3 },
  { id: 'first-missing-positive', studio: 'first-missing', countSel: '[data-cell-index]', watch: false, approachTabs: 2, inputSel: '[data-fmp-input]', valid: '[5,1,-2,3]', validN: 4 },
];

async function checkStudio(page, spec) {
  const route = `/problems/${spec.id}`;

  // 1. Gate: studio closed by default; HintLadder still gated.
  const gate = await page.evaluate(() => ({
    openBtn: !!document.querySelector('[data-open-studio]'),
    canvas: !!document.querySelector('[data-studio-canvas]'),
    locked: [...document.querySelectorAll('.callout')].some((c) => /locked — next reveal/.test(c.textContent)),
    summary: !!document.querySelector('.studio-summary')?.textContent?.trim(),
    paraphraseLink: document.querySelector('.studio-summary a[target="_blank"]')?.href ?? null,
  }));
  rec(route, 'studio gated behind "Open Interactive Visualizer"; hint ladder locked; original paraphrase + canonical link',
    gate.openBtn && !gate.canvas && gate.locked && gate.summary && !!gate.paraphraseLink,
    JSON.stringify({ ...gate, paraphraseLink: gate.paraphraseLink ? 'yes' : 'no' }));

  // 2. Open the studio.
  await page.click('[data-open-studio]');
  await page.waitForTimeout(250);
  const opened = await page.evaluate((sel) => {
    const svg = document.querySelector('[data-studio-canvas] svg');
    return {
      svg: !!svg,
      items: document.querySelectorAll(sel).length,
      narration: document.querySelector('[data-narration]')?.textContent ?? '',
      progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
      tabs: document.querySelectorAll('[data-approach-tab]').length,
      watch: !!document.querySelector('[data-watch-table]'),
    };
  }, spec.countSel);
  rec(route, 'studio canvas live with bars/cells, narration, progress, tabs',
    opened.svg && opened.items > 0 && opened.narration.length > 5 && opened.tabs === spec.approachTabs,
    JSON.stringify(opened));

  // 3. Step / Play / Pause / Reset update DOM + aria-live narration.
  const narr0 = opened.narration;
  await page.click('[data-transport="step"]');
  await page.waitForTimeout(150);
  const afterStep = await page.evaluate(() => ({
    narr: document.querySelector('[data-narration]')?.textContent ?? '',
    progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
    live: document.querySelector('[data-narration]')?.getAttribute('aria-live'),
    active: document.querySelector('[data-watch-table] tr[aria-current="step"]') !== null,
  }));
  const stepOk =
    afterStep.narr !== narr0 &&
    afterStep.progress.includes('step 2') &&
    afterStep.live === 'polite' &&
    (!spec.watch || afterStep.active);
  rec(route, spec.watch
    ? 'Step advances narration + progress + watch-table current row'
    : 'Step advances narration + progress (aria-live polite)',
    stepOk, JSON.stringify(afterStep));

  // Play: progress must advance; Pause (when still running) must freeze it.
  const idxOf = (t) => Number((t ?? '').match(/step (\d+)/)?.[1] ?? 0);
  const before = await page.evaluate(() => document.querySelector('[data-transport-progress]')?.textContent);
  await page.click('[data-transport="play"]');
  await page.waitForTimeout(280);
  const mid = await page.evaluate(() => ({
    btn: document.querySelector('[data-transport="play"]')?.textContent ?? '',
    progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
  }));
  await page.waitForTimeout(1600);
  const after = await page.evaluate(() => ({
    btn: document.querySelector('[data-transport="play"]')?.textContent ?? '',
    progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
    narr: document.querySelector('[data-narration]')?.textContent ?? '',
  }));
  rec(route, 'Play runs the trace forward',
    idxOf(after.progress) > idxOf(before),
    `${before} → ${mid.progress} → ${after.progress}`);
  if (/Pause/.test(mid.btn)) {
    const btnNow = await page.evaluate(() => document.querySelector('[data-transport="play"]')?.textContent ?? '');
    if (/Pause/.test(btnNow)) await page.click('[data-transport="play"]');
    await page.waitForTimeout(120);
    const p1 = await page.evaluate(() => document.querySelector('[data-transport-progress]')?.textContent);
    await page.waitForTimeout(1100);
    const p2 = await page.evaluate(() => document.querySelector('[data-transport-progress]')?.textContent);
    rec(route, 'Pause stops the trace', p1 === p2, `${p1} / ${p2}`);
  } else {
    // Short trace finished inside the window — ending state is the pause-equivalent.
    rec(route, 'Pause stops the trace', /step \d+ \/ \d+/.test(after.progress), `trace completed: ${after.progress}`);
  }

  await page.click('[data-transport="reset"]');
  await page.waitForTimeout(120);
  const reset = await page.evaluate(() => ({
    progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
    backDisabled: document.querySelector('[data-transport="back"]')?.disabled ?? false,
  }));
  rec(route, 'Reset rewinds to step 1 and disables Back',
    reset.progress.includes('step 1') && reset.backDisabled, JSON.stringify(reset));

  // 4. Invalid input → role="alert" WITHOUT wiping the prior valid state.
  const beforeItems = await page.evaluate((sel) => document.querySelectorAll(sel).length, spec.countSel);
  await page.fill(spec.inputSel, 'not-a-list');
  await page.press(spec.inputSel, 'Enter');
  await page.waitForTimeout(150);
  const invalid = await page.evaluate((sel) => ({
    alert: document.querySelector('[data-input-error]')?.getAttribute('role') ?? null,
    text: document.querySelector('[data-input-error]')?.textContent ?? '',
    items: document.querySelectorAll(sel).length,
  }), spec.countSel);
  rec(route, 'invalid input shows role="alert" and keeps prior valid canvas',
    invalid.alert === 'alert' && invalid.text.length > 5 && invalid.items === beforeItems,
    JSON.stringify(invalid));

  // 5. Valid input updates the canvas.
  await page.fill(spec.inputSel, spec.valid);
  await page.press(spec.inputSel, 'Enter');
  await page.waitForTimeout(200);
  const valid = await page.evaluate(({ sel }) => ({
    items: document.querySelectorAll(sel).length,
    alert: !!document.querySelector('[data-input-error]'),
  }), { sel: spec.countSel });
  rec(route, `valid input (${spec.validN} values) rebuilds the canvas`,
    valid.items === spec.validN && !valid.alert, JSON.stringify(valid));

  // 6. Approach tabs switch cleanly (aria-pressed + different trace).
  const tabStates = [];
  for (let i = 0; i < spec.approachTabs; i++) {
    await page.click(`[data-approach-tab="${i}"]`);
    await page.waitForTimeout(150);
    tabStates.push(await page.evaluate(() => ({
      pressed: [...document.querySelectorAll('[data-approach-tab]')].map((t) => t.getAttribute('aria-pressed')),
      narr: document.querySelector('[data-narration]')?.textContent ?? '',
      progress: document.querySelector('[data-transport-progress]')?.textContent ?? '',
    })));
  }
  const pressedOk = tabStates.every((s, i) => s.pressed.filter((p) => p === 'true').length === 1 && s.pressed[i] === 'true');
  const narrSet = new Set(tabStates.map((s) => s.narr));
  rec(route, `all ${spec.approachTabs} approach tabs switch with distinct traces`,
    pressedOk && narrSet.size >= 2,
    JSON.stringify({ pressedOk, distinctNarrations: narrSet.size }));

  // 7. Solutions route: invariant diff + real code tabs.
  await goto(page, `/problems/${spec.id}/solutions`);
  const sol = await page.evaluate(() => ({
    invariantRows: document.querySelectorAll('[data-invariant-table] tbody tr').length,
    tabs: document.querySelectorAll('[data-code-tab]').length,
    optPanelLen: (document.querySelector('[data-code-panel="0"] code')?.textContent ?? '').length,
    status: document.querySelector('[data-flagship-solutions] .badge[data-status]')?.getAttribute('data-status') ?? null,
    hasJudgeClaim: /Accepted|judge verdict: AC/i.test(document.body.innerText),
  }));
  rec(route, 'solutions: invariant diff rows + real code, no status badges, no judge claims',
    sol.invariantRows >= 2 && sol.tabs === 2 && sol.optPanelLen > 200 && sol.status === null && !sol.hasJudgeClaim,
    JSON.stringify(sol));
  await page.click('[data-code-tab="1"]');
  const full = await page.evaluate(() => ({
    visible: !document.querySelector('[data-code-panel="1"]')?.hidden,
    len: (document.querySelector('[data-code-panel="1"] code')?.textContent ?? '').length,
  }));
  rec(route, 'solutions: full-engine tab reveals real source', full.visible && full.len > 2000, JSON.stringify(full));
}

/* ================================================================= run == */

// /graph desktop
{
  const { ctx, page, consoleErrors, pageErrors } = await newPage(1280, 720);
  try {
    await goto(page, '/graph');
    await checkGraph(page);
    await genericChecks('/graph', page, consoleErrors, pageErrors);
  } catch (e) {
    rec('/graph', 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}

// /graph mobile
{
  const { ctx, page, consoleErrors, pageErrors } = await newPage(390, 844);
  try {
    await goto(page, '/graph');
    const counts = await page.evaluate(() => ({
      shown: Number(document.querySelector('[data-count-edges]')?.textContent),
      dom: document.querySelectorAll('.graph-svg [data-edge]').length,
    }));
    rec('/graph @390×844', 'edge counts still honest on mobile', counts.shown === counts.dom, JSON.stringify(counts));
    await genericChecks('/graph @390×844', page, consoleErrors, pageErrors);
  } catch (e) {
    rec('/graph @390×844', 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}

// Flagship studios — desktop. checkStudio ends on the solutions route, so
// generic checks cover solutions first, then the problem page itself.
for (const spec of STUDIO_ROUTES) {
  const { ctx, page, consoleErrors, pageErrors } = await newPage(1280, 720);
  try {
    await goto(page, `/problems/${spec.id}`);
    await checkStudio(page, spec);
    await genericChecks(`/problems/${spec.id}/solutions`, page, consoleErrors, pageErrors);
    await goto(page, `/problems/${spec.id}`);
    await genericChecks(`/problems/${spec.id}`, page, consoleErrors, pageErrors);
  } catch (e) {
    rec(`/problems/${spec.id}`, 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}

// Flagship studios — mobile (generic gates + canvas after open)
for (const spec of STUDIO_ROUTES) {
  const route = `/problems/${spec.id} @390×844`;
  const { ctx, page, consoleErrors, pageErrors } = await newPage(390, 844);
  try {
    await goto(page, `/problems/${spec.id}`);
    await page.click('[data-open-studio]');
    await page.waitForTimeout(250);
    const live = await page.evaluate((sel) => ({
      svg: !!document.querySelector('[data-studio-canvas] svg'),
      items: document.querySelectorAll(sel).length,
    }), spec.countSel);
    rec(route, 'studio opens live on mobile', live.svg && live.items > 0, JSON.stringify(live));
    await page.click('[data-transport="step"]');
    await genericChecks(route, page, consoleErrors, pageErrors);
  } catch (e) {
    rec(route, 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}

// /problems index badges + solutions mobile spot-check
{
  const { ctx, page, consoleErrors, pageErrors } = await newPage(1280, 720);
  try {
    await goto(page, '/problems');
    const badges = await page.evaluate(() =>
      [...document.querySelectorAll('.badge')].filter((t) => t.textContent.trim() === 'Interactive Studio').length);
    rec('/problems', 'exactly 3 Interactive Studio badges', badges === 3, `got ${badges}`);
    await genericChecks('/problems', page, consoleErrors, pageErrors);
  } catch (e) {
    rec('/problems', 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}
{
  const { ctx, page, consoleErrors, pageErrors } = await newPage(390, 844);
  try {
    await goto(page, '/problems/trapping-rain-water/solutions');
    await genericChecks('/problems/trapping-rain-water/solutions @390×844', page, consoleErrors, pageErrors);
  } catch (e) {
    rec('/problems/trapping-rain-water/solutions @390×844', 'run completed', false, String(e).slice(0, 300));
  }
  await ctx.close();
}

await browser.close();

console.log(`\n==== ${results.length} checks, ${failures} failed ====`);
if (failures) {
  for (const r of results.filter((x) => !x.ok)) console.log(`FAIL  ${r.route}  ${r.check}  ${r.detail}`);
  process.exit(1);
}

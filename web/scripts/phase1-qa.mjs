/**
 * Phase-1 bug-fix verification probe.
 * Headless checks over every checklist route at 1280×720 (array-memory at the
 * task's 1280×712, home also at 1440×900 for the 6-stat row) plus a 390×844
 * mobile spot. Usage: node scripts/phase1-qa.mjs  (server must be on :4321)
 */
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

const regs = JSON.parse(readFileSync(new URL('../src/generated/registries.json', import.meta.url)));
const lc0042 = regs.problems.find((p) => p.id === 'PROB-LC-0042');
const approaches = lc0042?.solution_approaches ?? [];

// Phase 2: freedom prose is hidden from reader pages but MUST stay in the
// compiled doc JSON (source/provenance fidelity).
{
  const t = regs.topics.find((x) => x.slug === 'paged-attention');
  const jp = new URL(`../src/generated/docs/${String(t?.contentFile ?? '').replace(/\.md$/, '')}.json`, import.meta.url);
  const ok = existsSync(jp) && readFileSync(jp, 'utf8').includes('Creative and Implementation Freedom');
  rec('/compiled-json', 'freedomHtml retained in compiled doc JSON', ok, jp.pathname.split('/').slice(-2).join('/'));
}

// Global internal-spec strip: NO internal builder/spec text may reach any
// compiled reader-facing page. Scans EVERY dist/topics/*.html (all 104 topic
// pages) plus every dist/problems/*.html for the banned strings.
{
  const FORBIDDEN = [
    'Website Presentation, Visual & Interaction Specification',
    'Local Website Presentation & Interaction Specification',
    'Website Presentation & Interaction Specification', // covers the plain variant too
    'Creative and Implementation Freedom',
    'Chapter Accent Override',
    'Accent Override',
    'PART A',
    'PART B',
    'Page Layout:',
    'Interactive Experience:',
    'Route:',
  ];
  const walk = (d, out = []) => {
    if (!existsSync(d)) return out;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f, out);
      else if (f.endsWith('.html')) out.push(f);
    }
    return out;
  };
  const scanDir = (label, relDir, minFiles) => {
    const dir = fileURLToPath(new URL(relDir, import.meta.url));
    const files = walk(dir);
    const hits = [];
    for (const f of files) {
      const html = readFileSync(f, 'utf8');
      for (const s of FORBIDDEN) {
        if (html.includes(s)) hits.push(`${path.basename(f)} :: ${s}`);
      }
    }
    rec(label, `all ${files.length} compiled pages clear of internal spec text (${FORBIDDEN.length} strings)`,
      files.length >= minFiles && hits.length === 0,
      hits.length ? hits.slice(0, 8).join(' | ') : `${FORBIDDEN.length} × ${files.length} = 0 hits`);
  };
  scanDir('/topics/*', '../dist/topics/', 100);
  scanDir('/problems/*', '../dist/problems/', 40);
}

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
  // 1. no horizontal page overflow (ignore content inside scrollable/clipped ancestors)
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

  // 2. broken internal links
  const hrefs = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll('a[href]')]
      .map((a) => a.getAttribute('href'))
      .filter((h) => h && h.startsWith('/') && !h.startsWith('//')))]
  );
  const broken = [];
  for (const h of hrefs) {
    const clean = h.split('#')[0].split('?')[0];
    if (!clean) continue;
    try {
      const res = await page.request.get(BASE + clean, { timeout: 15000 });
      if (res.status() >= 400) broken.push(`${h} (${res.status()})`);
    } catch (e) {
      broken.push(`${h} (${String(e).slice(0, 60)})`);
    }
  }
  rec(route, `internal links ok (${hrefs.length})`, broken.length === 0, broken.slice(0, 5).join(', '));

  // 3. console / page errors
  rec(route, 'no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  rec(route, 'no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

  // 4. axe — same WCAG tag scope as scripts/visual-qa.mjs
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

/* ---------------- route-specific checks ---------------- */

async function checkHome(page) {
  const stats = await page.evaluate(() =>
    [...document.querySelectorAll('.hero .stats > div')].map((d) => {
      const r = d.getBoundingClientRect();
      return { y: Math.round(r.y), x: Math.round(r.x) };
    })
  );
  const rows = new Map();
  for (const s of stats) {
    const key = stats.filter((o) => Math.abs(o.y - s.y) < 8).length;
    rows.set(Math.round(s.y / 8) * 8, key);
  }
  const groups = [...rows.values()];
  rec('/', '6 hero stats grouped (no orphan)', stats.length === 6 && groups.every((g) => g === 3 || g === 6),
    `rows=${JSON.stringify(groups)}`);

  const manifest = await page.evaluate(() => {
    const bars = [...document.querySelectorAll('.manifest-strip .depth-bar')].map((b) => b.getBoundingClientRect());
    let overlap = 0;
    for (let i = 0; i < bars.length; i++)
      for (let j = i + 1; j < bars.length; j++) {
        const a = bars[i], b = bars[j];
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap++;
      }
    const details = document.querySelector('.raw-ids');
    return {
      bars: bars.length, overlap,
      detailsPresent: !!details, detailsClosed: details ? !details.open : false,
      phaseRows: document.querySelectorAll('.phase-row').length,
      policy: (document.querySelector('.evidence-policy')?.textContent ?? '').length,
    };
  });
  rec('/', 'manifest editorial strip: phase bars + honest policy + collapsed raw IDs',
    manifest.phaseRows >= 4 && manifest.bars >= 4 && manifest.overlap === 0 &&
    manifest.detailsPresent && manifest.detailsClosed && manifest.policy > 40,
    JSON.stringify(manifest));

  const p2 = await page.evaluate(() => ({
    stories: document.querySelectorAll('.story-grid .story-card').length,
    atlas: document.querySelectorAll('.atlas-grid .atlas-card').length,
    flagship: document.querySelectorAll('.flagship-grid .flagship-card').length,
    dagLinks: document.querySelectorAll('.hero-art a.dag-node').length,
    freedom: document.body.textContent.includes('Creative and Implementation Freedom'),
    snake: [...document.querySelectorAll('.badge, .chip')]
      .filter((el) => /_[a-z]/.test(el.textContent || ''))
      .map((el) => (el.textContent || '').trim()).slice(0, 6),
    atlasBars: document.querySelectorAll('.atlas-card .depth-bar').length,
    flagshipThumbs: document.querySelectorAll('.flagship-card .thumb').length,
  }));
  rec('/', 'Phase-2 grids: 3 stories / 12 atlas / 6 flagship, no orphan slots',
    p2.stories === 3 && p2.atlas === 12 && p2.flagship === 6 &&
    p2.atlasBars === 12 && p2.flagshipThumbs === 6,
    JSON.stringify(p2));
  rec('/', 'hero DAG interactive (7 node links), freedom hidden, pills humanized',
    p2.dagLinks === 7 && !p2.freedom && p2.snake.length === 0,
    JSON.stringify({ dagLinks: p2.dagLinks, freedom: p2.freedom, snake: p2.snake }));
}

async function checkHome1440(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  const rows = await page.evaluate(() => {
    const ys = [...document.querySelectorAll('.hero .stats > div')].map((d) => Math.round(d.getBoundingClientRect().y));
    return [...new Set(ys)].length;
  });
  rec('/ @1440', '6 stats in one row', rows === 1, `distinct rows=${rows}`);
}

async function checkLabsIndex(page) {
  const html = await page.content();
  rec('/labs', 'paged-attention lab card present', html.includes('VIZ-AI-PAGED-001') && /paged-attention/.test(html));
  const href = await page.evaluate(() =>
    [...document.querySelectorAll('a')].find((a) => a.textContent.includes('PagedAttention'))?.getAttribute('href'));
  rec('/labs', 'paged card links to /topics/paged-attention', href === '/topics/paged-attention', String(href));
  const p2 = await page.evaluate(() => ({
    cards: document.querySelectorAll('.lab-grid .lab-card').length,
    steps: [...document.querySelectorAll('.lab-card .badge')].filter((b) => /\d+ steps/.test(b.textContent)).length,
    thumbs: document.querySelectorAll('.lab-grid .thumb').length,
    roadmap: document.querySelector('.roadmap'),
    roadmapItems: document.querySelectorAll('.roadmap-group li').length,
    snake: [...document.querySelectorAll('.badge, .chip')]
      .filter((el) => /_[a-z]/.test(el.textContent || ''))
      .map((el) => (el.textContent || '').trim()).slice(0, 6),
  }));
  rec('/labs', 'showcase: 9 lab cards with SVG thumbs + honest step badges',
    p2.cards === 9 && p2.thumbs === 9 && p2.steps === 9 && p2.snake.length === 0,
    JSON.stringify(p2));
  rec('/labs', 'roadmap collapsed by default with 33 speced labs grouped by domain',
    !!p2.roadmap && !p2.roadmap.open && p2.roadmapItems === 33,
    JSON.stringify({ open: p2.roadmap?.open, items: p2.roadmapItems }));
}

async function checkArrayMemory(page) {
  // hydrate the client:visible island before interacting
  await page.locator('#lab-island').scrollIntoViewIfNeeded();
  await page.waitForSelector('button:has-text("Failure mode")', { timeout: 20000 });
  const svg = '#lab-island [data-lab-canvas] svg';
  const count = async () => page.locator(`${svg} g[transform^="translate"]`).count();
  const defaultCells = await count();
  const defaultClipped = await page.evaluate((sel) => {
    const s = document.querySelector(sel);
    if (!s) return 'no svg';
    const sr = s.getBoundingClientRect();
    for (const g of s.querySelectorAll('g[transform^="translate"]')) {
      const r = g.getBoundingClientRect();
      if (r.right > sr.right + 1 || r.left < sr.left - 1) return `cell right=${Math.round(r.right)} svg=${Math.round(sr.right)}`;
    }
    return null;
  }, svg);
  rec('/topics/arrays @1280×712', 'default cells unclipped', defaultClipped === null, defaultClipped ?? `${defaultCells} cells`);

  await page.click('button.chip:has-text("Failure mode")');
  await page.click('button:has-text("Apply")');
  await page.waitForTimeout(400);
  // step forward to the insert-completion step (8 cells, i=0..7)
  for (let i = 0; i < 15; i++) {
    const n = await count();
    if (n >= 8) break;
    const fwd = page.locator('button[aria-label="Step forward"]:not([disabled])');
    if ((await fwd.count()) === 0) break;
    await fwd.click();
    await page.waitForTimeout(120);
  }
  const cells = await count();
  // poll: React may still be committing the stepped-to frame
  let detail = null;
  for (let i = 0; i < 10; i++) {
    detail = await page.evaluate((sel) => {
      const s = document.querySelector(sel);
      if (!s) return { err: 'no svg' };
      const sr = s.getBoundingClientRect();
      const gs = [...s.querySelectorAll('g[transform^="translate"]')];
      const labels = gs.map((g) => (g.textContent || '').trim());
      let clipped = null;
      for (const g of gs) {
        const r = g.getBoundingClientRect();
        if (r.right > sr.right + 1) { clipped = `right=${Math.round(r.right)} svgRight=${Math.round(sr.right)}`; break; }
      }
      const labelText = [...s.querySelectorAll('text')].map((t) => t.textContent).join(' | ');
      return { n: gs.length, clipped, has7: labels.some((l) => l.includes('i=7') && l.includes('0x101C')), labelText };
    }, svg);
    if (detail?.has7 && detail.n >= 8) break;
    await page.waitForTimeout(200);
  }
  rec('/topics/arrays @1280×712', 'failure mode: 8 cells i=0..7 present', cells === 8 && detail.has7,
    `cells=${cells} hasI7=${detail.has7}`);
  rec('/topics/arrays @1280×712', 'failure mode: cell i=7 unclipped', !detail.clipped, detail.clipped ?? 'ok');
  rec('/topics/arrays @1280×712', 'factual cache-line label',
    detail.labelText.includes('First 16 bytes (4 × int32) of a 64-byte L1 cache line'), detail.labelText.slice(0, 200));
}

async function attentionChecks(route, page, expectDefault = 'kv') {
  // hydrate + default mode
  await page.locator('#lab-island').scrollIntoViewIfNeeded();
  await page.waitForSelector('#lab-island button', { timeout: 20000 });
  const label = expectDefault === 'kv' ? 'KV-cache growth' : 'Attention pass';
  const defaultPressed = await page.evaluate((l) =>
    [...document.querySelectorAll('#lab-island button')].find((b) => b.textContent.includes(l))?.getAttribute('aria-pressed'), label);
  rec(route, `${expectDefault} view is default`, defaultPressed === 'true', `aria-pressed=${defaultPressed}`);

  const scan = async (modeLabel) => {
    if (modeLabel) {
      await page.click(`button:has-text("${modeLabel}")`);
      await page.waitForTimeout(300);
    }
    return page.evaluate(() => {
      const texts = [...document.querySelectorAll('#lab-island [data-lab-canvas] svg text')];
      const title = texts.find((t) => (t.textContent || '').includes('Scaled scores'));
      const ks = texts.filter((t) => /^k[0-3]$/.test((t.textContent || '').trim()));
      if (!title) return { title: false, ks: ks.length, overlap: false };
      const tr = title.getBoundingClientRect();
      const hit = ks.filter((k) => {
        const r = k.getBoundingClientRect();
        return r.left < tr.right && tr.left < r.right && r.top < tr.bottom && tr.top < r.bottom;
      }).map((k) => k.textContent);
      return { title: true, ks: ks.length, overlap: hit.length > 0, hit };
    });
  };

  const kv = await scan(null);
  rec(route, 'k0..k3 present (KV view)', kv.ks >= 4 || !kv.title, JSON.stringify(kv));
  if (kv.title) rec(route, 'k headers clear of S title (KV)', !kv.overlap, JSON.stringify(kv));

  const sc = await scan('Attention pass');
  if (sc.title) {
    rec(route, 'S title present (scores)', sc.title && sc.ks >= 4, JSON.stringify(sc));
    rec(route, 'k0..k3 clear of Scaled scores title (scores)', !sc.overlap, JSON.stringify(sc));
  } else {
    rec(route, 'S title present (scores)', false, 'title text not found in scores mode');
  }
}

async function checkTopicsContent(route, page) {
  const res = await page.evaluate(() => {
    const text = document.body.innerText;
    const banned = ['PART A', 'PART B', 'Chapter Accent Override', 'Route:'].filter((b) => text.includes(b));
    const routeLine = false;
    const eqs = [...document.querySelectorAll('eq')];
    // inline math must never become a full-width block; inline-block containment
    // (with in-box scrolling only when genuinely wider) is allowed.
    const inlineBad = eqs.filter((e) => {
      const d = getComputedStyle(e).display;
      if (d === 'block' || d === 'flex' || d === 'grid') return true;
      const r = e.getBoundingClientRect();
      const pr = e.parentElement.getBoundingClientRect();
      return r.width >= pr.width - 2 && e.scrollWidth <= e.clientWidth + 2;
    }).map((e) => e.textContent.slice(0, 30));
    const eqnEls = [...document.querySelectorAll('eqn')];
    const eqnBad = eqnEls.filter((e) => getComputedStyle(e).display === 'inline').length;
    const eqScroll = eqs.filter((e) => e.scrollWidth > e.clientWidth + 2).length;
    const katexDisplay = [...document.querySelectorAll('.doc .katex-display')];
    const centered = katexDisplay.filter((k) => {
      if (k.scrollWidth > k.clientWidth + 2) return true; // allowed: inner scroll
      const pr = k.parentElement.getBoundingClientRect();
      const kr = k.getBoundingClientRect();
      return Math.abs((kr.left + kr.right) / 2 - (pr.left + pr.right) / 2) <= 4;
    }).length;
    return {
      banned, routeLine,
      eqCount: eqs.length, inlineBad, eqnCount: eqnEls.length, eqnBad, eqScroll,
      katexDisplay: katexDisplay.length, centered,
      freedomHidden: !document.body.textContent.includes('Creative and Implementation Freedom'),
      hasCitations: /Bahdanau|Vaswani|arXiv/.test(text),
      hasEq: text.includes('sqrt') || document.querySelectorAll('.katex').length > 0,
      snakePills: [...document.querySelectorAll('.badge, .chip')]
        .filter((el) => /_[a-z]/.test(el.textContent || ''))
        .map((el) => (el.textContent || '').trim()).slice(0, 6),
      dataStatus: document.querySelectorAll('[data-status]').length,
    };
  });
  rec(route, 'no raw spec dumps (PART/Route/Accent)', res.banned.length === 0 && !res.routeLine,
    JSON.stringify({ banned: res.banned, routeLine: res.routeLine }));
  rec(route, `inline math strictly inline (${res.eqCount} eq)`, res.eqCount === 0 || (res.inlineBad.length === 0 && res.eqScroll === 0),
    JSON.stringify({ inlineBad: res.inlineBad, scroll: res.eqScroll }));
  rec(route, `display math block+centered (${res.katexDisplay} eqn)`, res.eqnBad === 0 && res.centered === res.katexDisplay,
    JSON.stringify({ eqnBad: res.eqnBad, centered: res.centered, eqnCount: res.eqnCount }));
  rec(route, 'freedom hidden from reader; citations + eq preserved', res.freedomHidden && res.hasCitations && res.hasEq,
    JSON.stringify({ freedomHidden: res.freedomHidden, citations: res.hasCitations, eq: res.hasEq }));
  rec(route, 'humanized pills (no raw snake_case) + canonical data-status', res.snakePills.length === 0 && res.dataStatus > 0,
    JSON.stringify({ snake: res.snakePills, dataStatus: res.dataStatus }));
}

async function checkLabIsland(route, page) {
  await page.locator('#lab-island').scrollIntoViewIfNeeded();
  await page.waitForSelector('#lab-island button', { timeout: 20000 });
  const ok = await page.evaluate(() => {
    const pressed = [...document.querySelectorAll('#lab-island button')].filter((b) => b.getAttribute('aria-pressed') === 'true');
    return { island: !!document.querySelector('#lab-island button'), activeModes: pressed.map((b) => b.textContent.trim()) };
  });
  rec(route, 'attention lab embedded with an active view', ok.island && ok.activeModes.length === 1, JSON.stringify(ok));
}

async function checkEngineering(page) {
  const res = await page.evaluate(() => {
    const h3s = [...document.querySelectorAll('.card-grid h3')];
    const raw = h3s.filter((h) => (h.textContent || '').includes('`')).map((h) => h.textContent.slice(0, 50));
    const quick = h3s.find((h) => h.textContent.includes('Quicklist'));
    return { total: h3s.length, raw, quickHasCode: !!quick?.querySelector('code') };
  });
  rec('/engineering', `no raw backticks in ${res.total} case titles`, res.raw.length === 0, res.raw.slice(0, 3).join(' | '));
  rec('/engineering', 'backticked title renders as <code>', res.quickHasCode, '');
}

async function checkCase(page) {
  const res = await page.evaluate(() => {
    const doc = document.querySelector('.doc');
    const dossier = document.querySelector('#dossier');
    const otherIds = [...(doc?.querySelectorAll('code') ?? [])]
      .map((c) => c.textContent)
      .filter((t) => /^CASE-/.test(t) && t !== 'CASE-REDIS-QUICKLIST-001');
    const h1 = document.querySelector('h1');
    const sourcesDd = [...document.querySelectorAll('.fact-list dt')]
      .find((dt) => dt.textContent.trim() === 'Source' || dt.textContent.trim() === 'Sources')
      ?.nextElementSibling?.textContent?.trim();
    const asideLinks = [...document.querySelectorAll('aside a[href^="http"]')].map((a) => a.getAttribute('href'));
    const headChips = [...document.querySelectorAll('header a.chip')].map((a) => a.getAttribute('href'));
    const nav = document.querySelector('.page-nav');
    const navLinks = [...(nav?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href'));
    return {
      dossierLis: dossier?.querySelectorAll('li').length ?? 0,
      hasRedis: !!dossier?.textContent.includes('CASE-REDIS-QUICKLIST-001'),
      otherIds: [...new Set(otherIds)],
      h1Code: !!h1?.querySelector('code'),
      h1Backtick: (h1?.textContent || '').includes('`'),
      sourcesDd, asideLinks, headChips, navLinks,
      navText: nav?.innerText ?? '',
      docLis: doc?.querySelectorAll('li').length ?? 0,
    };
  });
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'renders only the requested dossier',
    res.dossierLis === 1 && res.hasRedis && res.otherIds.length === 0,
    JSON.stringify({ lis: res.dossierLis, hasRedis: res.hasRedis, otherIds: res.otherIds }));
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'h1 backticks → <code>', res.h1Code && !res.h1Backtick, '');
  const n = Number(res.sourcesDd);
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'sidebar Sources > 0', Number.isFinite(n) && n > 0, `Sources=${res.sourcesDd}`);
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'source links present & absolute',
    res.asideLinks.length > 0 && res.asideLinks.every((h) => /^https?:\/\//.test(h)),
    res.asideLinks.slice(0, 2).join(', '));
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'header primary-source chip',
    res.headChips.some((h) => /^https?:\/\//.test(h)), res.headChips.join(', '));
  rec('/cases/CASE-REDIS-QUICKLIST-001', 'prev/next + Back to Engineering nav',
    res.navLinks.includes('/engineering') && /Back to Engineering/.test(res.navText) &&
    (res.navLinks.length >= 2 || /First dossier|Last dossier/.test(res.navText)),
    JSON.stringify({ links: res.navLinks, text: res.navText.replace(/\n/g, ' / ') }));
}

async function checkExplore(page) {
  await page.waitForFunction(() => /of \d+ records shown/.test(document.querySelector('p[aria-live]')?.textContent ?? ''), null, { timeout: 15000 });
  const base = await page.evaluate(() => {
    const rows = document.querySelectorAll('.filters[role="group"]');
    const domainRow = [...rows].find((r) => r.getAttribute('aria-label') === 'Domains');
    const chips = [...domainRow.querySelectorAll('button')].filter((b) => !b.textContent.includes('All domains'));
    const pills = chips.map((b) => {
      const label = b.textContent.replace(/\d+$/, '').trim();
      const count = Number((b.textContent.match(/(\d+)$/) ?? [])[1]);
      return { label, count };
    });
    const total = Number((document.querySelector('p[aria-live]')?.textContent ?? '').match(/of (\d+)/)?.[1]);
    const shown = Number((document.querySelector('p[aria-live]')?.textContent ?? '').match(/^(\d+)/)?.[1]);
    return { pills, total, shown, sum: pills.reduce((a, p) => a + p.count, 0) };
  });
  const labelsLower = base.pills.map((p) => p.label.toLowerCase());
  rec('/explore', `domain pills unique & grouped (${base.pills.length} pills)`,
    new Set(labelsLower).size === labelsLower.length && base.sum === base.total && base.shown === base.total,
    JSON.stringify({ pills: base.pills.length, sum: base.sum, total: base.total }));
  const dupes = ['operating systems', 'graph search', 'graphs / ai search', 'dynamic programming', 'number theory', 'parallel algorithms'];
  const stray = labelsLower.filter((l) => dupes.includes(l) && !['operating systems', 'number theory', 'parallel algorithms'].includes(l));
  rec('/explore', 'no duplicate/split domain labels',
    stray.length === 0 && labelsLower.includes('operating systems') && labelsLower.includes('graphs') &&
    labelsLower.includes('design paradigms'),
    labelsLower.filter((l) => ['graphs', 'graph search', 'graphs / ai search', 'design paradigms', 'dynamic programming'].includes(l)).join(', '));

  const expect = { Graphs: 4, 'Operating Systems': 4, 'Design Paradigms': 3, 'Number Theory': 5, 'Parallel Algorithms': 1 };
  for (const [label, exp] of Object.entries(expect)) {
    const hit = base.pills.find((p) => p.label === label);
    rec('/explore', `pill "${label}" = ${exp}`, hit?.count === exp, `got ${hit?.count}`);
  }
  // click Graphs → shows exactly its records, All restores
  await page.click('button.chip:has-text("Graphs")');
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => document.querySelector('p[aria-live]')?.textContent ?? '');
  rec('/explore', 'Graphs pill filters to 4 records', /^4 of \d+/.test(after), after);
  await page.click('button.chip:has-text("All domains")');
  await page.waitForTimeout(250);
  const restored = await page.evaluate(() => document.querySelector('p[aria-live]')?.textContent ?? '');
  rec('/explore', 'All domains restores every record', restored.startsWith(`${base.total} of ${base.total}`), restored);
}

async function checkPapers(page) {
  const res = await page.evaluate(() => {
    const lede = document.querySelector('.lede')?.textContent ?? '';
    const emptyBadges = [...document.querySelectorAll('#papers-list .badge')].filter((b) => !b.textContent.trim()).length;
    const typeChips = [...document.querySelectorAll('.filters .chip')].map((c) => c.textContent.trim());
    return {
      lede: lede.includes('99 verified primary sources'),
      ledeText: lede.slice(0, 120),
      emptyBadges, typeChips,
    };
  });
  rec('/papers', 'subtitle "99 verified primary sources"', res.lede, res.ledeText);
  rec('/papers', 'no blank type pill', res.emptyBadges === 0 && res.typeChips.every((c) => c.length > 0),
    JSON.stringify({ empty: res.emptyBadges, chips: res.typeChips }));
}

async function checkAlgorithms(page) {
  const res = await page.evaluate(() => {
    const chips = [...document.querySelectorAll('.filters a.chip[href^="#"]')];
    const missing = chips.filter((c) => !document.getElementById(c.getAttribute('href').slice(1))).map((c) => c.getAttribute('href'));
    return { chips: chips.length, missing, smooth: getComputedStyle(document.documentElement).scrollBehavior };
  });
  rec('/algorithms', `top pills resolve to sections (${res.chips})`, res.chips > 0 && res.missing.length === 0,
    JSON.stringify(res.missing));
  // click first chip → section lands in view (scroll-padding-top clears sticky header)
  const before = await page.evaluate(() => window.scrollY);
  await page.click('.filters a.chip[href^="#"]');
  await page.waitForTimeout(900);
  const land = await page.evaluate((sel) => {
    const a = document.querySelector(sel);
    const t = document.getElementById(a.getAttribute('href').slice(1));
    return { y: window.scrollY, top: Math.round(t.getBoundingClientRect().top) };
  }, '.filters a.chip[href^="#"]');
  rec('/algorithms', 'pill click scrolls to its section', land.y > before && land.top >= -5 && land.top <= 160,
    JSON.stringify(land));
}

async function checkStructures(page) {
  const res = await page.evaluate(() => {
    const chips = [...document.querySelectorAll('a.chip')].filter((c) => c.textContent.includes('open'));
    return chips.map((c) => {
      const range = document.createRange();
      range.selectNodeContents(c);
      return { text: c.textContent.trim(), ws: getComputedStyle(c).whiteSpace, lines: range.getClientRects().length };
    });
  });
  rec('/structures', `open→ chips nowrap (${res.length})`,
    res.length > 0 && res.every((c) => c.ws === 'nowrap' && c.lines === 1),
    JSON.stringify(res.slice(0, 3)));
}

async function checkProblem(page) {
  const res = await page.evaluate(() => {
    const locked = [...document.querySelectorAll('.callout')].filter((c) => /locked — next reveal/.test(c.textContent));
    return locked.map((c) => {
      const strong = c.querySelector('strong');
      return { text: strong?.textContent ?? '', inLadder: c.textContent.includes('locked') };
    });
  });
  const bad = res.filter((r) => !approaches.includes(r.text));
  rec('/problems/PROB-LC-0042', `locked tiers show full approach strings (${res.length})`,
    res.length > 0 && bad.length === 0,
    JSON.stringify({ got: res.map((r) => r.text), bad: bad.map((b) => b.text) }));
}

async function checkArraysBadge(page) {
  const res = await page.evaluate(() => {
    const badge = [...document.querySelectorAll('.badge, .rail .badge, aside .badge')]
      .find((b) => b.getAttribute('data-status') === 'partially_verified');
    if (!badge) return { found: false };
    const range = document.createRange();
    range.selectNodeContents(badge);
    return {
      found: true,
      lines: range.getClientRects().length,
      ws: getComputedStyle(badge).whiteSpace,
      text: badge.textContent.trim(),
      status: badge.getAttribute('data-status'),
    };
  });
  rec('/topics/arrays', 'partially_verified badge humanized ("In Review"), single-line + canonical data-status',
    res.found && res.lines === 1 && res.ws === 'nowrap' && res.text === 'In Review' && res.status === 'partially_verified',
    JSON.stringify(res));
}

/* ---------------- run ---------------- */

const DESKTOP = [
  { path: '/', fn: checkHome, after: checkHome1440 },
  { path: '/labs', fn: checkLabsIndex },
  // The lab islands live on their topic routes (there are no /labs/<slug> pages —
  // git history confirms labs were always topic-embedded; /labs is the hub).
  { path: '/topics/arrays', fn: async (p) => { await checkArraysBadge(p); await checkArrayMemory(p); }, w: 1280, h: 712 },
  { path: '/topics/paged-attention', fn: async (p) => { await checkTopicsContent('/topics/paged-attention', p); await checkLabIsland('/topics/paged-attention', p); await attentionChecks('/topics/paged-attention', p, 'kv'); } },
  { path: '/topics/flash-attention', fn: async (p) => { await checkTopicsContent('/topics/flash-attention', p); await checkLabIsland('/topics/flash-attention', p); await attentionChecks('/topics/flash-attention', p, 'scores'); } },
  { path: '/engineering', fn: checkEngineering },
  { path: '/cases/CASE-REDIS-QUICKLIST-001', fn: checkCase },
  { path: '/explore', fn: checkExplore },
  { path: '/papers', fn: checkPapers },
  { path: '/algorithms', fn: checkAlgorithms },
  { path: '/structures', fn: checkStructures },
  { path: '/problems/PROB-LC-0042', fn: checkProblem },
];

for (const r of DESKTOP) {
  const { ctx, page, consoleErrors, pageErrors } = await newPage(r.w ?? 1280, r.h ?? 720);
  try {
    await goto(page, r.path);
    await r.fn(page);
    if (r.after) await r.after(page);
    await genericChecks(r.path, page, consoleErrors, pageErrors);
  } catch (e) {
    rec(r.path, 'route run completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}

// All six flagships get the 390×844 treatment too (task: zero h-overflow at
// both 1280×720 and 390×844 across the flagship set).
const MOBILE = ['/', '/topics/paged-attention', '/topics/arrays', '/explore',
  '/topics/linked-lists', '/topics/recursion', '/topics/dynamic-programming', '/topics/segment-trees'];
for (const path of MOBILE) {
  const { ctx, page, consoleErrors, pageErrors } = await newPage(390, 844);
  try {
    await goto(page, path);
    await genericChecks(`${path} @390×844`, page, consoleErrors, pageErrors);
  } catch (e) {
    rec(`${path} @390×844`, 'route run completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}

/* ---------------- Phase-3 flagship storytelling ---------------- */
const FLAGSHIP_SLUGS = ['arrays', 'linked-lists', 'recursion', 'dynamic-programming', 'segment-trees', 'paged-attention'];
const KNOWN_TIERS = new Set(['hypothetical', 'classical_puzzle', 'educational_simplification', 'documented_decision']);
// Locked 12-step bridge chain (prereq/relationship data — see session notes).
const BRIDGE_NEXT = {
  arrays: '/topics/linked-lists',
  'linked-lists': '/topics/graphs',
  recursion: '/topics/dynamic-programming',
  'dynamic-programming': '/topics/segment-trees',
  'segment-trees': '/topics/fenwick-trees',
  'paged-attention': '/topics/flash-attention',
};
const seenStories = new Set();

async function checkFlagshipStory(page, route, slug) {
  const base = await page.evaluate(() => {
    const insight = document.querySelector('.gate-insight');
    return {
      mystery: !!document.querySelector('[data-mystery]'),
      gate: !!document.querySelector('[data-gate]'),
      gateQ: (document.querySelector('.gate-q')?.textContent ?? '').trim().length,
      tier: document.querySelector('.mystery-card .badge')?.getAttribute('data-status') ?? '',
      storyId: (document.querySelector('.mystery-card .story-id')?.textContent ?? '').trim(),
      analogy: !!document.querySelector('[data-analogy] .analogy-maps li') && !!document.querySelector('[data-analogy] .analogy-breaks p'),
      misconception: !!document.querySelector('[data-misconception] .misclaim') && !!document.querySelector('[data-misconception] .mitruth'),
      nextHref: document.querySelector('[data-next-topic]')?.getAttribute('href') ?? '',
      rel: (document.querySelector('[data-relation]')?.textContent ?? '').trim(),
      insightHidden: insight?.hidden ?? null,
      expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded') ?? null,
      lens: document.querySelector('.lens')?.dataset.lens ?? null,
    };
  });
  rec(route, 'opening mystery + prediction gate (discovery)', base.mystery && base.gate && base.gateQ > 20 && base.insightHidden === true && base.expanded === 'false', `q=${base.gateQ} tier=${base.tier}`);
  rec(route, 'evidence tier honest + canonical story id', KNOWN_TIERS.has(base.tier) && /^STORY-[A-Z]+-\d{3}$/.test(base.storyId), `${base.storyId} ${base.tier}`);
  rec(route, 'analogy breakpoint (maps + breaks) & misconception callout', base.analogy && base.misconception);
  rec(route, 'next-curiosity bridge (relation pill + topic link)', /^\/topics\/[a-z0-9-]+$/.test(base.nextHref) && base.rel.length > 2, `${base.rel} → ${base.nextHref}`);
  rec(route, 'bridge follows the locked chain', base.nextHref === BRIDGE_NEXT[slug], `${base.nextHref} vs ${BRIDGE_NEXT[slug]}`);
  const target = await page.request.get(BASE + base.nextHref);
  rec(route, 'next-curiosity target responds 200', target.status() === 200, `${base.nextHref} → ${target.status()}`);

  // No story repeated across flagships.
  seenStories.add(base.storyId);
  rec(route, 'story id unique across flagships', seenStories.size === FLAGSHIP_SLUGS.indexOf(slug) + 1, [...seenStories].join(','));

  // Code tabs: only where real implementations exist; statuses honest.
  const code = await page.evaluate(() => {
    const bar = document.querySelector('[data-code-tabs]');
    if (!bar) return null;
    return {
      tabs: [...bar.querySelectorAll('[data-code-tab]')].map((t) => t.textContent.trim()),
      lens: [...bar.querySelectorAll('[data-code-panel]')].map((p) => p.querySelector('code')?.textContent.length ?? 0),
      statuses: [...bar.querySelectorAll('.tab-note .badge')].map((b) => b.getAttribute('data-status')),
    };
  });
  if (code) {
    const honest = code.statuses.every((s) => s === 'verified_executed' || s === 'reviewed_unexecuted');
    const multiVerified = code.tabs.length < 2 || code.statuses.includes('verified_executed');
    rec(route, 'code tabs honest + non-empty', code.tabs.length >= 1 && code.lens.every((l) => l > 100) && honest && multiVerified, JSON.stringify({ tabs: code.tabs, statuses: code.statuses, lens: code.lens }));
  } else {
    rec(route, 'no fabricated code tabs', true, 'unit has no multi-language implementations');
  }

  // Reveal via click
  await page.click('[data-gate-reveal]');
  const clicked = await page.evaluate(() => ({
    expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded'),
    hidden: document.querySelector('.gate-insight')?.hidden,
    len: (document.querySelector('.gate-insight')?.textContent ?? '').length,
  }));
  rec(route, 'Reveal insight (click) → aria-expanded + visible insight', clicked.expanded === 'true' && clicked.hidden === false && clicked.len > 80, `len=${clicked.len}`);

  // Reveal via keyboard after a fresh load
  await goto(page, route);
  await page.focus('[data-gate-reveal]');
  await page.keyboard.press('Enter');
  const keyed = await page.evaluate(() => ({
    expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded'),
    hidden: document.querySelector('.gate-insight')?.hidden,
  }));
  rec(route, 'Reveal insight (keyboard Enter) works', keyed.expanded === 'true' && keyed.hidden === false);
}

async function checkModes(page) {
  const route = '/topics/arrays';
  const snaps = {};
  for (const mode of ['discovery', 'reference', 'engineering', 'research']) {
    await page.evaluate((m) => document.querySelector('[data-mode-root]')?.setAttribute('data-mode', m), mode);
    await page.waitForTimeout(150);
    snaps[mode] = await page.evaluate(() => {
      const root = document.querySelector('[data-mode-root]');
      if (!root) return { text: '' };
      const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
      const hash = (s) => {
        let h = 5381;
        for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
        return h.toString(36);
      };
      return {
        text: hash(root.innerText),
        mystery: vis(root.querySelector('[data-mystery]')),
        doodles: [...root.querySelectorAll('.doodle')].filter(vis).length,
        lenses: [...root.querySelectorAll('.lens')].filter(vis).map((l) => l.dataset.lens).join('+'),
        bridge: vis(root.querySelector('[data-curiosity]')),
        misconception: vis(root.querySelector('[data-misconception]')),
      };
    });
  }
  const distinct = new Set(Object.values(snaps).map((s) => s.text)).size;
  rec(route, '4 reading modes produce 4 distinct visible content hashes', distinct === 4, JSON.stringify(Object.fromEntries(Object.entries(snaps).map(([k, v]) => [k, v.text]))));
  rec(route, 'Reference hides mystery + doodles (bridge/misconception stay)', snaps.reference.mystery === false && snaps.reference.doodles === 0 && snaps.reference.bridge && snaps.reference.misconception, JSON.stringify(snaps.reference));
  rec(route, 'exactly one lens visible per mode, none in Discovery', snaps.discovery.lenses === '' && snaps.reference.lenses === 'reference' && snaps.engineering.lenses === 'engineering' && snaps.research.lenses === 'research', JSON.stringify(Object.fromEntries(Object.entries(snaps).map(([k, v]) => [k, v.lenses]))));
  const lensContent = await page.evaluate(() => {
    const root = document.querySelector('[data-mode-root]');
    if (!root) return { ok: false };
    const txt = (sel) => {
      const el = root.querySelector(sel);
      return el ? el.innerText.toLowerCase() : '';
    };
    root.setAttribute('data-mode', 'engineering');
    const eng = txt('.lens-engineering');
    root.setAttribute('data-mode', 'research');
    const res = txt('.lens-research');
    root.setAttribute('data-mode', 'reference');
    const ref = txt('.lens-reference');
    return {
      ok:
        eng.includes('case-cpython-list-001') &&
        eng.includes('failure') &&
        res.includes('potential-method') &&
        !ref.includes('potential-method') &&
        !ref.includes('production failure'),
      eng: eng.length,
      res: res.length,
      ref: ref.length,
    };
  });
  rec(route, 'Engineering shows cases, Research shows proofs (distinct from Reference)', lensContent.ok === true, JSON.stringify(lensContent));
}

async function checkThumbFacts(page) {
  const res = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('svg text')].map((t) => t.textContent ?? '');
    return {
      good: texts.some((t) => t.includes('16 B of 64 B')),
      bad: texts.some((t) => t === '64 B line'),
      claim: texts.some((t) => /4\s*[×x]\s*int32\s*=\s*64/.test(t)),
    };
  });
  rec('/', 'arrays Thumb SVG: bracket labeled "16 B of 64 B", no 64B-per-4×int32 claim', res.good && !res.bad && !res.claim, JSON.stringify(res));
}

for (const slug of FLAGSHIP_SLUGS) {
  const route = `/topics/${slug}`;
  const { ctx, page, consoleErrors, pageErrors } = await newPage(1280, 720);
  try {
    await goto(page, route);
    await checkFlagshipStory(page, route, slug);
    await genericChecks(route, page, consoleErrors, pageErrors);
  } catch (e) {
    rec(route, 'flagship run completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}
{
  const { ctx, page } = await newPage(1280, 720);
  try {
    await goto(page, '/topics/arrays');
    await checkModes(page);
  } catch (e) {
    rec('/topics/arrays', 'mode checks completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}
{
  const { ctx, page } = await newPage(1280, 720);
  try {
    await goto(page, '/');
    await checkThumbFacts(page);
  } catch (e) {
    rec('/', 'thumb checks completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}

await browser.close();

console.log(`\n==== ${results.length} checks, ${failures} failed ====`);
if (failures) {
  for (const r of results.filter((x) => !x.ok)) console.log(`FAIL  ${r.route}  ${r.check}  ${r.detail}`);
  process.exit(1);
}

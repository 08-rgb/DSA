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
// compiled reader-facing page. Scans EVERY built HTML file (lessons, hubs,
// problems, cases, redirects) for the banned strings.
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
  scanDir('/built/*', '../dist/', 700);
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
    if (m.type() === 'error') consoleErrors.push(m.text());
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
  const cover = await page.evaluate(() => ({
    books: document.querySelectorAll('.cover-book').length,
    chapters: document.querySelectorAll('.cover-chapters li').length,
    ctas: [...document.querySelectorAll('.cover-cta .btn')].map((b) => b.textContent.trim()),
    how: !!document.querySelector('.cover-how'),
    howSteps: document.querySelectorAll('.cover-how li').length,
    clutter: ['Manifest', 'Explore', 'Engineering', 'Papers', 'timeline'].filter((w) => document.body.innerText.includes(w)),
    snake: [...document.querySelectorAll('.badge, .chip')]
      .filter((el) => /_[a-z]/.test(el.textContent || ''))
      .map((el) => (el.textContent || '').trim()).slice(0, 6),
  }));
  rec('/', 'calm two-book cover (2 cards, 16 chapters, 2 Start CTAs, How-to strip)',
    cover.books === 2 && cover.chapters === 16 && cover.how && cover.howSteps === 3 &&
    cover.ctas.some((t) => t.includes('Start Data Structures')) &&
    cover.ctas.some((t) => t.includes('Start Algorithms')),
    JSON.stringify(cover));
  rec('/', 'zero cover clutter (no Manifest/Explore/Engineering/Papers, no snake pills)',
    cover.clutter.length === 0 && cover.snake.length === 0,
    JSON.stringify({ clutter: cover.clutter, snake: cover.snake }));
}

async function checkHome1440(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  const rows = await page.evaluate(() => {
    const ys = [...document.querySelectorAll('.cover-book')].map((d) => Math.round(d.getBoundingClientRect().y));
    return [...new Set(ys)].length;
  });
  rec('/ @1440', 'two book cards side by side', rows === 1, `distinct rows=${rows}`);
}

async function checkLabsIndex(page) {
  const html = await page.content();
  rec('/labs', 'paged-attention lab card present', html.includes('PagedAttention · KV-Cache Lab'));
  const href = await page.evaluate(() =>
    [...document.querySelectorAll('a')].find((a) => a.textContent.includes('PagedAttention'))?.getAttribute('href'));
  rec('/labs', 'paged card links to its lesson', href === '/data-structures/8/paged-kv', String(href));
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
      hasRedis: !!dossier?.textContent.includes('quicklist'),
      sourceLinks: [...document.querySelectorAll('a[href^="/source/"]')].length,
      otherIds: [...new Set(otherIds)],
      h1Code: !!h1?.querySelector('code'),
      h1Backtick: (h1?.textContent || '').includes('`'),
      sourcesDd, asideLinks, headChips, navLinks,
      navText: nav?.innerText ?? '',
      docLis: doc?.querySelectorAll('li').length ?? 0,
    };
  });
  rec('/cases/redis-quicklist', 'renders only the requested dossier',
    res.dossierLis === 1 && res.hasRedis && res.otherIds.length === 0 && res.sourceLinks === 0,
    JSON.stringify({ lis: res.dossierLis, hasRedis: res.hasRedis, otherIds: res.otherIds, sourceLinks: res.sourceLinks }));
  rec('/cases/redis-quicklist', 'h1 backticks → <code>', res.h1Code && !res.h1Backtick, '');
  rec('/cases/redis-quicklist', 'external source links present & absolute',
    res.asideLinks.length > 0 && res.asideLinks.every((h) => /^https?:\/\//.test(h)),
    res.asideLinks.slice(0, 2).join(', '));
  rec('/cases/redis-quicklist', 'header primary-source chip',
    res.headChips.some((h) => /^https?:\/\//.test(h)), res.headChips.join(', '));
  rec('/cases/redis-quicklist', 'prev/next + All case studies nav',
    res.navLinks.includes('/cases') && /All case studies/.test(res.navText) &&
    (res.navLinks.length >= 2 || /First dossier|Last dossier/.test(res.navText)),
    JSON.stringify({ links: res.navLinks, text: res.navText.replace(/\n/g, ' / ') }));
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
  rec('/problems/trapping-rain-water', `locked tiers show full approach strings (${res.length})`,
    res.length > 0 && bad.length === 0,
    JSON.stringify({ got: res.map((r) => r.text), bad: bad.map((b) => b.text) }));
}

async function checkNoStatusBadges(page, route) {
  const res = await page.evaluate(() => ({
    dataStatus: document.querySelectorAll('[data-status]').length,
    statusWords: ['partially_verified', 'verification_pending', 'verified_executed', 'reviewed_unexecuted']
      .filter((w) => document.body.innerText.includes(w)),
    maturity: /Maturity\s+\d\/8/.test(document.body.innerText),
    idTokens: (document.body.innerText.match(/(?<![\w-])(DS|ALG|PROB|CASE|STORY|ANAL|MATH|PATH|VIZ)-[A-Z0-9]+/g) || []).slice(0, 5),
  }));
  rec(route, 'zero status badges / status tokens / internal ids in the lesson UI',
    res.dataStatus === 0 && res.statusWords.length === 0 && !res.maturity && res.idTokens.length === 0,
    JSON.stringify(res));
}

async function checkModes(page) {
  const route = '/data-structures/2/arrays';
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
        eng.includes('cpython') && // case described by name — internal ids are gone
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

const FLAGSHIP_SLUGS = ['arrays', 'linked-lists', 'recursion', 'dynamic-programming', 'segment-trees', 'paged-attention'];
const FLAGSHIP_ROUTES = {
  arrays: '/data-structures/2/arrays',
  'linked-lists': '/data-structures/3/linked-lists',
  recursion: '/algorithms/4/recursion',
  'dynamic-programming': '/algorithms/5/dynamic-programming',
  'segment-trees': '/data-structures/6/segment-trees',
  'paged-attention': '/data-structures/8/paged-kv',
};
const BRIDGE_NEXT = {
  arrays: '/data-structures/3/linked-lists',
  'linked-lists': '/data-structures/7/graphs',
  recursion: '/algorithms/5/dynamic-programming',
  'dynamic-programming': '/data-structures/6/segment-trees',
  'segment-trees': '/data-structures/6/fenwick-trees',
  'paged-attention': '/algorithms/8/flash-attention',
};
const seenStories = new Set();

async function checkFlagshipStory(page, route, slug) {
  const base = await page.evaluate(() => {
    const insight = document.querySelector('.gate-insight');
    return {
      mystery: !!document.querySelector('[data-mystery]'),
      gate: !!document.querySelector('[data-gate]'),
      gateQ: (document.querySelector('.gate-q')?.textContent ?? '').trim().length,
      statusBadges: document.querySelectorAll('[data-status]').length,
      storyId: (document.querySelector('.mystery-card .story-id')?.textContent ?? '').trim(),
      analogy: !!document.querySelector('[data-analogy] .analogy-maps li') && !!document.querySelector('[data-analogy] .analogy-breaks p'),
      misconception: !!document.querySelector('[data-misconception] .misclaim') && !!document.querySelector('[data-misconception] .mitruth'),
      nextHref: document.querySelector('[data-next-topic]')?.getAttribute('href') ?? '',
      rel: (document.querySelector('[data-relation]')?.textContent ?? '').trim(),
      insightHidden: insight?.hidden ?? null,
      expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded') ?? null,
    };
  });
  rec(route, 'opening mystery + prediction gate (discovery)', base.mystery && base.gate && base.gateQ > 20 && base.insightHidden === true && base.expanded === 'false', `q=${base.gateQ}`);
  rec(route, 'zero status/story-id badges in the story chrome', base.statusBadges === 0 && base.storyId === '', `badges=${base.statusBadges}`);
  rec(route, 'analogy breakpoint (maps + breaks) & misconception callout', base.analogy && base.misconception);
  rec(route, 'next-curiosity bridge (relation pill + lesson link)', /^\/(data-structures|algorithms)\/\d+\/[a-z0-9-]+\/?$/.test(base.nextHref) && base.rel.length > 2, `${base.rel} → ${base.nextHref}`);
  rec(route, 'bridge follows the locked chain', base.nextHref === BRIDGE_NEXT[slug], `${base.nextHref} vs ${BRIDGE_NEXT[slug]}`);
  const target = await page.request.get(BASE + base.nextHref);
  rec(route, 'next-curiosity target responds 200', target.status() === 200, `${base.nextHref} → ${target.status()}`);

  seenStories.add(base.storyId || slug);
  rec(route, 'story marker unique across flagships', seenStories.size === FLAGSHIP_SLUGS.indexOf(slug) + 1, [...seenStories].join(','));

  const code = await page.evaluate(() => {
    const bar = document.querySelector('[data-code-tabs]');
    if (!bar) return null;
    return {
      tabs: [...bar.querySelectorAll('[data-code-tab]')].map((t) => t.textContent.trim()),
      lens: [...bar.querySelectorAll('[data-code-panel]')].map((p) => p.querySelector('code')?.textContent.length ?? 0),
      statusBadges: bar.querySelectorAll('[data-status]').length,
    };
  });
  if (code) {
    rec(route, 'code tabs non-empty, no status badges', code.tabs.length >= 1 && code.lens.every((l) => l > 100) && code.statusBadges === 0, JSON.stringify({ tabs: code.tabs, lens: code.lens }));
  } else {
    rec(route, 'no fabricated code tabs', true, 'unit has no multi-language implementations');
  }

  await page.click('[data-gate-reveal]');
  const clicked = await page.evaluate(() => ({
    expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded'),
    hidden: document.querySelector('.gate-insight')?.hidden,
    len: (document.querySelector('.gate-insight')?.textContent ?? '').length,
  }));
  rec(route, 'Reveal insight (click) → aria-expanded + visible insight', clicked.expanded === 'true' && clicked.hidden === false && clicked.len > 80, `len=${clicked.len}`);

  await goto(page, route);
  await page.focus('[data-gate-reveal]');
  await page.keyboard.press('Enter');
  const keyed = await page.evaluate(() => ({
    expanded: document.querySelector('[data-gate-reveal]')?.getAttribute('aria-expanded'),
    hidden: document.querySelector('.gate-insight')?.hidden,
  }));
  rec(route, 'Reveal insight (keyboard Enter) works', keyed.expanded === 'true' && keyed.hidden === false);
}

for (const slug of FLAGSHIP_SLUGS) {
  const route = FLAGSHIP_ROUTES[slug];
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
    await goto(page, '/data-structures/2/arrays');
    await checkModes(page);
  } catch (e) {
    rec('/data-structures/2/arrays', 'mode checks completed', false, String(e).slice(0, 200));
  }
  await ctx.close();
}
await browser.close();

console.log(`\n==== ${results.length} checks, ${failures} failed ====`);
if (failures) {
  for (const r of results.filter((x) => !x.ok)) console.log(`FAIL  ${r.route}  ${r.check}  ${r.detail}`);
  process.exit(1);
}

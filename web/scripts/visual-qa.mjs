/**
 * Visual QA (Phase A): headless-Chromium audit across desktop (1280×720) and
 * mobile (390×844), light and dark themes, on the two-book cover, lesson
 * pages with labs, hubs, search, graph, problems and cases.
 *
 * Checks per page × viewport × theme:
 *   1. zero console errors / uncaught page errors / 404s (incl. favicon.ico)
 *   2. zero horizontal document overflow
 *   3. zero WCAG 2.2 AA violations (axe-core)
 *   4. navbar = brand + Data Structures + Algorithms + Search + theme toggle
 *   5. homepage = calm two-book cover with How-to-learn strip
 *   6. lesson pages = sidebar + working Prev/Next
 *   7. lab pages: step forward/back/reset/play controls actually advance state
 *   8. /search?q=array populates the input and shows results on load
 *
 * Usage:  LD_LIBRARY_PATH=/tmp/chromelibs/lib/lib node scripts/visual-qa.mjs
 * (LD_LIBRARY_PATH supplies libnss3/libnspr4 for the bundled chromium.)
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium').default;
const { default: AxeBuilder } = require('@axe-core/playwright');

const BASE = process.env.QA_BASE_URL ?? 'http://localhost:4321';
const PAGES = [
  { path: '/', name: 'cover', home: true },
  { path: '/data-structures', name: 'hub-structures', hub: true },
  { path: '/algorithms', name: 'hub-algorithms', hub: true },
  { path: '/data-structures/2/arrays', name: 'lesson+katex', lesson: true, lab: true },
  { path: '/algorithms/2/binary-search', name: 'lab-binary-search', lesson: true, lab: true },
  { path: '/algorithms/6/dijkstra', name: 'lab-graph', lesson: true, lab: true },
  { path: '/algorithms/5/dynamic-programming', name: 'lab-dp', lesson: true, lab: true },
  { path: '/algorithms/3/merge-sort', name: 'lab-sorting', lesson: true, lab: true },
  { path: '/data-structures/4/hash-tables', name: 'lab-hashing', lesson: true, lab: true },
  { path: '/data-structures/6/b-trees', name: 'lab-btree', lesson: true, lab: true },
  { path: '/algorithms/8/flash-attention', name: 'lab-attention', lesson: true, lab: true },
  { path: '/data-structures/8/paged-kv', name: 'lab-paged', lesson: true, lab: true },
  { path: '/data-structures/8/operating-systems', name: 'lesson-os' , lesson: true },
  { path: '/data-structures/8/eevdf-scheduler', name: 'lesson-eevdf', lesson: true },
  { path: '/graph', name: 'knowledge-graph' },
  { path: '/labs', name: 'labs-hub' },
  { path: '/problems', name: 'problems-hub' },
  { path: '/problems/trapping-rain-water', name: 'problem-studio' },
  { path: '/cases/redis-quicklist-src-quicklist-c', name: 'case-study' },
  { path: '/search?q=array', name: 'search-loaded', search: true },
];
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 720 },
  { name: 'mobile', width: 390, height: 844 },
];

const failures = [];
const notes = [];
function fail(cat, detail) {
  failures.push(`[${cat}] ${detail}`);
}

async function setTheme(page, theme) {
  for (let i = 0; i < 3; i++) {
    const active = await page.evaluate((t) => {
      const el = document.documentElement;
      return el.dataset.theme === t
        || (t === 'light' && !el.dataset.theme)
        || getComputedStyle(el).colorScheme === t;
    }, theme);
    if (active) return;
    const label = theme === 'dark' ? 'Switch to dark theme' : 'Switch to light theme';
    const btn = page.locator(`button[aria-label="${label}"]`).first();
    if ((await btn.count()) === 0) return;
    await btn.click();
    await page.waitForTimeout(150);
  }
}

async function checkOverflow(page, ctx) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollW: doc.scrollWidth, innerW: window.innerWidth };
  });
  if (overflow.scrollW > overflow.innerW + 1) {
    const culprits = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1 && r.width > 40) {
          out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} right=${Math.round(r.right)}`);
        }
        if (out.length >= 3) break;
      }
      return out;
    });
    fail('overflow', `${ctx.pageName} ${ctx.viewport}/${ctx.theme}: scrollWidth ${overflow.scrollW} > innerWidth ${overflow.innerW} — ${culprits.join(' | ')}`);
  }
}

async function checkConsole(page, ctx, bucket) {
  page.on('console', (m) => { if (m.type() === 'error') bucket.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => bucket.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() === 404) bucket.push(`404: ${r.url().replace(BASE, '')}`);
  });
}

async function checkAxe(page, ctx) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  if (results.violations.length) {
    for (const v of results.violations) {
      const nodes = v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ');
      fail('axe', `${ctx.pageName} ${ctx.viewport}/${ctx.theme}: ${v.id} (${v.impact}) x${v.nodes.length} — ${nodes}`);
    }
  }
  return results.violations.length;
}

/** Navbar = brand + Data Structures + Algorithms + Search + theme toggle. */
async function checkNavbar(page, ctx) {
  const nav = await page.evaluate(() => {
    const header = document.querySelector('.site-header');
    if (!header) return null;
    const navLinks = [...header.querySelectorAll('.main-nav a')].map((a) => a.getAttribute('href'));
    const brand = header.querySelector('.brand')?.getAttribute('href');
    const search = !!header.querySelector('.search-button');
    const theme = !!header.querySelector('[aria-label*="theme" i], [data-theme-toggle]');
    const design = !!header.querySelector('[data-design-switch]');
    return { navLinks, brand, search, theme, design };
  });
  if (!nav) { fail('navbar', `${ctx.pageName}: site header missing`); return; }
  const want = ['/data-structures', '/algorithms'];
  if (JSON.stringify(nav.navLinks) !== JSON.stringify(want)) {
    fail('navbar', `${ctx.pageName}: links [${nav.navLinks.join(', ')}] ≠ [${want.join(', ')}]`);
  }
  if (nav.brand !== '/') fail('navbar', `${ctx.pageName}: brand href = ${nav.brand}`);
  if (!nav.search) fail('navbar', `${ctx.pageName}: Search button missing`);
  if (!nav.theme) fail('navbar', `${ctx.pageName}: theme toggle missing`);
  if (nav.design) fail('navbar', `${ctx.pageName}: design switcher must be gone`);
}

async function checkHome(page, ctx) {
  const cover = await page.evaluate(() => ({
    books: document.querySelectorAll('.cover-book').length,
    cta: [...document.querySelectorAll('.cover-cta .btn')].map((b) => b.textContent.trim()),
    chapters: document.querySelectorAll('.cover-chapters li').length,
    how: !!document.querySelector('.cover-how'),
    clutter: ['Explore', 'Engineering', 'Papers', 'Manifest'].filter((w) =>
      document.body.innerText.includes(w)),
  }));
  if (cover.books !== 2) fail('cover', `${ctx.pageName}: ${cover.books} book cards (want 2)`);
  if (!cover.cta.some((t) => t.includes('Start Data Structures'))) fail('cover', 'missing Start Data Structures CTA');
  if (!cover.cta.some((t) => t.includes('Start Algorithms'))) fail('cover', 'missing Start Algorithms CTA');
  if (cover.chapters !== 16) fail('cover', `${cover.chapters} chapter rows (want 16 = 8+8)`);
  if (!cover.how) fail('cover', 'How-to-learn strip missing');
  if (cover.clutter.length) fail('cover', `cover clutter: ${cover.clutter.join(', ')}`);
}

/** Lesson pages: book sidebar with current mark + working Prev/Next. */
async function checkLessonChrome(page, ctx) {
  const info = await page.evaluate(() => ({
    sidebar: !!document.querySelector('.book-sidebar'),
    current: document.querySelector('.book-sidebar a[aria-current="page"]')?.textContent.trim() ?? null,
    prev: document.querySelector('.lesson-prev')?.getAttribute('href') ?? null,
    next: document.querySelector('.lesson-next')?.getAttribute('href') ?? null,
    tocRail: !!document.querySelector('.book-toc-rail'),
  }));
  if (!info.sidebar) fail('lesson', `${ctx.pageName}: book sidebar missing`);
  if (!info.current) fail('lesson', `${ctx.pageName}: current lesson not marked`);
  if (!info.prev && !info.next) fail('lesson', `${ctx.pageName}: neither Prev nor Next present`);
  // Prev/Next must lead to real lesson URLs (checked via HEAD-less fetch below).
  for (const dir of ['prev', 'next']) {
    const href = info[dir];
    if (!href) continue;
    if (!/^\/(data-structures|algorithms)\/\d\/[^/]+\/?$/.test(href)) {
      fail('lesson', `${ctx.pageName}: ${dir} href unexpected: ${href}`);
    } else {
      const res = await page.request.get(BASE + href);
      if (res.status() !== 200) fail('lesson', `${ctx.pageName}: ${dir} → ${href} = ${res.status()}`);
    }
  }
}

/** /search?q=array must populate the input and render results on load. */
async function checkSearchLoaded(page, ctx) {
  await page.waitForTimeout(600); // index lazy-load
  const state = await page.evaluate(() => ({
    value: document.querySelector('input[type="search"]')?.value ?? '',
    results: document.querySelectorAll('.card-grid .card').length,
    live: document.querySelector('[aria-live="polite"]')?.textContent?.trim() ?? '',
  }));
  if (state.value !== 'array') fail('search', `${ctx.pageName}: input value = "${state.value}" (want "array")`);
  if (state.results < 1) fail('search', `${ctx.pageName}: no results on load (live: "${state.live}")`);
}

async function checkLabControls(page, ctx) {
  const lab = page.locator('[aria-label$="interactive laboratory"]').first();
  if ((await lab.count()) === 0) { fail('lab', `${ctx.pageName}: lab region missing`); return; }
  await lab.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const next = lab.locator('button[aria-label="Step forward"]');
  const prev = lab.locator('button[aria-label="Step back"]');
  const reset = lab.locator('button[aria-label="Reset trace (R)"]');
  const live = lab.locator('[aria-live]').first();

  const narration = async () => (await live.textContent().catch(() => ''))?.trim() ?? '';
  const first = await narration();
  if (!first) { fail('lab', `${ctx.pageName}: aria-live narration empty before stepping`); return; }

  let advanced = false;
  for (let i = 0; i < 6 && !advanced; i++) {
    if (await next.isDisabled()) break;
    await next.click();
    await page.waitForTimeout(120);
    advanced = (await narration()) !== first;
  }
  if (!advanced) fail('lab', `${ctx.pageName}: Step forward did not change narration`);

  const afterNext = await narration();
  if ((await prev.count()) && !(await prev.isDisabled())) {
    await prev.click();
    await page.waitForTimeout(120);
    if ((await narration()) === afterNext) fail('lab', `${ctx.pageName}: Step back did not restore narration`);
  }

  if ((await reset.count())) {
    await reset.click();
    await page.waitForTimeout(120);
    if ((await narration()) !== first) fail('lab', `${ctx.pageName}: Reset did not restore initial narration`);
  }

  const play = lab.locator('button[aria-label="Play"]');
  if ((await play.count()) && !(await play.isDisabled())) {
    await play.click();
    await page.waitForTimeout(1500);
    const played = await narration();
    if (played === first && !(await next.isDisabled())) {
      fail('lab', `${ctx.pageName}: Play did not advance narration in 1.5s`);
    }
    const pause = lab.locator('button[aria-label="Pause"]');
    if (await pause.count()) await pause.click();
  }
}

async function main() {
  if (!process.env.LD_LIBRARY_PATH || !process.env.LD_LIBRARY_PATH.includes('chromelibs')) {
    console.log('hint: run with LD_LIBRARY_PATH=/tmp/chromelibs/lib/lib');
  }
  const exe = await sparticuz.executablePath();
  const browser = await chromium.launch({ executablePath: exe, args: sparticuz.args, headless: true });
  let axeTotal = 0;

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    for (const p of PAGES) {
      for (const theme of ['light', 'dark']) {
        const page = await context.newPage();
        const ctx = { pageName: p.name, viewport: vp.name, theme };
        const consoleErrs = [];
        await checkConsole(page, ctx, consoleErrs);
        try {
          await page.goto(BASE + p.path, { waitUntil: 'networkidle', timeout: 45000 });
          await setTheme(page, theme);
          await page.waitForTimeout(250);
          await checkNavbar(page, ctx);
          await checkOverflow(page, ctx);
          axeTotal += await checkAxe(page, ctx);
          if (p.home) await checkHome(page, ctx);
          if (p.lesson) await checkLessonChrome(page, ctx);
          if (p.search) await checkSearchLoaded(page, ctx);
          if (p.lab) await checkLabControls(page, ctx);
          if (consoleErrs.length) {
            for (const e of consoleErrs) fail('console', `${p.name} ${vp.name}/${theme}: ${e}`);
          }
          notes.push(`✓ ${p.name} ${vp.name}/${theme}`);
        } catch (e) {
          fail('navigation', `${p.name} ${vp.name}/${theme}: ${e.message.split('\n')[0]}`);
        }
        await page.close();
      }
    }
    await context.close();
  }
  await browser.close();

  console.log(notes.join('\n'));
  console.log(`\nAxe violations total: ${axeTotal}`);
  if (failures.length) {
    console.log(`\nFAILURES (${failures.length}):`);
    for (const f of failures) console.log('  ✗ ' + f);
    process.exit(1);
  }
  console.log('\nVISUAL QA: ALL CHECKS PASSED');
}

main().catch((e) => { console.error(e); process.exit(2); });

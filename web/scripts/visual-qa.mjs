/**
 * Visual QA: headless-Chromium audit across desktop (1440) and mobile (390),
 * light and dark themes, on the home page, a KaTeX topic page, the knowledge
 * graph, and all four interactive labs.
 *
 * Checks per page × viewport × theme × design mode:
 *   1. zero console errors / uncaught page errors
 *   2. zero horizontal document overflow
 *   3. zero WCAG 2.2 AA violations (axe-core: contrast, labels, landmarks…)
 *   4. lab pages: step forward/back/reset/play controls actually advance state
 *   5. design modes: hybrid runs the full matrix; playful/sleek run a
 *      contrast-sensitive subset, plus a switcher round-trip check
 *      (Hybrid → Playful → Sleek → Hybrid via the top button).
 *
 * Usage:  LD_LIBRARY_PATH=/tmp/chromelibs/lib node scripts/visual-qa.mjs
 * (LD_LIBRARY_PATH supplies libnss3/libnspr4 for the bundled chromium.)
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium').default;
const { default: AxeBuilder } = require('@axe-core/playwright');

const BASE = process.env.QA_BASE_URL ?? 'http://localhost:4321';
const PAGES = [
  { path: '/', name: 'home' },
  { path: '/topics/arrays', name: 'topic+katex', lab: true },
  { path: '/graph', name: 'knowledge-graph' },
  { path: '/algorithms/binary-search', name: 'lab-binary-search', lab: true },
  { path: '/algorithms/dijkstra', name: 'lab-graph', lab: true },
  { path: '/topics/dynamic-programming', name: 'lab-dp', lab: true },
  { path: '/topics/merge-sort-external-k-way-merge', name: 'lab-sorting', lab: true },
  { path: '/topics/hash-tables', name: 'lab-hashing', lab: true },
  { path: '/topics/b-trees-b-trees-disk-page-indexes', name: 'lab-btree', lab: true },
  { path: '/topics/flash-attention', name: 'lab-attention', lab: true },
  { path: '/labs', name: 'labs-hub' },
];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

const failures = [];
const notes = [];
function fail(cat, detail) {
  failures.push(`[${cat}] ${detail}`);
}

async function setTheme(page, theme) {
  // ThemeToggle aria-label flips with current theme; click until target active.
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
    if ((await btn.count()) === 0) return; // no toggle on page
    await btn.click();
    await page.waitForTimeout(150);
  }
}

async function checkOverflow(page, ctx) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollW: doc.scrollWidth, innerW: window.innerWidth,
             bodyW: document.body.scrollWidth };
  });
  if (overflow.scrollW > overflow.innerW + 1) {
    // Find the widest offending element for a useful report.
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
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  bucket.push(...errs);
  return errs;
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

async function checkLabControls(page, ctx) {
  const lab = page.locator('[aria-label$="interactive laboratory"]').first();
  if ((await lab.count()) === 0) { fail('lab', `${ctx.pageName}: lab region missing`); return; }
  await lab.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400); // hydration (client:visible)

  const next = lab.locator('button[aria-label="Step forward"]');
  const prev = lab.locator('button[aria-label="Step back"]');
  const reset = lab.locator('button[aria-label="Reset trace (R)"]');
  const live = lab.locator('[aria-live]').first();

  const narration = async () => (await live.textContent().catch(() => ''))?.trim() ?? '';
  const first = await narration();
  if (!first) { fail('lab', `${ctx.pageName}: aria-live narration empty before stepping`); return; }

  // Step forward until narration changes (first step may already be shown)
  let advanced = false;
  for (let i = 0; i < 6 && !advanced; i++) {
    if (await next.isDisabled()) break;
    await next.click();
    await page.waitForTimeout(120);
    advanced = (await narration()) !== first;
  }
  if (!advanced) fail('lab', `${ctx.pageName}: Step forward did not change narration`);

  const afterNext = await narration();
  if (!(await prev.isDisabled())) {
    await prev.click();
    await page.waitForTimeout(120);
    if ((await narration()) === afterNext) fail('lab', `${ctx.pageName}: Step back did not restore narration`);
  }

  await reset.click();
  await page.waitForTimeout(120);
  if ((await narration()) !== first) fail('lab', `${ctx.pageName}: Reset did not restore initial narration`);

  // Play advances state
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

async function checkDesignSwitch(page, ctx) {
  const btn = page.locator('[data-design-switch]');
  if ((await btn.count()) === 0) { fail('design', `${ctx.pageName}: design switcher button missing`); return; }
  const read = () => page.evaluate(() => document.documentElement.dataset.design || 'hybrid');
  const order = ['hybrid', 'playful', 'sleek'];
  const start = await read();
  await btn.click(); await page.waitForTimeout(80);
  const second = await read();
  await btn.click(); await page.waitForTimeout(80);
  const third = await read();
  await btn.click(); await page.waitForTimeout(80);
  const back = await read();
  const ok = order.includes(start)
    && second === order[(order.indexOf(start) + 1) % 3]
    && third === order[(order.indexOf(start) + 2) % 3]
    && back === start;
  if (!ok) fail('design', `${ctx.pageName}: switcher cycle broken: ${start}→${second}→${third}→${back}`);
}

async function main() {
  if (!process.env.LD_LIBRARY_PATH || !process.env.LD_LIBRARY_PATH.includes('chromelibs')) {
    console.log('hint: run with LD_LIBRARY_PATH=/tmp/chromelibs/lib');
  }
  const exe = await sparticuz.executablePath();
  const browser = await chromium.launch({ executablePath: exe, args: sparticuz.args, headless: true });
  let axeTotal = 0;

  const subset = (names) => PAGES.filter((p) => names.includes(p.name));
  const designRuns = [
    { design: 'hybrid', pages: PAGES },
    { design: 'playful', pages: subset(['home', 'topic+katex', 'labs-hub']) },
    { design: 'sleek', pages: subset(['home', 'topic+katex', 'labs-hub']) },
  ];
  for (const dr of designRuns) {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      await context.addInitScript((d) => {
        try { localStorage.setItem('dsa-design', d); } catch (e) { /* ignore */ }
      }, dr.design);
      for (const p of dr.pages) {
        for (const theme of ['light', 'dark']) {
          const page = await context.newPage();
          const ctx = { pageName: p.name, viewport: vp.name, theme, design: dr.design };
          const consoleErrs = [];
          await checkConsole(page, ctx, consoleErrs);
          try {
            await page.goto(BASE + p.path, { waitUntil: 'networkidle', timeout: 45000 });
            const applied = await page.evaluate(() => document.documentElement.dataset.design || 'hybrid');
            if (applied !== dr.design) {
              fail('design', `${p.name} ${vp.name}/${theme}: expected data-design=${dr.design}, got ${applied}`);
            }
            await setTheme(page, theme);
            await page.waitForTimeout(250);
            await checkOverflow(page, ctx);
            axeTotal += await checkAxe(page, ctx);
            if (p.lab) await checkLabControls(page, ctx);
            if (dr.design === 'hybrid' && p.name === 'home' && vp.name === 'mobile' && theme === 'light') {
              await checkDesignSwitch(page, ctx);
            }
            if (consoleErrs.length) {
              for (const e of consoleErrs) fail('console', `${p.name} ${vp.name}/${theme}: ${e}`);
            }
            notes.push(`✓ [${dr.design}] ${p.name} ${vp.name}/${theme}`);
          } catch (e) {
            fail('navigation', `[${dr.design}] ${p.name} ${vp.name}/${theme}: ${e.message.split('\n')[0]}`);
          }
          await page.close();
        }
      }
      await context.close();
    }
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

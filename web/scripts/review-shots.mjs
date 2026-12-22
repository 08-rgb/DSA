/**
 * Phase-2 visual-review screenshots.
 * Usage: node scripts/review-shots.mjs  (server on :4321)
 * Produces the task's required set: full-page 1280×720 of
 * / (Hybrid Light, Hybrid Dark, Playful Light, Sleek Light), /labs,
 * /explore, /engineering, plus a mobile 390×844 home — written to /tmp/shots/.
 *
 * Chromium's single-shot fullPage capture composites the live viewport into
 * the final band on this page (duplicated hero at the tail), so we stitch
 * viewport tiles ourselves with the sticky header pinned static.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import zlib from 'node:zlib';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium').default;

const BASE = 'http://localhost:4321';
const SHOTS = [
  { path: '/', name: 'home-hybrid-light', design: 'hybrid', theme: 'light' },
  { path: '/', name: 'home-hybrid-dark', design: 'hybrid', theme: 'dark' },
  { path: '/', name: 'home-playful-light', design: 'playful', theme: 'light' },
  { path: '/', name: 'home-sleek-light', design: 'sleek', theme: 'light' },
  { path: '/labs', name: 'labs-hybrid-light', design: 'hybrid', theme: 'light' },
  { path: '/explore', name: 'explore-hybrid-light', design: 'hybrid', theme: 'light' },
  { path: '/engineering', name: 'engineering-hybrid-light', design: 'hybrid', theme: 'light' },
  { path: '/', name: 'home-mobile-light', design: 'hybrid', theme: 'light', w: 390, h: 844 },
  // Phase-3 flagship storytelling: /topics/arrays in Discovery / Reference /
  // Engineering (the ?mode= URL is what readers get when they share links),
  // plus mobile arrays, the paged-attention KV story and the DP coin gate.
  { path: '/topics/arrays', name: 'arrays-discovery', design: 'hybrid', theme: 'light' },
  { path: '/topics/arrays?mode=reference', name: 'arrays-reference', design: 'hybrid', theme: 'light', mode: 'reference' },
  { path: '/topics/arrays?mode=engineering', name: 'arrays-engineering', design: 'hybrid', theme: 'light', mode: 'engineering' },
  { path: '/topics/arrays', name: 'arrays-mobile-discovery', design: 'hybrid', theme: 'light', w: 390, h: 844 },
  { path: '/topics/paged-attention', name: 'paged-discovery', design: 'hybrid', theme: 'light' },
  { path: '/topics/dynamic-programming', name: 'dp-discovery', design: 'hybrid', theme: 'light' },
  // Phase-4: knowledge graph rest / selected / traced / dark, plus the
  // trapping-rain-water studio mid-step (desktop) and on mobile.
  { path: '/graph', name: 'graph-default', design: 'hybrid', theme: 'light' },
  {
    path: '/graph', name: 'graph-selected', design: 'hybrid', theme: 'light',
    act: async (page) => {
      await page.click('.graph-svg [data-node-id]');
      await page.waitForTimeout(350);
    },
  },
  {
    path: '/graph', name: 'graph-traced', design: 'hybrid', theme: 'light',
    act: async (page) => {
      await page.click('[data-trace-run]');
      await page.waitForTimeout(350);
    },
  },
  { path: '/graph', name: 'graph-dark', design: 'hybrid', theme: 'dark' },
  {
    path: '/problems/PROB-LC-0042', name: 'rain-midstep', design: 'hybrid', theme: 'light',
    act: async (page) => {
      await page.click('[data-open-studio]');
      await page.waitForTimeout(250);
      for (let i = 0; i < 10; i++) await page.click('[data-transport="step"]');
      await page.waitForTimeout(250);
    },
  },
  {
    path: '/problems/PROB-LC-0042', name: 'rain-mobile', design: 'hybrid', theme: 'light', w: 390, h: 844,
    act: async (page) => {
      await page.click('[data-open-studio]');
      await page.waitForTimeout(250);
      for (let i = 0; i < 6; i++) await page.click('[data-transport="step"]');
      await page.waitForTimeout(250);
    },
  },
];

/* ---- minimal PNG decode/encode (RGB/RGBA, filters 0–4) ---- */
function decodePng(buf) {
  let off = 8, w, h, ct, idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const t = buf.toString('ascii', off + 4, off + 8);
    if (t === 'IHDR') { w = buf.readUInt32BE(off + 8); h = buf.readUInt32BE(off + 12); ct = buf[off + 17]; }
    if (t === 'IDAT') idat.push(buf.subarray(off + 8, off + 8 + len));
    if (t === 'IEND') break;
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const ch = ct === 6 ? 4 : 3;
  const stride = w * ch + 1;
  const out = Buffer.alloc(h * w * ch);
  let prev = Buffer.alloc(w * ch);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * stride];
    const line = raw.subarray(y * stride + 1, (y + 1) * stride);
    const cur = Buffer.alloc(w * ch);
    for (let x = 0; x < w * ch; x++) {
      const a = x >= ch ? cur[x - ch] : 0;
      const b = prev[x];
      const c = x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (ft === 1) v = (v + a) & 255;
      else if (ft === 2) v = (v + b) & 255;
      else if (ft === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (ft === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      cur[x] = v;
    }
    cur.copy(out, y * w * ch);
    prev = cur;
  }
  return { w, h, ch, data: out };
}

function encodePng(w, h, ch, data) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * ch);
    row[0] = 0;
    data.copy(row, 1, y * w * ch, (y + 1) * w * ch);
    rows.push(row);
  }
  const idat = zlib.deflateSync(Buffer.concat(rows), { level: 6 });
  const crcT = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xFFFFFFFF; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cc]); };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = ch === 4 ? 6 : 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const browser = await chromium.launch({
  executablePath: await sparticuz.executablePath(),
  args: [...sparticuz.args, '--no-sandbox'],
});

for (const s of SHOTS) {
  const vw = s.w ?? 1280;
  const vh = s.h ?? 720;
  const ctx = await browser.newContext({
    viewport: { width: vw, height: vh },
    reducedMotion: 'reduce',
  });
  await ctx.addInitScript(
    ([d, t, m]) => {
      localStorage.setItem('dsa-design', d);
      if (t === 'dark') localStorage.setItem('dsa-theme', 'dark');
      else localStorage.removeItem('dsa-theme');
      if (m) localStorage.setItem('dsa-mode', m);
      else localStorage.removeItem('dsa-mode');
    },
    [s.design, s.theme, s.mode ?? ''],
  );
  const page = await ctx.newPage();
  await page.goto(BASE + s.path, { waitUntil: 'networkidle', timeout: 45000 });
  // Pin sticky/fixed chrome in flow so each tile shows it exactly once.
  await page.addStyleTag({ content: '.site-header { position: static !important; } .tabbar { position: absolute !important; }' });
  console.log('  header position:', await page.evaluate(() => getComputedStyle(document.querySelector('.site-header')).position));
  await page.waitForTimeout(300);
  if (s.act) {
    await s.act(page);
    await page.waitForTimeout(200);
  }

  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  const docW = await page.evaluate(() => document.documentElement.scrollWidth);
  const master = Buffer.alloc(docW * docH * 3);
  for (let y = 0; y < docH; y += vh) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(50);
    const realY = await page.evaluate(() => Math.round(window.scrollY));
    const tile = decodePng(await page.screenshot());
    const copyH = Math.min(vh, docH - realY);
    for (let r = 0; r < copyH; r++) {
      const src = (r * tile.w + 0) * tile.ch;
      const dst = ((realY + r) * docW) * 3;
      for (let x = 0; x < docW; x++) {
        const si = src + x * tile.ch;
        master[dst + x * 3] = tile.data[si];
        master[dst + x * 3 + 1] = tile.data[si + 1];
        master[dst + x * 3 + 2] = tile.data[si + 2];
      }
    }
  }
  writeFileSync(`/tmp/shots/${s.name}.png`, encodePng(docW, docH, 3, master));
  console.log('shot', s.name, `${docW}x${docH}`);
  await ctx.close();
}
await browser.close();

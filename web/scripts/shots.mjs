/** Design-review screenshots. Usage: DESIGN=hybrid|playful|sleek node scripts/shots.mjs */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium').default;

const BASE = 'http://localhost:4321';
const DESIGN = process.env.DESIGN ?? 'hybrid';
const SUFFIX = DESIGN === 'hybrid' ? '' : `-${DESIGN}`;
const SHOTS = [
  { path: '/', name: 'home' },
  { path: '/topics/arrays', name: 'topic' },
  { path: '/labs', name: 'labs' },
  { path: '/explore', name: 'explore' },
  { path: '/', name: 'home-desktop', w: 1440, h: 900 },
];

const browser = await chromium.launch({
  executablePath: await sparticuz.executablePath(),
  args: [...sparticuz.args, '--no-sandbox'],
});
for (const s of SHOTS) {
  const page = await browser.newPage({ viewport: { width: s.w ?? 390, height: s.h ?? 844 } });
  await page.addInitScript((d) => localStorage.setItem('dsa-design', d), DESIGN);
  await page.goto(BASE + s.path, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `/tmp/shots/${s.name}${SUFFIX}.png` });
  await page.close();
  console.log('shot', s.name + SUFFIX);
}
await browser.close();

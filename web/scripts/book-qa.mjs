#!/usr/bin/env node
/**
 * Book QA — static HTML scan across 100% of built pages.
 *
 * Phase A acceptance: zero internal clutter in the learner UI.
 *   0 internal canonical ids (DS-/ALG-/PROB-/CASE-/STORY-/ANAL-/MATH-/PATH-/VIZ-)
 *   0 raw status tokens (partially_verified, verification_pending, verified_executed,
 *     reviewed_unexecuted, Maturity N/8, In Review, Pending Check, registry record, …)
 *   0 /source/ links, 0 legacy /topics/ or /algorithms/ hrefs
 *   0 empty <article> bodies, 0 spec-boilerplate paragraphs
 *   navbar = brand + Data Structures + Algorithms + Search + theme toggle
 *   homepage = two-book cover; every lesson has sidebar + Prev/Next
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, '..', 'dist');

const errors = [];
const stats = { pages: 0, lessons: 0, redirects: 0 };

// --- forbidden patterns -----------------------------------------------------
const ID_RE = /(?<![\w-])(?:DS|ALG|PROB|CASE|STORY|ANAL|MATH|PATH|VIZ)-[A-Z0-9]+(?:-[A-Z0-9]+)*(?![\w-])/g;
const STATUS_TOKENS = [
  'partially_verified', 'verification_pending', 'verified_executed', 'reviewed_unexecuted',
  'In Review', 'Pending Check', 'registry record', 'registry_record', 'structured_catalog',
  'fully authored showcase', '100 tests passing', 'V3 inherited', 'data-status',
  'Every case study below carries an explicit evidence tier',
  'What is Reference?', 'Evidence: inherited', 'view source doc',
  'Phase G–J manifest', 'algorithms.json', 'topics.json',
];
const Maturity_RE = /Maturity\s+[0-9]\/8/;

function* htmlFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

function fail(file, msg) {
  errors.push(`${path.relative(DIST, file)}: ${msg}`);
}

for (const file of htmlFiles(DIST)) {
  const html = fs.readFileSync(file, 'utf8');
  stats.pages++;
  const isRedirect = html.includes('content="0;url=') || html.includes('Redirecting to:');

  // 1. internal ids
  const ids = html.match(ID_RE);
  if (ids) fail(file, `internal id(s): ${[...new Set(ids)].slice(0, 5).join(', ')}`);

  // 2. status tokens / spec boilerplate
  for (const t of STATUS_TOKENS) {
    if (html.includes(t)) fail(file, `status/spec token: "${t}"`);
  }
  if (Maturity_RE.test(html)) fail(file, 'Maturity N/8 meter');

  // 3. legacy links
  if (html.includes('href="/source/')) fail(file, 'href to /source/');
  if (/"\/topics\//.test(html)) fail(file, 'href to /topics/');
  if (/"\/algorithms\/[a-z]/.test(html) && !/"\/algorithms\/\d/.test(html)) fail(file, 'href to legacy /algorithms/<slug>');

  // 4. empty articles (redirect documents legitimately have none)
  if (!isRedirect) {
    for (const m of html.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/g)) {
      const text = m[1].replace(/<[^>]+>/g, '').trim();
      if (text.length === 0) fail(file, 'empty <article> body');
    }
  }

  // 5. navbar = brand + two books + search + theme toggle only
  const nav = html.match(/<nav class="main-nav"[^>]*>([\s\S]*?)<\/nav>/);
  if (nav) {
    const hrefs = [...nav[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const allowed = ['/data-structures', '/algorithms'];
    if (hrefs.length !== allowed.length || !allowed.every((a) => hrefs.includes(a))) {
      fail(file, `navbar links = [${hrefs.join(', ')}] (want exactly Data Structures + Algorithms)`);
    }
    if (/design-switch|Hybrid|Playful|Sleek/.test(html)) fail(file, 'design switcher still present');
  }

  // 6. lesson pages: sidebar + prev/next
  if (/\/(data-structures|algorithms)\/\d\/[^/]+\/$/.test(file.replace(DIST, '').replace(/index\.html$/, ''))) {
    stats.lessons++;
    if (!html.includes('class="book-sidebar"')) fail(file, 'missing book sidebar');
    if (!html.includes('lesson-prevnext')) fail(file, 'missing Prev/Next navigation');
    if (!html.includes('aria-current="page"')) fail(file, 'current lesson not marked in sidebar');
  }
  if (isRedirect) stats.redirects++;
}

// --- homepage: calm two-book cover -----------------------------------------
const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
if (!home.includes('cover-books')) errors.push('index.html: missing two-book cover');
if ((home.match(/class="cover-book /g) ?? []).length !== 2) errors.push('index.html: expected exactly 2 book cards');
if (!home.includes('Start Data Structures')) errors.push('index.html: missing Start Data Structures CTA');
if (!home.includes('Start Algorithms')) errors.push('index.html: missing Start Algorithms CTA');
if (!home.includes('cover-how')) errors.push('index.html: missing How-to-learn strip');
for (const bad of ['Explore', 'Engineering', 'Papers', 'Research frontier', 'Maturity', 'manifest']) {
  if (home.includes(`>${bad}`)) errors.push(`index.html: cover clutter "${bad}"`);
}
// both books fully numbered: hub pages list every chapter
for (const hub of ['data-structures', 'algorithms']) {
  const page = fs.readFileSync(path.join(DIST, hub, 'index.html'), 'utf8');
  const chapters = (page.match(/class="book-hub-chapter"/g) ?? []).length;
  if (chapters !== 8) errors.push(`${hub}/index.html: ${chapters} chapters (want 8)`);
}

// --- report ------------------------------------------------------------------
console.log(`✓ book-qa: ${stats.pages} pages scanned (${stats.lessons} lessons, ${stats.redirects} redirects)`);
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):`);
  for (const e of errors.slice(0, 40)) console.error(`  ! ${e}`);
  if (errors.length > 40) console.error(`  … and ${errors.length - 40} more`);
  process.exit(1);
}
console.log('✓ book-qa: 0 internal ids, 0 status tokens, 0 /source/ links, 0 empty articles, navbar/cover/sidebar all clean');

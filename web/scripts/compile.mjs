#!/usr/bin/env node
/** Full generation: validate registries + compile docs + emit generated sources. */
import fs from 'node:fs';
import path from 'node:path';
import { runPipeline, loadRegistries, normalizeTopics, allArchiveFiles, ARCHIVE_ROOT, GENERATED_DIR } from './core.mjs';
import { topicLessonMap, algLessonMap } from '../src/lib/book.mjs';

function cleanTitleSlug(title) {
  return String(title)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Old learner-facing URL → new home. Anything unmapped falls back to `/`. */
function buildRedirectTable() {
  const regs = loadRegistries();
  const topics = normalizeTopics(regs.topics);
  const algorithms = regs.algorithms.algorithms;
  const problems = regs.problems.problems;
  const cases = regs.cases.cases;

  const tm = topicLessonMap();
  const am = algLessonMap();
  const redirects = {};

  for (const t of topics) redirects[`/topics/${t.slug}`] = tm.get(t.slug) ?? '/';
  for (const a of algorithms) redirects[`/algorithms/${a.slug}`] = am.get(a.slug) ?? '/';
  for (const p of problems) redirects[`/problems/${p.id}`] = `/problems/${cleanTitleSlug(p.title)}`;
  for (const c of cases) redirects[`/cases/${c.id}`] = `/cases/${cleanTitleSlug(c.title)}`;

  // Every archived source file had a /source/<path> page — fold them all to `/`.
  // allArchiveFiles() already returns DSA_UNIVERSE-relative POSIX paths.
  for (const rel of allArchiveFiles()) {
    redirects[`/source/${rel.replace(/\\/g, '/')}`] = '/';
  }

  // Indexes and retired top-level pages collapse to the cover.
  for (const page of [
    '/problems', '/cases', '/topics', '/math', '/structures', '/ai', '/frontier',
    '/engineering', '/papers', '/timeline', '/people', '/organizations',
    '/collections', '/paths', '/explore',
  ]) {
    redirects[page] = '/';
  }

  return redirects;
}

try {
  const { regs, errors, warnings, stats } = runPipeline({ strict: true });
  console.log(`✓ validation : 0 errors, ${warnings.length} warning(s)`);
  for (const w of warnings) console.log(`    ! ${w}`);
  console.log(`✓ entities   : ${stats.mdFiles} markdown docs compiled`);
  console.log(`✓ counts     : ${regs.meta.counts.topics} topics, ${regs.meta.counts.algorithms} algorithms, ${regs.meta.counts.problems} problems, ${regs.meta.counts.sources} sources, ${regs.meta.counts.cases} cases, ${regs.meta.counts.relationships} relationships, ${regs.meta.counts.prerequisites} prerequisites, ${regs.meta.counts.visualizations} visualizations`);
  console.log(`✓ emitted    : src/generated/ (${stats.ms} ms)`);

  const redirects = buildRedirectTable();
  const out = path.join(GENERATED_DIR, 'redirects.json');
  fs.writeFileSync(out, JSON.stringify(redirects, null, 2));
  console.log(`✓ redirects  : ${Object.keys(redirects).length} legacy URLs mapped`);

  if (errors.length) process.exit(1);
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}

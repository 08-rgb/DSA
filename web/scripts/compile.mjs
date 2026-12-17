#!/usr/bin/env node
/** Full generation: validate registries + compile docs + emit generated sources. */
import { runPipeline } from './core.mjs';

try {
  const { regs, errors, warnings, stats } = runPipeline({ strict: true });
  console.log(`✓ validation : 0 errors, ${warnings.length} warning(s)`);
  for (const w of warnings) console.log(`    ! ${w}`);
  console.log(`✓ entities   : ${stats.mdFiles} markdown docs compiled`);
  console.log(`✓ counts     : ${regs.meta.counts.topics} topics, ${regs.meta.counts.algorithms} algorithms, ${regs.meta.counts.problems} problems, ${regs.meta.counts.sources} sources, ${regs.meta.counts.cases} cases, ${regs.meta.counts.relationships} relationships, ${regs.meta.counts.prerequisites} prerequisites, ${regs.meta.counts.visualizations} visualizations`);
  console.log(`✓ emitted    : src/generated/ (${stats.ms} ms)`);
  if (errors.length) process.exit(1);
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}

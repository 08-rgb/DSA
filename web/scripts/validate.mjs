#!/usr/bin/env node
/**
 * Integrity gate — validates the V10 registries and archive without
 * writing any generated output. Exit code 0 = clean.
 *
 * Checks: JSON parse, unique canonical IDs (per-registry + global),
 * unique slugs, content-file existence, relationship/prerequisite
 * referential integrity, prerequisite DAG acyclicity, problem/case/people
 * source references, visualization targets, and control-byte freedom
 * across every .md/.json/.txt/.py/.svg file in DSA_UNIVERSE/.
 */
import { loadRegistries, normalizeTopics, buildIdIndex, validate } from './core.mjs';

const raw = loadRegistries();
const topics = normalizeTopics(raw.topics);
const regs = {
  topics,
  algorithms: raw.algorithms.algorithms,
  problems: raw.problems.problems,
  sources: raw.sources.sources,
  cases: raw.cases.cases,
  people: raw.people.people,
  organizations: raw.organizations.organizations,
  relationships: raw.relationships.relationships,
  prerequisites: raw.prerequisites.prerequisites,
  visualizations: raw.visualizations.visualizations,
  designTokens: raw.designTokens,
  researchProgress: raw.researchProgress.units ?? [],
};
const idIndex = buildIdIndex(regs);
const { errors, warnings } = validate(regs, idIndex);

for (const w of warnings) console.log(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error(`\n✗ ${errors.length} validation error(s)`);
  process.exit(1);
}
console.log(`✓ registries valid — ${regs.topics.length} topics, ${regs.algorithms.length} algorithms, ${regs.problems.length} problems, ${regs.sources.length} sources, ${regs.cases.length} cases, ${regs.relationships.length} relationships, ${regs.prerequisites.length} prerequisites (DAG acyclic), ${regs.visualizations.length} visualizations, ${idIndex.size} canonical IDs indexed, 0 control bytes`);

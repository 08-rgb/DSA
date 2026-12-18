/**
 * Compiled-document access (build time only). The eager glob loads every
 * generated doc JSON when a page module evaluates; Astro runs page modules
 * at build time, so nothing here reaches the client bundle.
 */
import type { CompiledDoc } from './types';

const docs = import.meta.glob<CompiledDoc>('../generated/docs/**/*.json', { eager: true });

function keyFor(archiveRelPath: string): string {
  return `../generated/docs/${archiveRelPath.replace(/\.md$/, '')}.json`;
}

export function getDoc(archiveRelPath: string | null | undefined): CompiledDoc | null {
  if (!archiveRelPath) return null;
  return docs[keyFor(archiveRelPath)] ?? null;
}

export function allDocs(): Array<[string, CompiledDoc]> {
  return Object.entries(docs).map(([k, v]) => [k, v]);
}

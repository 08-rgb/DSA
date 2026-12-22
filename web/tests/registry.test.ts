import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

/**
 * Registry integrity gate — runs the standalone validator against the
 * archive (unique IDs, referential integrity, prerequisite DAG acyclicity,
 * content-file existence, control-byte freedom).
 */
describe('DSA Universe registry validation', () => {
  it('scripts/validate.mjs exits clean', () => {
    const out = execFileSync(process.execPath, ['scripts/validate.mjs'], {
      encoding: 'utf8',
      cwd: process.cwd(),
    });
    expect(out).toContain('registries valid');
    expect(out).toContain('0 control bytes');
  });

  it('every compiled document renders with zero KaTeX errors', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const globDir = 'src/generated/docs';
    expect(fs.existsSync(globDir)).toBe(true);
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
      );
    const files = walk(globDir).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThanOrEqual(249);
    let errors = 0;
    for (const f of files) {
      const doc = JSON.parse(fs.readFileSync(f, 'utf8'));
      const blob = (doc.html ?? '') + (doc.freedomHtml ?? '') + (doc.sections ?? []).map((s: { html: string }) => s.html).join('');
      errors += (blob.match(/katex-error/g) ?? []).length;
      // Every doc must render ≥1 section UNLESS it is a pure internal-spec
      // document whose entire body was stripped at compile time (e.g.
      // ARRAY_PAGE_DESIGN.md — sources stay intact, nothing reader-facing).
      expect((doc.sections?.length ?? 0) > 0 || (doc.stripped?.specSections ?? 0) > 0).toBe(true);
    }
    expect(errors).toBe(0);
  });
});

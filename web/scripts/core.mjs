/**
 * DSA Universe — core build pipeline (load → validate → compile content → emit).
 *
 * Shared by scripts/compile.mjs (full generation) and scripts/validate.mjs
 * (integrity gate). Pure Node, no DOM. Everything under DSA_UNIVERSE/ is
 * read-only source of truth; outputs land in web/src/generated/ (gitignored).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import hljs from 'highlight.js/lib/common';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const WEB_ROOT = path.resolve(HERE, '..');
export const REPO_ROOT = path.resolve(WEB_ROOT, '..');
export const ARCHIVE_ROOT = path.join(REPO_ROOT, 'DSA_UNIVERSE');
export const REGISTRY_DIR = path.join(ARCHIVE_ROOT, '11_STRUCTURED_DATA');
export const GENERATED_DIR = path.join(WEB_ROOT, 'src', 'generated');

const CONTROL_BYTE_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

/* Internal builder-spec strip ---------------------------------------- *
 * The archive .md files carry internal presentation scaffolding written for
 * the site builder (presentation specs, PART A/B scaffolding labels, route/
 * accent metadata, freedom-policy boilerplate). Sources stay byte-identical
 * (SHA manifests + validators read the raw files), but reader-facing HTML
 * must never show them. Everything below runs at compile time on the markdown
 * BEFORE rendering; only educational content survives into `sections`.       */

/** h2/h3 section that is internal presentation spec (incl. "PART B: …"). */
function isSpecSectionHeading(text) {
  if (/^PART\s+B\s*:/i.test(text)) return true;
  // /^(Local )?Website Presentation.*Specification$/i plus the PART-B-prefixed
  // variant — both keywords anywhere in the heading identify builder spec.
  return /Website\s+Presentation/i.test(text) && /Specification/i.test(text);
}

/**
 * Strip internal builder-spec sections/labels from one markdown document.
 * Returns { body, freedom, stats }:
 *  - body   — reader-facing markdown (educational content fully preserved)
 *  - freedom — every "Creative and Implementation Freedom" section, kept
 *              verbatim for freedomHtml (compiled-JSON provenance only;
 *              never rendered to readers)
 *  - stats  — per-document strip counts for QA/reporting
 */
export function stripBuilderSpecs(raw) {
  const lines = raw.split('\n');
  const out = [];
  const freedom = [];
  const stats = { specSections: 0, freedomSections: 0, partALabels: 0, metaLines: 0, freedomRefs: 0 };
  let skip = null; // { level, kind: 'spec' | 'freedom' } while inside a stripped section

  for (const line of lines) {
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const text = h[2].trim();
      if (skip && level > skip.level) {
        // deeper heading inside the section being skipped
        if (skip.kind === 'freedom') freedom.push(line);
        continue;
      }
      skip = null;
      if (isSpecSectionHeading(text)) {
        skip = { level, kind: 'spec' };
        stats.specSections++;
        continue;
      }
      if (/Creative and Implementation Freedom/i.test(text)) {
        skip = { level, kind: 'freedom' };
        stats.freedomSections++;
        freedom.push(line);
        continue;
      }
      if (/^PART\s+A\s*:/i.test(text)) {
        // scaffolding label only — the educational body underneath stays
        out.push(line.replace(/^(\s*#{1,6}\s+)PART\s+A\s*:\s*/i, '$1'));
        stats.partALabels++;
        continue;
      }
      out.push(line);
      continue;
    }

    if (skip) {
      if (skip.kind === 'freedom') freedom.push(line);
      continue;
    }

    // Inline freedom-policy references are single-line builder boilerplate
    // ("See the shared [Creative and Implementation Freedom Policy](…)" …).
    if (line.includes('Creative and Implementation Freedom')) {
      stats.freedomRefs++;
      continue;
    }

    // Internal metadata lines: **Chapter Accent Override:** … / **Route:** …
    const t = line.trim();
    if (/^\*\*(Chapter\s+)?Accent\s+Override:\*\*/.test(t) || /^\*\*Route:\*\*/.test(t)) {
      stats.metaLines++;
      continue;
    }
    // …or as a trailing segment on the canonical-id line:
    // "**Canonical ID:** `X` | **Route:** `/y`"
    if (/\s*\|\s*\*\*Route:\*\*[^|]*$/.test(line)) {
      const cut = line.replace(/\s*\|\s*\*\*Route:\*\*[^|]*$/, '');
      stats.metaLines++;
      if (!cut.trim()) continue;
      out.push(cut);
      continue;
    }

    out.push(line);
  }

  return { body: out.join('\n'), freedom: freedom.join('\n'), stats };
}

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'section';
}

function uniqueSlug(base, seen) {
  let slug = base;
  let n = 2;
  while (seen.has(slug)) slug = `${base}-${n++}`;
  seen.add(slug);
  return slug;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function relArchive(absPath) {
  return path.relative(ARCHIVE_ROOT, absPath).split(path.sep).join('/');
}

/* ------------------------------------------------------------------ */
/* Loading                                                             */
/* ------------------------------------------------------------------ */

export function loadRegistries() {
  const load = (name) => readJson(path.join(REGISTRY_DIR, name));
  return {
    topics: load('topics.json'),
    algorithms: load('algorithms.json'),
    problems: load('problems.json'),
    sources: load('sources.json'),
    cases: load('cases.json'),
    people: load('people.json'),
    organizations: load('organizations.json'),
    relationships: load('relationships.json'),
    prerequisites: load('prerequisites.json'),
    visualizations: load('visualizations.json'),
    designTokens: load('design-tokens.json'),
    researchProgress: load('research-progress.json'),
  };
}

/**
 * Normalize the 100 topic records: every topic gets a unique slug and a
 * content file (modern records use content_path, V3-legacy records use file).
 */
export function normalizeTopics(topicsDoc) {
  const seen = new Set();
  return topicsDoc.topics.map((t) => {
    const contentFile = t.content_path ?? t.file ?? null;
    const slug = t.slug && !seen.has(t.slug)
      ? (seen.add(t.slug), t.slug)
      : uniqueSlug(t.slug ?? slugify(t.title), seen);
    const kind = t.id.startsWith('ALG-') ? 'algorithm-family'
      : t.id.startsWith('DS-') ? 'data-structure'
      : 'topic';
    return {
      ...t,
      slug,
      contentFile,
      kind,
      maturity_level: t.maturity_level ?? 0,
      code_verification_status: t.code_verification_status ?? 'not_applicable',
      domain: t.domain ?? 'General',
      status: t.status ?? 'structured_catalog',
      aliases: t.aliases ?? [],
      source_ids: t.source_ids ?? [],
    };
  });
}

/** id → { kind, slug, title, route } for every canonical entity. */
export function buildIdIndex({ topics, algorithms, problems, sources, cases, people, organizations, visualizations }) {
  const index = new Map();
  const put = (id, entry) => {
    if (!id) return;
    const existing = index.get(id);
    if (existing) {
      if (existing.title !== entry.title) {
        // Same canonical id, different display title: keep first, note nothing
        // fatal — display titles may legitimately differ in casing.
      }
      return;
    }
    index.set(id, entry);
  };
  for (const a of algorithms) put(a.id, { kind: 'algorithm', slug: a.slug, title: a.title, route: `/algorithms/${a.slug}` });
  for (const p of problems) put(p.id, { kind: 'problem', slug: p.id, title: p.title, route: `/problems/${p.id}` });
  for (const s of sources) put(s.id, { kind: 'source', slug: s.id, title: s.title, route: '/papers' });
  for (const c of cases) put(c.id, { kind: 'case', slug: c.id, title: c.title, route: `/cases/${c.id}` });
  for (const p of people) put(p.id, { kind: 'person', slug: p.id, title: p.name, route: '/people' });
  for (const o of organizations) put(o.id, { kind: 'organization', slug: o.id, title: o.name ?? o.title, route: '/organizations' });
  for (const v of visualizations ?? []) {
    put(v.id, { kind: 'visualization', slug: v.id, title: v.title, route: '/labs' });
  }
  for (const t of topics) {
    const entry = { kind: t.kind, slug: t.slug, title: t.title, route: `/topics/${t.slug}` };
    put(t.id, entry);
    for (const cid of t.code_ids ?? []) put(cid, entry);
  }
  return index;
}

/* ------------------------------------------------------------------ */
/* Markdown → HTML (KaTeX + highlight.js + anchor ids + link rewrite)  */
/* ------------------------------------------------------------------ */

/** Section kind for the mode switcher (h2 heading text heuristic). */
export function classifyHeading(text) {
  const h = String(text).toLowerCase();
  const has = (...words) => words.some((w) => h.includes(w));
  if (has('engineering case', 'case study', 'real-world', 'real world', 'production', 'in the wild', 'deployed at', 'systems case', 'source-code archaeology', 'source code archaeology')) {
    return 'engineering';
  }
  if (has('proof', 'theorem', 'lemma', 'corollary', 'lower bound', 'open problem', 'conjecture', 'research frontier', 'derivation', 'amortized analysis', 'correctness', 'invariant proof')) {
    return 'research';
  }
  if (has('complexity', 'reference', 'api', 'implementation', 'pseudocode', 'definition', 'invariant', 'structural variant', 'operations', 'trade-off', 'tradeoff', 'when to use', 'comparison', 'decision', 'layout', 'variants', 'mapping', 'cheat sheet', 'summary table')) {
    return 'reference';
  }
  return 'narrative';
}

function makeRenderer() {
  const md = new MarkdownIt({
    html: true,
    linkify: false,
    typographer: false,
    highlight(code, lang) {
      try {
        if (lang && hljs.getLanguage(lang)) {
          const body = hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
          return `<pre class="hljs" tabindex="0"><code class="language-${lang}">${body}</code></pre>`;
        }
      } catch {
        /* fall through to escaped block */
      }
      return `<pre class="hljs" tabindex="0"><code>${md.utils.escapeHtml(code)}</code></pre>`;
    },
  });
  md.use(texmath, {
    engine: katex,
    delimiters: 'dollars',
    katexOptions: { throwOnError: false, strict: false, output: 'htmlAndMathml' },
  });

  // Assign deterministic heading ids (a-z0-9, deduped) for TOC anchors.
  md.core.ruler.push('dsa_heading_ids', (state) => {
    const seen = new Map();
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type !== 'heading_open') continue;
      const inline = tokens[i + 1];
      const text = inline && inline.type === 'inline' ? plainText(inline) : '';
      let id = slugify(text || `section-${i}`);
      const n = seen.get(id) ?? 0;
      seen.set(id, n + 1);
      if (n > 0) id = `${id}-${n + 1}`;
      tok.attrSet('id', id);
    }
  });
  return md;
}

function plainText(inlineToken) {
  return inlineToken.children
    ?.filter((c) => c.type === 'text' || c.type === 'code_inline')
    .map((c) => c.content)
    .join('') ?? '';
}

/** Canonical-id tokens that must never reach the reader UI. */
const READER_ID_RE = /(?<![\w-])(?:DS|ALG|PROB|CASE|STORY|ANAL|MATH|PATH|VIZ)-[A-Z0-9]+(?:-[A-Z0-9]+)*(?![\w-])/g;
const READER_ID_ONE = "(?:DS|ALG|PROB|CASE|STORY|ANAL|MATH|PATH|VIZ)-[A-Z0-9]+(?:-[A-Z0-9]+)*";
const READER_ID_LIST = new RegExp("^[\\s,]*(?:" + READER_ID_ONE + ")(?:\\s*,\\s*(?:" + READER_ID_ONE + "))*[\\s,]*$");

function extractHeadings(md, src) {
  const tokens = md.parse(src, {});
  const headings = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'heading_open' && (t.tag === 'h2' || t.tag === 'h3')) {
      const inline = tokens[i + 1];
      const text = inline && inline.type === 'inline'
        ? plainText(inline).replace(READER_ID_RE, '').replace(/\s*\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim()
        : '';
      headings.push({ id: t.attrGet('id'), text, level: Number(t.tag[1]) });
    }
  }
  return headings;
}

/**
 * Rewrite repo-relative markdown links to the site's source-document viewer
 * (`/source/<path>`). Absolute http(s)/mailto/# links pass through.
 * `currentRel` is the linking document's path relative to DSA_UNIVERSE/.
 */
export function resolveHref(href, currentRel) {
  if (!href) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return href; // absolute URL
  if (href.startsWith('#')) return href;
  const [pathPart, hash = ''] = (() => {
    const i = href.indexOf('#');
    return i === -1 ? [href, ''] : [href.slice(0, i), href.slice(i + 1)];
  })();
  if (!pathPart) return href;
  const baseDir = path.posix.dirname(currentRel);
  let resolved = path.posix.normalize(path.posix.join(baseDir, pathPart));
  resolved = resolved.replace(/^\.\//, '');
  if (resolved.startsWith('../') || resolved === '..') {
    // Escapes the archive — keep as-is (external to DSA_UNIVERSE).
    return href;
  }
  if (resolved.startsWith('/')) resolved = resolved.slice(1);
  return `/source/${resolved}${hash ? `#${hash}` : ''}`;
}

const rendererCache = new Map();

/**
 * Compile one archive markdown file.
 * Returns { path, title, sections, headings, freedomHtml, sha256 }.
 * Internal builder-spec sections (presentation specs, PART A/B scaffolding,
 * route/accent metadata) are stripped before rendering; the "Creative and
 * Implementation Freedom" appendix is preserved verbatim in freedomHtml
 * (compiled-JSON provenance — never rendered to readers). sha256 is always
 * over the untouched raw source so manifests/validators keep passing.
 */
/**
 * Reader-facing HTML sanitizer: canonical ids, status tokens and provenance
 * captions are internal bookkeeping — strip them from rendered section HTML
 * (and fold status words to plain language). `<pre>` blocks are never touched.
 */
export function sanitizeReaderHtml(html) {
  return String(html)
    .split(/(<pre[\s\S]*?<\/pre>)/)
    .map((part, i) => {
      if (i % 2 === 1) return part;
      let s = part;
      // Inline registry-id chips and evidence/status captions from content markup.
      s = s.replace(/<span class="card-id">[\s\S]*?<\/span>/g, '');
      s = s.replace(/<span class="meta">Evidence Tier:[\s\S]*?<\/span>/g, '');
      // Status tokens in prose (including inside <code>) → plain language.
      s = s.replace(/<code>verified_executed<\/code>/g, 'locally executed');
      s = s.replace(/\bverified_executed\b/g, 'locally executed');
      s = s.replace(/\breviewed_unexecuted\b/g, 'reviewed, not executed');
      s = s.replace(/\bverification_pending\b/g, 'verification pending');
      s = s.replace(/\bpartially_verified\b/g, 'partially verified');
      // <code> spans that hold nothing but an id list → drop the span.
      s = s.replace(/<code>([^<]*)<\/code>/g, (m, inner) =>
        READER_ID_LIST.test(inner) ? '' : m);
      // Parenthetical id groups: (ALG-X, MATH-Y)
      s = s.replace(
        new RegExp("\\s*\\((?:\\s*" + READER_ID_ONE + ")(?:\\s*,\\s*" + READER_ID_ONE + ")*\\s*\\)", 'g'),
        '');
      // Labeled strongs left empty by the id drops ("Units:" + only punctuation
      // follows) → drop the label but never the text after it.
      s = s.replace(/<strong>[^<]*?:<\/strong>(?=\s*(?:[.,;:]|<strong>|<\/p>|<em>|<br|$))/g, '');
      // Bare id tokens (prose, headings, attributes).
      s = s.replace(READER_ID_RE, '');
      // Dangling punctuation left behind.
      s = s.replace(/([:;>])\s*,\s*(?=[.,;)])/g, '$1')
        .replace(/\s*\/\s*(?=[)])/g, '')
        .replace(/,\s*(?=[.,;])/g, '')
        .replace(/\s+([.,;])/g, '$1');
      return s;
    })
    .join('');
}

export function compileDoc(absPath) {
  const rel = relArchive(absPath);
  const raw = fs.readFileSync(absPath, 'utf8');
  const sha256 = createHash('sha256').update(raw).digest('hex');

  let md = rendererCache.get('default');
  if (!md) {
    md = makeRenderer();
    rendererCache.set('default', md);
  }

  // Strip internal builder spec from reader-facing output; freedom sections
  // are carried aside for freedomHtml (JSON provenance, never rendered).
  const { body: rawBody, freedom, stats } = stripBuilderSpecs(raw);
  let body = rawBody;

  // Install a link-rewrite rule bound to this document's location.
  if (!md.__dsaLinkRule) {
    md.core.ruler.push('dsa_link_rewrite', (state) => {
      const cur = state.env?.currentRel ?? '';
      const walk = (tokens) => {
        for (const tok of tokens) {
          if (tok.type === 'link_open' && tok.attrGet('href')) {
            tok.attrSet('href', resolveHref(tok.attrGet('href'), cur));
          }
          if (tok.children) walk(tok.children);
        }
      };
      walk(state.tokens);
    });
    md.__dsaLinkRule = true;
  }

  // Reader-facing cleanup: drop the V1–V10 registry header lines that opened
  // every content unit (`**Canonical ID:** … | **Code Verification:** …`) —
  // canonical ids and status tokens are internal bookkeeping, not prose.
  body = body
    .split('\n')
    .filter(
      (line) =>
        !/^\*\*Canonical IDs?(?:\(s\))?:\*\*/.test(line) &&
        !/^-\s+\*\*Evidence Tier:\*\*/.test(line) &&
        !/Every case study below carries an explicit evidence tier/.test(line),
    )
    .join('\n');

  const env = { currentRel: rel };
  const headings = extractHeadings(md, body);
  const freedomHtml = freedom ? md.render(freedom, env) : '';

  const h1Match = body.match(/^#\s+(.+)$/m);
  const title = h1Match ? h1Match[1].replace(/`/g, '').trim() : path.basename(rel, '.md');

  // Panelize: split the token stream at h2 boundaries so the site's mode
  // switcher can show/hide narrative vs reference vs engineering vs research
  // sections without a page reload. The document h1 is dropped (pages render
  // the canonical registry title as the single <h1>).
  const tokens = md.parse(body, env);
  const stripped = [];
  let skippedH1 = false;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!skippedH1 && t.type === 'heading_open' && t.tag === 'h1') {
      skippedH1 = true;
      i += 2; // skip h1 open + inline + close
      continue;
    }
    stripped.push(t);
  }

  const chunks = [];
  let cur = [];
  for (const t of stripped) {
    if (t.type === 'heading_open' && t.tag === 'h2') {
      if (cur.length) chunks.push(cur);
      cur = [t];
    } else {
      cur.push(t);
    }
  }
  if (cur.length) chunks.push(cur);

  const sections = chunks.map((chunk) => {
    const first = chunk[0];
    const isH2 = first && first.type === 'heading_open' && first.tag === 'h2';
    const headingId = isH2 ? first.attrGet('id') : 'overview';
    const headingText = isH2 && chunk[1] && chunk[1].type === 'inline' ? plainText(chunk[1]).replace(READER_ID_RE, '').replace(/\s*\(\s*\)/g, '').trim() : '';
    let html = md.renderer.render(chunk, md.options, env);
    // Zero /source/ links in the reader UI: unfold archive links to their text.
    html = html.replace(/<a href="\/source\/[^"]*">([\s\S]*?)<\/a>/g, '$1');
    // Zero internal ids / status tokens in the reader UI.
    html = sanitizeReaderHtml(html);
    // WCAG 2.2 AA: scrollable content must be keyboard-reachable — wrap every
    // table in a focusable scroll region (preserves <table> semantics).
    html = html
      .replace(/<table>/g, '<div class="table-scroll" role="region" tabindex="0" aria-label="Scrollable data table"><table>')
      .replace(/<\/table>/g, '</table></div>')
      // inline <eq> wrappers stay non-focusable (they are not scroll containers);
      // KaTeX display equations scroll inside .doc — same focusability rule
      .replace(/<span class="katex-display">/g, '<span class="katex-display" tabindex="0">');
    return {
      id: headingId || 'section',
      title: headingText,
      kind: headingText ? classifyHeading(headingText) : 'narrative',
      html,
    };
  });

  return { path: rel, title, sections, headings, freedomHtml, stripped: stats, sha256 };
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

function listArchiveFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listArchiveFiles(full, out);
    else out.push(full);
  }
  return out;
}

export function allArchiveFiles() {
  return listArchiveFiles(ARCHIVE_ROOT).map(relArchive).sort();
}

export function validate(regs, idIndex) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);

  // E2/E3 — unique canonical ids.
  const idSeen = new Map();
  const checkIds = (label, records) => {
    const local = new Set();
    for (const r of records) {
      if (!r.id) { err(`${label}: record without id (${r.title ?? r.name ?? '?'})`); continue; }
      if (local.has(r.id)) err(`${label}: duplicate id ${r.id}`);
      local.add(r.id);
      if (idSeen.has(r.id) && idSeen.get(r.id) !== label) {
        err(`global id collision: ${r.id} in both ${idSeen.get(r.id)} and ${label}`);
      } else idSeen.set(r.id, label);
    }
  };
  checkIds('topics', regs.topics);
  for (const t of regs.topics) {
    for (const cid of t.code_ids ?? []) {
      if (idSeen.has(cid) && idSeen.get(cid) !== 'topics') warn(`code_id ${cid} (${t.id}) collides with ${idSeen.get(cid)}`);
      else idSeen.set(cid, 'topics.code_ids');
    }
  }
  checkIds('algorithms', regs.algorithms);
  checkIds('problems', regs.problems);
  checkIds('sources', regs.sources);
  checkIds('cases', regs.cases);
  checkIds('people', regs.people);
  checkIds('organizations', regs.organizations);
  checkIds('visualizations', regs.visualizations);

  // E4 — topic slugs unique after normalization.
  const slugSeen = new Set();
  for (const t of regs.topics) {
    if (!t.slug) err(`topic ${t.id} has no slug`);
    else if (slugSeen.has(t.slug)) err(`duplicate topic slug ${t.slug}`);
    else slugSeen.add(t.slug);
  }
  const algSlugSeen = new Set();
  for (const a of regs.algorithms) {
    if (algSlugSeen.has(a.slug)) err(`duplicate algorithm slug ${a.slug}`);
    algSlugSeen.add(a.slug);
  }

  // E5 — content files exist.
  const need = (p, what) => {
    if (!p) return;
    if (!fs.existsSync(path.join(ARCHIVE_ROOT, p))) err(`${what}: missing file ${p}`);
  };
  for (const t of regs.topics) need(t.contentFile, `topic ${t.id}`);
  for (const a of regs.algorithms) need(a.content_path, `algorithm ${a.id}`);
  for (const c of regs.cases) need(c.content_path, `case ${c.id}`);
  for (const p of regs.problems) {
    need(p.file, `problem ${p.id} statement`);
    need(p.solution_path, `problem ${p.id} solution`);
  }

  const requireRef = (id, what) => {
    if (id && !idIndex.has(id)) err(`${what}: unknown canonical id ${id}`);
  };

  // E6 — relationship endpoints.
  for (const r of regs.relationships) {
    requireRef(r.source, 'relationship source');
    requireRef(r.target, 'relationship target');
    if (!r.relation) err(`relationship ${r.source}→${r.target} missing relation type`);
  }

  // E7 — prerequisite endpoints + DAG.
  const adj = new Map();
  for (const p of regs.prerequisites) {
    requireRef(p.source, 'prerequisite source');
    requireRef(p.target, 'prerequisite target');
    if (!adj.has(p.source)) adj.set(p.source, []);
    adj.get(p.source).push(p.target);
  }
  const WHITE = 0, GREY = 1, BLACK = 2;
  const color = new Map();
  let cycle = null;
  const visit = (node, stack) => {
    if (cycle) return;
    color.set(node, GREY);
    stack.push(node);
    for (const next of adj.get(node) ?? []) {
      const c = color.get(next) ?? WHITE;
      if (c === GREY) {
        cycle = [...stack.slice(stack.indexOf(next)), next];
        return;
      }
      if (c === WHITE) visit(next, stack);
    }
    stack.pop();
    color.set(node, BLACK);
  };
  for (const node of adj.keys()) if ((color.get(node) ?? WHITE) === WHITE) visit(node, []);
  if (cycle) err(`prerequisites graph contains a cycle: ${cycle.join(' → ')}`);

  // E8 — problem references.
  for (const p of regs.problems) {
    for (const t of p.topics ?? []) requireRef(t, `problem ${p.id} topic`);
    if (p.canonical_topic_id) requireRef(p.canonical_topic_id, `problem ${p.id} canonical_topic_id`);
    for (const s of p.source_ids ?? []) requireRef(s, `problem ${p.id} source`);
    for (const s of p.solution_approaches ?? []) {
      if (typeof s !== 'string' || !s.trim()) err(`problem ${p.id}: empty solution approach`);
    }
  }

  // E9 — case / topic / people source references.
  for (const c of regs.cases) for (const s of c.source_ids ?? []) requireRef(s, `case ${c.id} source`);
  for (const t of regs.topics) for (const s of t.source_ids ?? []) requireRef(s, `topic ${t.id} source`);
  for (const p of regs.people) for (const s of p.sources ?? []) requireRef(s, `person ${p.id} source`);

  // E10/E11 — visualization targets and algorithm topic links.
  for (const v of regs.visualizations) requireRef(v.target_entity, `visualization ${v.id} target`);
  for (const a of regs.algorithms) if (a.topic_id) requireRef(a.topic_id, `algorithm ${a.id} topic_id`);

  // E12 — control bytes in every archive text file.
  for (const rel of allArchiveFiles()) {
    if (!/\.(md|json|txt|py|svg)$/.test(rel)) continue;
    const raw = fs.readFileSync(path.join(ARCHIVE_ROOT, rel), 'utf8');
    const m = raw.match(CONTROL_BYTE_RE);
    if (m) err(`control byte U+${m[0].codePointAt(0).toString(16).padStart(4, '0')} in ${rel}`);
  }

  // Warnings: coverage honesty signals.
  const noContent = regs.topics.filter((t) => !t.contentFile).length;
  if (noContent) warn(`${noContent} topics have no content file (catalog-only records)`);

  return { errors, warnings };
}

/* ------------------------------------------------------------------ */
/* Output emission                                                     */
/* ------------------------------------------------------------------ */

function emitJson(relPath, data) {
  const dest = path.join(GENERATED_DIR, relPath);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify(data) + '\n');
  return dest;
}

function emitTokensCss(tokens) {
  const lines = ['/* Generated from DSA_UNIVERSE/11_STRUCTURED_DATA/design-tokens.json — do not edit. */'];
  const vars = (block, indent = '  ') =>
    Object.entries(block).map(([k, v]) => `${indent}--${k}: ${v};`);
  const light = vars(tokens.colors.light);
  const dark = vars(tokens.colors.dark);
  const accents = Object.entries(tokens.colors.chapter_accents);
  const accentLight = accents.map(([k, v]) => `  --accent-${k}: ${v.light};`);
  const accentDark = accents.map(([k, v]) => `  --accent-${k}: ${v.dark};`);
  const viz = tokens.colors.colorblind_safe_viz.map((c, i) => `  --viz-${i + 1}: ${c};`);

  lines.push(':root {', '  color-scheme: light;', ...light, ...accentLight, ...viz);
  lines.push(`  --font-display: ${tokens.typography['font-display']};`);
  lines.push(`  --font-sans: ${tokens.typography['font-sans']};`);
  lines.push(`  --font-mono: ${tokens.typography['font-mono']};`);
  for (const [k, v] of Object.entries(tokens.typography.scale)) lines.push(`  --text-${k}: ${v};`);
  lines.push(`  --space-unit: ${tokens.spacing.unit};`);
  tokens.spacing.scale.forEach((v, i) => lines.push(`  --space-${i + 1}: ${v}px;`));
  for (const [k, v] of Object.entries(tokens.radii)) lines.push(`  --radius-${k}: ${v};`);
  for (const [k, v] of Object.entries(tokens.motion)) lines.push(`  --motion-${k}: ${v};`);
  for (const [k, v] of Object.entries(tokens.breakpoints)) lines.push(`  --bp-${k}: ${v};`);
  lines.push('}');
  lines.push('');
  lines.push('[data-theme="dark"] {', '  color-scheme: dark;', ...dark, ...accentDark, '}');
  lines.push('');
  lines.push('@media (prefers-color-scheme: dark) {');
  lines.push('  :root:not([data-theme="light"]) {', '    color-scheme: dark;', ...dark.map((l) => '  ' + l), ...accentDark.map((l) => '  ' + l), '  }');
  lines.push('}');
  lines.push('');
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  fs.writeFileSync(path.join(GENERATED_DIR, 'tokens.css'), lines.join('\n'));
}

/** Full pipeline. Returns a report; throws on validation errors when strict. */
export function runPipeline({ strict = true } = {}) {
  const started = Date.now();
  const raw = loadRegistries();

  const topics = normalizeTopics(raw.topics);
  const algorithms = raw.algorithms.algorithms;
  const problems = raw.problems.problems;
  const sources = raw.sources.sources;
  const cases = raw.cases.cases;
  const people = raw.people.people;
  const organizations = raw.organizations.organizations;

  const regs = {
    meta: {
      project: 'DSA Universe',
      packageVersion: 'V10.0',
      generatedBy: 'web/scripts/compile.mjs',
      generatedAt: new Date().toISOString(),
      counts: {
        topics: topics.length,
        algorithms: algorithms.length,
        problems: problems.length,
        sources: sources.length,
        cases: cases.length,
        people: people.length,
        organizations: organizations.length,
        relationships: raw.relationships.relationships.length,
        prerequisites: raw.prerequisites.prerequisites.length,
        visualizations: raw.visualizations.visualizations.length,
      },
    },
    topics,
    algorithms,
    problems,
    sources,
    cases,
    people,
    organizations,
    relationships: raw.relationships.relationships,
    prerequisites: raw.prerequisites.prerequisites,
    visualizations: raw.visualizations.visualizations,
    researchProgress: raw.researchProgress.units ?? [],
    designTokens: raw.designTokens,
  };

  const idIndex = buildIdIndex(regs);
  const idIndexObj = Object.fromEntries(idIndex);
  regs.idIndex = idIndexObj;

  const { errors, warnings } = validate(regs, idIndex);

  const docCache = new Map();
  const compileDocCached = (rel) => {
    if (docCache.has(rel)) return docCache.get(rel);
    const abs = path.join(ARCHIVE_ROOT, rel);
    const doc = fs.existsSync(abs) ? compileDoc(abs) : null;
    docCache.set(rel, doc);
    return doc;
  };

  // Compile every archive markdown file once (docs + topic/alg/case bodies).
  const mdFiles = allArchiveFiles().filter((f) => f.endsWith('.md'));
  const docs = {};
  for (const rel of mdFiles) docs[rel] = compileDocCached(rel);

  const stats = {
    mdFiles: mdFiles.length,
    errors: errors.length,
    warnings: warnings.length,
    ms: Date.now() - started,
  };

  if (errors.length && strict) {
    const detail = errors.map((e) => `  - ${e}`).join('\n');
    const e = new Error(`registry validation failed with ${errors.length} error(s):\n${detail}`);
    e.report = { errors, warnings, stats };
    throw e;
  }

  emit(regs, docs);
  return { regs, docs, errors, warnings, stats };
}

function emit(regs, docs) {
  fs.rmSync(GENERATED_DIR, { recursive: true, force: true });
  emitJson('registries.json', regs);
  for (const [rel, doc] of Object.entries(docs)) {
    if (!doc) continue;
    emitJson(path.join('docs', rel.replace(/\.md$/, '.json')), doc);
  }
  emitTokensCss(regs.designTokens);
  const manifest = Object.keys(docs).filter((k) => docs[k]).sort();
  emitJson('docs-manifest.json', manifest);
  emitJson('file-manifest.json', allArchiveFiles());
}

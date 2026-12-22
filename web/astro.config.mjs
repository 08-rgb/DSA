// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// DSA Universe production site — static-first SSG with React islands.
// Dev server binds 0.0.0.0 so the Arena live preview can reach it, and
// accepts any host/origin header the preview proxy sends.

const here = path.dirname(fileURLToPath(import.meta.url));
const redirectsPath = path.join(here, 'src', 'generated', 'redirects.json');
const legacyRedirects = fs.existsSync(redirectsPath)
  ? JSON.parse(fs.readFileSync(redirectsPath, 'utf8'))
  : {};

// The legacy namespace collapses to the cover / owning lesson. Every
// `/source/...` file path is enumerated at compile time (splat redirects are
// not supported for static output), and old topic sub-pages are left to the
// 404 page — no internal link points at them anymore.
// `/problems/<old-id>` and `/cases/<old-id>` are served by their own routes
// (a catch-all would be shadowed by the dynamic segments), so those keys are
// handled in the pages themselves and excluded here.
const redirectTable = Object.fromEntries(
  Object.entries(legacyRedirects).filter(
    ([k]) =>
      // served by their own routes (see pages/problems, pages/cases)
      !/^\/(problems|cases)(\/[^/]+)?$/.test(k) && // index + slug routes are real pages
      // registry json never had (or needs) a reader page — no echo pages
      // whose body would repeat internal file names
      !k.startsWith('/source/11_STRUCTURED_DATA/'),
  ),
);

export default defineConfig({
  integrations: [react()],
  server: { host: true, port: 4321, allowedHosts: true },
  redirects: redirectTable,
  vite: {
    server: { host: true, allowedHosts: true },
    build: { cssMinify: true },
  },
  compressHTML: true,
});

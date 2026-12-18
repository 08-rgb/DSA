// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// DSA Universe production site — static-first SSG with React islands.
// Dev server binds 0.0.0.0 so the Arena live preview can reach it, and
// accepts any host/origin header the preview proxy sends.
export default defineConfig({
  integrations: [react()],
  server: { host: true, port: 4321, allowedHosts: true },
  vite: {
    server: { host: true, allowedHosts: true },
    build: { cssMinify: true },
  },
  compressHTML: true,
});

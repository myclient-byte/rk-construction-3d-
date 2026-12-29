import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL to the live domain before deploying, e.g. SITE_URL=https://rkgroup.example npm run build
const site = process.env.SITE_URL;

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: site ? [sitemap()] : [],
  build: { inlineStylesheets: 'always', assets: 'assets' },
  vite: { build: { modulePreload: { polyfill: false, resolveDependencies: () => [] }, chunkSizeWarningLimit: 800 } },
});

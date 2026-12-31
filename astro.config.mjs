import { defineConfig } from 'astro/config';

export default defineConfig({
  // URL pública: debe coincidir con instituteConfig.siteUrl (src/config/institute.ts).
  site: process.env.PUBLIC_SITE_URL || 'https://isfdyt24.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  build: { assets: '_assets' },
});

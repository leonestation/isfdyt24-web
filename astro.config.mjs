import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://isfdyt24.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  build: { assets: '_assets' },
});

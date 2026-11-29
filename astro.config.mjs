// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://ageandtimecalculator.com',
  // Pages are served at /page/ (Cloudflare redirects /page -> /page/).
  // 'always' makes the dev server reject slash-less links so they get caught early.
  trailingSlash: 'always',

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [sitemap()],
});
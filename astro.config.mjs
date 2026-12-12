// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { writeFile } from 'node:fs/promises';

import sitemap from '@astrojs/sitemap';

/**
 * Writes dist/_redirects with a permanent (301) redirect from every
 * slash-less page URL to its trailing-slash version, e.g. /about -> /about/.
 * Without it Cloudflare uses a temporary 307, so Google keeps the old URLs.
 */
function permanentTrailingSlashRedirects() {
  return {
    name: 'permanent-trailing-slash-redirects',
    hooks: {
      /** @param {{ pages: { pathname: string }[], dir: URL }} options */
      'astro:build:done': async ({ pages, dir }) => {
        const lines = pages
          .map((p) => p.pathname.replace(/^\/+|\/+$/g, ''))
          .filter((p) => p && p !== '404' && p !== '500')
          .sort()
          .map((p) => `/${p} /${p}/ 301`);
        await writeFile(new URL('_redirects', dir), lines.join('\n') + '\n');
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://ageandtimecalculator.com',
  // Pages are served at /page/. 'always' makes the dev server reject
  // slash-less links so they get caught early.
  trailingSlash: 'always',

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [sitemap(), permanentTrailingSlashRedirects()],
});

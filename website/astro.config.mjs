// @ts-check
import { defineConfig } from 'astro/config';
import { rm, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import site from './src/data/site.json' with { type: 'json' };

/**
 * The public website address. Set "websiteUrl" in src/data/site.json once the
 * domain is connected. Until then, Cloudflare Pages' own preview URL is used.
 */
const siteUrl = (site.websiteUrl || process.env.CF_PAGES_URL || 'http://localhost:4321').replace(/\/$/, '');
const showPlaceholders = process.env.SHOW_PLACEHOLDERS === 'true';

/**
 * Removes development-only sample media (test video + placeholder thumbnails)
 * from production builds.
 * @type {import('astro').AstroIntegration}
 */
const stripDevAssets = {
  name: 'strip-dev-assets',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (showPlaceholders) return;
      await rm(new URL('./_dev/', dir), { recursive: true, force: true });
      const assets = new URL('./_astro/', dir);
      const files = (await readdir(assets)).filter((f) => f.startsWith('placeholder-'));
      await Promise.all(files.map((f) => rm(new URL(f, assets))));
      console.log(`[strip-dev-assets] removed _dev/ and ${files.length} placeholder images from`, fileURLToPath(dir));
    },
  },
};

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [stripDevAssets],
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});

// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getContext, loadReleased } from './src/lib/release.mjs';

const SITE_URL = (process.env.SITE_URL || 'https://the1330effect.com').replace(/\/+$/, '');

/** Copies posters of RELEASED episodes only (never unreleased artwork) into the build output. */
function releasedPosters() {
  return {
    name: 'the1330effect:released-posters',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const ctx = getContext();
        const out = fileURLToPath(dir);
        let copied = 0;
        for (const e of loadReleased(ctx).episodes) {
          if (!e.poster) continue;
          const src = path.resolve(ctx.contentRoot, e.poster);
          if (!src.startsWith(ctx.assetsDir + path.sep)) throw new Error(`Poster outside assets/: ${e.poster}`);
          if (!fs.existsSync(src)) throw new Error(`Missing poster for episode ${e.episode_id}: ${src}`);
          const dest = path.join(out, e.poster);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
          copied++;
        }
        logger.info(`copied ${copied} released poster(s)`);
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  outDir: process.env.OUT_DIR || './dist',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  image: { service: passthroughImageService() },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({ filter: (page) => !/\/404\/?$/.test(page) }),
    releasedPosters(),
  ],
});

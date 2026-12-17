import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const rawSiteUrl = process.env.PUBLIC_SITE_URL?.trim();
const allowIndexing = process.env.PUBLIC_ALLOW_INDEXING === 'true';

const hasValidSiteUrl = Boolean(rawSiteUrl && /^https?:\/\/[^/\s]+/i.test(rawSiteUrl));
const normalizedSiteUrl = hasValidSiteUrl ? rawSiteUrl?.replace(/\/+$/, '') : undefined;

const excludedSitemapPaths = new Set([
  '/404',
  '/404/',
  '/demo-componentes',
  '/demo-componentes/',
  // Excluir contenido editorial vacío y aviso legal sin aprobación final
  '/blog',
  '/blog/',
  '/privacidad',
  '/privacidad/',
]);

const integrations = [];
if (allowIndexing && normalizedSiteUrl) {
  integrations.push(
    sitemap({
      filter: (pageUrl) => {
        const pathname = new URL(pageUrl).pathname;
        return !excludedSitemapPaths.has(pathname);
      },
    }),
  );
}

export default defineConfig({
  output: 'static',
  ...(normalizedSiteUrl ? { site: normalizedSiteUrl } : {}),
  integrations,
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(currentDir, './src'),
      },
    },
  },
});

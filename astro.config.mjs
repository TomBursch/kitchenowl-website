// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const localesDir = new URL('./src/i18n/locales/', import.meta.url);
const locales = fs
  .readdirSync(localesDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.replace(/\.json$/, ''))
  .sort((a, b) => (a === 'en' ? -1 : b === 'en' ? 1 : a.localeCompare(b)));

const sitemapLocales = Object.fromEntries(locales.map((code) => [code, code]));

// https://astro.build/config
export default defineConfig({
  site: 'https://kitchenowl.org',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: sitemapLocales,
      },
    }),
  ],
  i18n: {
    defaultLocale: 'en',
    locales,
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});

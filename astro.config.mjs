// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// User site: the repo is named UmmeKulsumTumpa.github.io, so it is served from the root
// and no `base` is needed.
export default defineConfig({
  site: 'https://ummekulsumtumpa.github.io',
  integrations: [react(), sitemap()],
  // Self-hosted Google Fonts (SPEC §3.1), downloaded at build time and served from this origin. Both are variable
  // fonts: one file per style covers every weight. Source Serif 4 also carries the optical-size axis, which browsers
  // apply by themselves (font-optical-sizing: auto).
  fonts: [
    { name: 'Anek Latin', cssVariable: '--font-anek-latin', provider: fontProviders.google(), weights: ['300 800'], styles: ['normal'], subsets: ['latin'], fallbacks: ['Segoe UI', 'system-ui', 'sans-serif'], optimizedFallbacks: false, display: 'swap' },
    {
      name: 'Source Serif 4', cssVariable: '--font-source-serif', provider: fontProviders.google(), weights: ['400 600'], styles: ['normal', 'italic'], subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'], optimizedFallbacks: false, display: 'swap',
      options: { experimental: { variableAxis: { opsz: [['8', '60']] } } },
    },
    // Bangla titles, authors and notes, only on Reading (src/pages/reading.astro). No fallbacks here: the Latin fonts follow in reading.css.
    { name: 'Anek Bangla', cssVariable: '--font-anek-bangla', provider: fontProviders.google(), weights: ['400 600'], styles: ['normal'], subsets: ['bengali'], fallbacks: [], display: 'swap' },
    { name: 'Noto Serif Bengali', cssVariable: '--font-noto-serif-bengali', provider: fontProviders.google(), weights: ['400 600'], styles: ['normal'], subsets: ['bengali'], fallbacks: [], display: 'swap' },
  ],
  // CSS build targets, so Lightning CSS keeps the plain url() fallback before each image-set() background
  // (background.css) and Safari <= 16 / Chromium < 113, which can't use image-set() with type(), still get
  // the background image. Lightning CSS only keeps that fallback when a target has no image-set() at all,
  // hence Firefox 80 in the list. Modern browsers render the built CSS exactly as before.
  vite: { build: { cssTarget: ['chrome100', 'edge100', 'firefox80', 'safari15', 'ios15'] } },
  // Code blocks are plain <pre><code>, styled by prose.css from the theme tokens. Shiki would inline
  // fixed hex colours (one theme for both light and dark) as style attributes.
  markdown: { syntaxHighlight: false },
});

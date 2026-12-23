import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { cspContent } from './src/csp';

// GitHub Pages serves the site under /<repo-name>/
const base = process.env.GITHUB_ACTIONS ? '/Alatro-/' : '/';

/** Schreibt die Content Security Policy in die gebaute Seite. Der Dev Server braucht Inline Skripte, dort fehlt sie. */
function cspMeta(): Plugin {
  return {
    name: 'alatro-csp',
    apply: 'build',
    transformIndexHtml: (html) => html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${cspContent()}" />`),
  };
}

export default defineConfig({
  base,
  plugins: [
    cspMeta(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon.svg'],
      manifest: {
        name: 'Alatro',
        short_name: 'Alatro',
        description: 'Roguelike Poker-Deckbuilder',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#14121f',
        theme_color: '#14121f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,ttf,mp3}'],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
} as any);

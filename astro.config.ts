import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const fontFiles = './node_modules/@fontsource-variable/source-serif-4/files';

export default defineConfig({
  // Your production URL. Canonical links, the sitemap, RSS and OpenGraph tags are built from it.
  site: 'https://kavyabs123.github.io',
  // The site lives in a subfolder on GitHub Pages. Build internal links with withBase() from src/lib/url.ts.
  base: '/aporia-labs',
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: 'github-light' },
  },
  // Fonts are read from @fontsource packages, so builds need no network.
  fonts: [
    // The wordmark: Redaction 35, a serif whose outlines are partly broken into pixels.
    // Sibling packages (@fontsource/redaction-10 ... -100) go from nearly smooth to heavily pixelated.
    {
      provider: fontProviders.local(),
      name: 'Redaction 35',
      cssVariable: '--font-wordmark',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            style: 'normal',
            weight: 700,
            src: ['./node_modules/@fontsource/redaction-35/files/redaction-35-latin-700-normal.woff2'],
          },
        ],
      },
    },
    // Body text: Source Serif 4.
    {
      provider: fontProviders.local(),
      name: 'Source Serif 4',
      cssVariable: '--font-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: (['normal', 'italic'] as const).map((style) => ({
          style,
          weight: '200 900',
          src: [`${fontFiles}/source-serif-4-latin-wght-${style}.woff2`],
        })),
      },
    },
  ],
});

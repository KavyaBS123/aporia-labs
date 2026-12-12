# Aporia Labs

_Working notes from not knowing._ My notes site and blog, built with Astro, MDX and TypeScript. No UI framework; the hero and widgets are vanilla JS.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve the build locally
npm run check    # type-check
```

## First things to edit

| What                                    | Where                  |
| --------------------------------------- | ---------------------- |
| Your name, social links, hero image     | `src/config.ts`        |
| Production URL (`site`)                 | `astro.config.ts`      |
| Sitemap URL                             | `public/robots.txt`    |
| About text and optional photo           | `src/content/about.md` |
| Colors, fonts, column widths            | `src/styles/global.css` |

## Add a post

Create `src/content/posts/my-post.mdx`. That is the only step: it appears on the Notes page at `/notes/` (newest first, the newest one featured), gets a page at `/posts/my-post/`, and is added to the RSS feed and sitemap.

```mdx
---
title: My post
date: 2026-12-01
description: One line, shown in the list and in link previews.
tags: [llm, evals]
draft: false                 # true hides it everywhere except `npm run dev`
cover: ./my-post-cover.jpg   # optional, relative to this file
references:                  # optional, for <Cite />
  - id: shannon1948
    text: 'Shannon, C. E. (1948). A mathematical theory of communication.'
    url: https://example.org/paper   # optional
---

Text, with inline math $e = p - Q(p)$, display math in `$$ ... $$`,
and fenced code blocks highlighted by Shiki.

## Each h2 becomes an entry in the table of contents
```

If a post has no `cover`, one is generated: a dithered landscape unique to the post's file name. It is used in the post list, on the post page, and as the link-preview image.

These components work in every post without an import:

| Component                         | Use                                                                 |
| --------------------------------- | ------------------------------------------------------------------- |
| `<Figure />`                      | Image, video or inline SVG with a caption. See below.               |
| `<Sidenote>text</Sidenote>`       | Numbered margin note, written inline where its marker goes.         |
| `<Cite id="shannon1948" />`       | `[n]` linking to that entry of `references`. The list is rendered at the end of the post. |
| `<Callout type="note">`           | Boxed aside. Types: `note`, `warning`, `failed`. Optional `title`.  |
| `<CiteThis />`                    | BibTeX block for the post, with a copy button. No props.            |
| `<Widget>`                        | Wrapper for interactive demos. Requires a `slot="fallback"` child, shown when scripts are off. |

`src/content/posts/resolving-an-image.mdx` uses all of them.

## Add a figure

```mdx
import chart from './chart.png';

<Figure src={chart} alt="Loss over training steps" caption="Loss falls, then plateaus." />
```

- **Imported image** (as above): resized and served in modern formats, with dimensions set so the page does not shift.
- **File in `public/`**: `<Figure src="/plots/loss.png" width={1200} height={600} alt="..." />`. Give `width` and `height`.
- **Video**: `<Figure src="/clips/run.mp4" alt="..." />`. Plays muted on a loop and gets a pause button.
- **Inline SVG or a component**: `<Figure caption="..."><MyDiagram /></Figure>`. Add `pausable` if it animates.
- Add `wide` to let any figure break out of the reading column.

For an interactive demo, write a small `.astro` component (see `src/components/demos/QuantizeDemo.astro`) and wrap it:

```mdx
import MyDemo from '../../components/demos/MyDemo.astro';

<Widget caption="Drag the slider.">
  <MyDemo />
  <img slot="fallback" src="/my-demo.png" alt="..." width="800" height="450" />
</Widget>
```

## Swap the hero image

Add your image at `public/hero.jpg`, then change one line in `src/config.ts`:

```ts
heroImage: '/hero.jpg',
```

The image is cropped to fill a grid of about 160 x 90 cells (about 90 x 160 on portrait screens), so composition matters more than resolution. With `heroImage: null` the hero draws a procedural scene instead, chosen by `heroScene` in the same file: `'desk'` (an animated pixel-art scene of someone coding at a desk), `'orion'` (a night sky with the constellation) or `'landscape'` (daytime hills and water). The desk scene is drawn in code in `src/lib/desk.ts`.

Other hero settings (cycle length, color levels, which variation of the scene) are constants at the top of the script in `src/components/Hero.astro`.

## Deploy

Pushing to `main` builds the site and publishes it to GitHub Pages at https://kavyabs123.github.io/aporia-labs/ (see `.github/workflows/deploy.yml`).

To move to another address, change `site` and `base` in `astro.config.ts` and the URL in `public/robots.txt`.

## Layout

```
src/
  config.ts             site settings
  content.config.ts     post frontmatter schema
  content/about.md      About text
  content/posts/        one .mdx file per post
  layouts/              Base (head, meta tags), Post
  components/           Hero, post components, demos/
  lib/                  desk, orion, landscape + quantize (hero, covers, demo), helpers
  pages/                index, notes, posts/[...slug], rss.xml, og/[...slug].png, 404
  styles/global.css     design tokens and prose styles
```

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string(),
      cover: image().optional(), // path relative to the post file; a cover is generated if omitted
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      // Sources for <Cite id="..." />, listed at the end of the post in this order.
      references: z
        .array(z.object({ id: z.string(), text: z.string(), url: z.url().optional() }))
        .default([]),
    }),
});

export const collections = { posts };

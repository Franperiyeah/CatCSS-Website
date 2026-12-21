import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/posts' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      author: z.string(),
      date: z.coerce.date(),
      category: z.string(),
      tags: z.array(z.string()),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
    }),
  }),
};

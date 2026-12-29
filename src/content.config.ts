import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const contentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(10),
  lang: z.enum(['zh-cn', 'en']),
  section: z.enum(['features', 'docs', 'developers']),
  order: z.number().int().positive(),
  status: z.enum(['implemented', 'partial', 'planned', 'experimental', 'deprecated']),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sourceRef: z.string().min(1),
  sourceHash: z.string().min(1),
});

export const collections = {
  features: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/features' }),
    schema: contentSchema,
  }),
  docs: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/docs' }),
    schema: contentSchema,
  }),
  developers: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/developers' }),
    schema: contentSchema,
  }),
};

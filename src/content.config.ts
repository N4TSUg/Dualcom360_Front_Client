import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { ICON_NAMES } from './types/icons';

const slugSchema = z
  .string()
  .min(2)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug debe usar minúsculas y guiones');

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe usar formato ISO YYYY-MM-DD');

const seoSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  indexable: z.boolean().default(true),
});

const methodologyStepSchema = z.object({
  number: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(10),
});

const faqItemSchema = z.object({
  question: z.string().min(10),
  answer: z.string().min(20),
});

const baseContentFields = {
  slug: slugSchema,
  title: z.string().min(3),
  summary: z.string().min(15),
  description: z.string().min(25),
  status: z.enum(['draft', 'published']),
  publishedAt: isoDateSchema.optional(),
  order: z.number().int().positive(),
  seo: seoSchema,
};

const services = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/services' }),
  schema: z.object({
    ...baseContentFields,
    category: z.string().min(2),
    icon: z.enum(ICON_NAMES),
    featured: z.boolean().default(true),
    routeStatus: z.enum(['implemented', 'planned']).default('planned'),
    highlights: z.array(z.string().min(5)).min(2),
    businessNeed: z.string().min(20),
    independenceNotice: z.string().min(20).optional(),
    scope: z.array(z.string().min(5)).min(2),
    benefits: z.array(z.string().min(8)).min(3),
    methodologySteps: z.array(methodologyStepSchema).length(4),
    deliverables: z.array(z.string().min(5)).min(2),
    regulatoryFramework: z.array(z.string().min(5)).min(1),
    verifiableSupport: z.string().min(20),
    faqs: z.array(faqItemSchema).min(2),
    relatedSectorSlugs: z.array(slugSchema).min(1),
    relatedServiceSlugs: z.array(slugSchema).min(1),
  }),
});

const sectors = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/sectors' }),
  schema: z.object({
    ...baseContentFields,
    icon: z.enum(ICON_NAMES),
    segmentScale: z.enum(['mype-pyme', 'mediana-grande', 'multisegmento']),
    needs: z.array(z.string().min(8)).min(2),
    challenges: z.array(z.string().min(8)).min(2),
    applicableServiceSlugs: z.array(slugSchema).min(1),
    ctaSubject: z.string().min(10),
    plannedAssetKey: z.string().min(3),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    ...baseContentFields,
    category: z.string().min(2),
    tags: z.array(z.string().min(2)).default([]),
    readingTimeMinutes: z.number().int().positive().optional(),
    authorRole: z.string().min(3).optional(),
    relatedArticleSlugs: z.array(slugSchema).default([]),
  }),
});

export const collections = {
  services,
  sectors,
  blog,
};

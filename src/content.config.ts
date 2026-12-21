import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: z.string().optional(),
      description: z.string(),
      seoDescription: z.string().optional(),
      category: z.enum(['Publications', 'News', 'Commentary']),
      date: z.coerce.date(),
      author: z.string().default('Lex Mundus & Cencla'),
      image: image().optional(),
      imageAlt: z.string().default(''),
      featured: z.boolean().default(false),
      originalUrl: z.string().url().optional(),
    }),
});

const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string(),
      credentials: z.array(z.string()).default([]),
      group: z.enum(['lawyers', 'consultants']),
      order: z.number().default(99),
      featured: z.boolean().default(false),
      portrait: image().optional(),
      focus: z.array(z.string()).default([]),
      relatedInsights: z.array(z.string()).default([]),
      relatedExpertise: z.array(z.string()).default([]),
    }),
});

const expertise = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/expertise' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string(),
    kicker: z.string(),
    summary: z.string(),
    seoDescription: z.string().optional(),
    category: z.enum(['Trade & Security', 'Disputes & Risk', 'Business & Property', 'People & Society']),
    order: z.number().default(99),
    featured: z.boolean().default(false),
    clients: z.array(z.string()).default([]),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      summary: z.string(),
      seoDescription: z.string().optional(),
      startDate: z.coerce.date(),
      endDate: z.coerce.date().optional(),
      dateDisplay: z.string(),
      format: z.string(),
      fee: z.string().optional(),
      status: z.enum(['Upcoming', 'Past']),
      image: image().optional(),
      partner: z.string().optional(),
      registrationUrl: z.string().url().optional(),
      enquiries: z.array(z.string()).default([]),
      relatedInsights: z.array(z.string()).default([]),
    }),
});

export const collections = { insights, people, expertise, events };

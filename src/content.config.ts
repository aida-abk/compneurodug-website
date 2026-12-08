import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { eventsFeedLoader } from './lib/events-feed';

// One Markdown file per entry. Co-leaders edit these files, not components.
// Entries with `draft: true` show in `npm run dev` only, never on the live site.

const eventSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  location: z.string(),
  type: z.enum(['talk', 'advising', 'study', 'journal-club', 'social', 'workshop', 'other']),
  summary: z.string(),
  // Sign-up form (Google Form etc.). Shows an RSVP button.
  rsvp: z.url().optional(),
  // External page for the event, if any.
  link: z.url().optional(),
  // Details not final yet: shows a "Tentative" label.
  tentative: z.boolean().default(false),
  // For events that run as several slots (e.g. advising hours). When set,
  // `date` is the first session's start and `endDate` the last one's end.
  sessions: z
    .array(
      z.object({
        start: z.coerce.date(),
        end: z.coerce.date(),
        location: z.string(),
        // Shown on that session, e.g. the host's email.
        contact: z.email().optional(),
      }),
    )
    .optional(),
  draft: z.boolean().default(false),
});

// Events come from two places with the same shape: Markdown files, and the
// Google Form (via the Apps Script feed). src/lib/events.ts merges them.
const events = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/events' }),
  // Markdown events can also carry a poster image (shown on the event page).
  schema: ({ image }) =>
    eventSchema.extend({
      poster: image().optional(),
      posterAlt: z.string().optional(),
    }),
});

const formEvents = defineCollection({
  loader: eventsFeedLoader(),
  schema: eventSchema,
});

const members = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/members' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string(),
      // Lower numbers appear first on the Team page.
      order: z.number().int(),
      photo: image().optional(),
      photoAlt: z.string().optional(),
      email: z.email().optional(),
      pronouns: z.string().optional(),
      concentration: z.string().optional(),
      year: z.number().int().optional(),
      // Former board members: listed under Alumni on the Board page, without email.
      alumni: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

const resources = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/resources' }),
  schema: z.object({
  title: z.string(),
    category: z.enum(['concentration', 'advising', 'courses', 'research', 'reading']),
    // A few words, shown on one line next to the title.
    summary: z.string(),
    url: z.url().optional(),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

// Long-form how-to pages, rendered at /resources/<file-name>.
const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: z.object({
  title: z.string(),
    summary: z.string(),
    order: z.number().int().default(0),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { events, formEvents, members, resources, guides };

import { defineCollection } from 'astro:content';
import { glob, file, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { booksFile } from './lib/books-file';
import { figureNames } from './lib/figures';
import { iconNames } from './lib/icons';

/* Markdown collections: one file = one entry ------------------------------ */

/** Writing tags, in the order of the filter pills on /writing/ (src/lib/posts.ts re-exports it as TAGS). */
export const WRITING_TAGS = ['llm', 'engineering', 'notes', 'essays'] as const;

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/[^_]*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.enum(WRITING_TAGS)).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

/* YAML collections: one file = a list of entries --------------------------- */

/**
 * Astro stores entries sorted by id, which loses the order of a YAML list. Lists are newest first
 * by their position in the file (SPEC §4), so this wraps file() and records each entry's position
 * as `order`. Read in file order with `.sort((a, b) => a.data.order - b.data.order)`.
 *
 * file() only logs a repeated id, a missing id or a YAML mistake, and leaves the entry (or the whole file) out.
 * A build stops there instead, so nothing disappears from the live site unnoticed. `npm run dev` keeps running.
 */
function ordered(path: string): Loader {
  const inner = file(path);
  return {
    name: 'ordered-file-loader',
    load: (context) => {
      let position = 0;
      const ids = new Set<string>();
      const building = !context.watcher;
      const stop = (message: string): never => {
        throw new Error(message);
      };
      return inner.load({
        ...context,
        logger: building ? Object.assign(Object.create(context.logger), { error: stop }) : context.logger,
        parseData: (props) => {
          if (building && ids.has(props.id)) stop(`${path}: two entries have the id "${props.id}". Give each entry its own id.`);
          ids.add(props.id);
          return context.parseData({ ...props, data: { ...props.data, order: position++ } });
        },
      });
    },
  };
}

/** Text fields may use the small markup of src/lib/inline.ts: **bold**, [link](/research/), {keep together}. */
const link = z.object({ label: z.string(), href: z.string() });
const order = z.number(); // set by ordered(): position in the YAML file, not written by hand

/** Experience and Education: one step of the timeline (a job, a role, a degree), newest first within its section. */
const step = z.object({
  id: z.string(),
  years: z.string(), // the line beside the dot, e.g. "2025 – 2026"
  when: z.array(z.string()).min(1), // under it, e.g. ["September to February,", "part-time"]
  current: z.boolean().default(false), // filled dot, accent years
  title: z.string(),
  org: z.object({ name: z.string(), url: z.url().optional(), icon: z.enum(iconNames), place: z.string() }),
  summary: z.string().optional(),
  points: z.array(z.string()).default([]),
  links: z.array(link).default([]),
  certificate: z.string().optional(), // id in certifications.yaml: adds "See the certificate" after the summary
  order,
});
const experience = defineCollection({
  loader: ordered('src/content/experience/experience.yaml'),
  schema: step.extend({ section: z.enum(['research', 'engineering']) }),
});
const education = defineCollection({ loader: ordered('src/content/education/education.yaml'), schema: step });

/** Experience "Skills and tools": one row per entry. */
const skills = defineCollection({
  loader: ordered('src/content/experience/skills.yaml'),
  schema: z.object({ id: z.string(), area: z.string(), text: z.string(), order }),
});

/**
 * Honours, certificates, hackathons. `group` places an entry on Education (leave it out to show it on Home only);
 * `home` adds it to the Honours list on Home, with its own shorter wording. Home shows the first five, the rest
 * open under "More honours".
 */
const honours = defineCollection({
  loader: ordered('src/content/education/honours.yaml'),
  schema: z.object({
    id: z.string(),
    group: z.enum(['scholarship', 'award', 'certificate', 'activity']).optional(),
    icon: z.enum(iconNames),
    title: z.string(),
    lines: z.array(z.string()).default([]),
    href: z.string().optional(), // the title links to it
    certificate: z.string().optional(), // id in certifications.yaml: adds "See the certificate"
    photo: z.string().optional(), // the same for a photo: adds "See the photo", also on Home
    home: z.object({ position: z.number(), title: z.string().optional(), line: z.string() }).optional(),
    order,
  }),
});

/** Certificate images and photos, opened in a pop-up from Education, Experience and Home. */
const certifications = defineCollection({
  loader: ordered('src/content/education/certifications.yaml'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      title: z.string(),
      issuer: z.string(),
      date: z.string(), // shown as written, e.g. "December 2024"
      image: image(), // path relative to the YAML file, e.g. ../../assets/certificates/<file>.jpg
      alt: z.string(), // describes the image
      source: link.optional(), // where a photo comes from, at the end of its caption
      order,
    }),
});

/** Projects page, in page order. `home` also shows the project among the selected ones on Home. */
const projects = defineCollection({
  loader: ordered('src/content/projects/projects.yaml'),
  schema: z.object({
    id: z.string(),
    section: z.enum(['top', 'ai', 'software']),
    title: z.string(),
    href: z.url(), // the title links to it
    meta: z.string().optional(), // e.g. "2024, team of three"
    figure: z.enum(figureNames).optional(), // drawing on top projects
    text: z.string().optional(), // one or two lines, on every card but the top ones
    points: z.array(z.string()).default([]), // top projects
    tags: z.array(z.string()).default([]), // top projects: what it is about
    tools: z.array(z.string()).default([]), // top projects: what it is built with
    links: z.array(link).default([]), // without links, the title carries the arrow
    more: z.boolean().default(false), // behind "Show N more"
    small: z.boolean().default(false), // only a name in the "Smaller ones" row
    home: z.string().optional(), // text for the Home card
    order,
  }),
});

const publications = defineCollection({
  loader: ordered('src/content/research/publications.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    href: z.url(),
    authors: z.array(z.string()), // the owner's name is set in bold (src/lib/authors.ts)
    venue: z.string(),
    note: z.string().optional(), // tag beside the venue on Research, e.g. "First author"
    home: z.string(), // the finding, on Home
    text: z.string(), // the finding, on Research
    thumb: z.enum(figureNames).optional(), // drawing on Home
    figure: z.enum(figureNames).optional(), // drawing on Research
    links: z.array(link).default([]),
    bibtex: z.string().optional(),
    order,
  }),
});

/** Current research, on Home (`home`) and Research (`text`). */
const research = defineCollection({
  loader: ordered('src/content/research/research.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    figure: z.enum(figureNames).optional(), // a new topic can start without a drawing
    homeMeta: z.string(),
    home: z.string(),
    meta: z.string(),
    text: z.string(),
    order,
  }),
});
const otherResearch = defineCollection({
  loader: ordered('src/content/research/other-research.yaml'),
  schema: z.object({ id: z.string(), title: z.string(), meta: z.string(), text: z.string(), order }),
});
const interests = defineCollection({
  loader: ordered('src/content/research/interests.yaml'),
  schema: z.object({ id: z.string(), icon: z.enum(iconNames), title: z.string(), text: z.string(), order }),
});
const people = defineCollection({
  loader: ordered('src/content/research/people.yaml'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    initials: z.string().max(3), // in the round avatar
    href: z.url(),
    role: z.string(), // e.g. "Co-author"
    affiliation: z.string(),
    advisor: z.boolean().default(false), // darker avatar
    order,
  }),
});

/** Home "News": short dated lines, newest first. The first six show, the rest open under "Earlier news". */
const news = defineCollection({
  loader: ordered('src/content/home/news.yaml'),
  schema: z.object({ id: z.string(), date: z.string(), text: z.string(), order }), // date as written, e.g. "Jul 2026"
});

/* The reading list: one Excel file, one row per book ---------------------- */

const reading = defineCollection({
  loader: booksFile('src/content/reading/books.xlsx'),
  schema: ({ image }) => z.object({
    title: z.string(),
    author: z.string().optional(),
    status: z.enum(['read', 'in-progress', 'wish-list']),
    type: z.string().optional(), // Fiction, Non-fiction …: decides the group of a genre src/lib/genres.ts does not know
    genre: z.string().optional(), // one or more, separated by commas: the book is listed under each
    translated: z.boolean(), // from another language: also listed under Translations
    translator: z.string().optional(),
    link: z.url().optional(),
    cover: image().optional(), // the loader makes a path of the file name
    notes: z.string().optional(), // may use the small markup too
    order, // row in the sheet: the page has the same order
  }),
});

export const collections = {
  writing, reading, experience, education, skills, honours, certifications, projects, publications, research, otherResearch, interests, people, news,
};

import { getCollection, type CollectionEntry } from 'astro:content';
import { groupNames, inOrder, placeOf } from './genres';

type Data = CollectionEntry<'reading'>['data'];
export interface Filter {
  id: string; // of its radio button; the rows it shows carry the same class
  label: string;
  count: number;
}
export interface Book {
  title: string;
  author?: string;
  link?: { href: string; site: string };
  notes: string[]; // one string per line
  filters: string[]; // ids of the filters that show it
}

/** reading.css has one line per genre filter, up to this many. */
const MAX_GENRES = 30;

/** "https://www.rokomari.com/book/8332" → "Rokomari", "https://en.wikipedia.org/…" → "Wikipedia" */
function siteName(href: string): string {
  const parts = new URL(href).hostname.split('.');
  if (parts.length > 1) parts.pop();
  while (parts.length > 1 && parts.at(-1)!.length <= 3) parts.pop(); // the "co" of co.uk
  const name = parts.at(-1)!;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Books with notes first, then the last rows of the sheet first, so a new book goes to the end of the file and to the top of the page. */
const byNotes = (a: Data, b: Data) => Number(!!b.notes) - Number(!!a.notes) || b.order - a.order;

/**
 * The whole reading page: the filters with their counts, and the books in page order. Filters without a book are left out.
 * Text is shown as it is in the file: [square brackets] mean nothing here, unlike in the YAML and Markdown content.
 */
export async function getShelf() {
  const all = (await getCollection('reading')).map((entry) => entry.data).sort(byNotes);
  const read = all.filter((book) => book.status === 'read');
  const filtersOf = new Map<Data, string[]>(all.map((book) => [book, [`rd-${book.status}`]]));
  const filter = (id: string, label: string, books: Data[]): Filter => {
    for (const book of books) filtersOf.get(book)?.push(id);
    return { id, label, count: books.length };
  };

  let genres = 0;
  const groups = groupNames.map((group, g) => {
    const books = read.filter((book) => placeOf(book).group === group);
    const labels = inOrder(group, books.flatMap((book) => placeOf(book).genre ?? []));
    const inGenre = (label: string) => books.filter((book) => placeOf(book).genre?.toLowerCase() === label.toLowerCase());
    return { ...filter(`rd-group-${g}`, group, books), genres: labels.map((label) => filter(`rd-genre-${genres++}`, label, inGenre(label))) };
  });
  // Not a genre: a translated novel is listed under Novels too.
  groups.push({ ...filter('rd-translated', 'Translations', read.filter((book) => book.translated)), genres: [] });
  if (genres > MAX_GENRES) throw new Error(`The reading list has ${genres} genres. Add their lines to src/styles/pages/reading.css and raise MAX_GENRES in src/lib/reading.ts.`);

  const statuses: Filter[] = [
    { id: 'rd-read', label: 'Read', count: read.length },
    { id: 'rd-in-progress', label: 'In progress', count: all.filter((book) => book.status === 'in-progress').length },
    { id: 'rd-wish-list', label: 'Wish list', count: all.filter((book) => book.status === 'wish-list').length },
  ].filter(({ count }) => count > 0);

  const books = [...read, ...all.filter((book) => book.status !== 'read')].map((book): Book => ({
    title: book.title,
    author: book.author,
    link: book.link ? { href: book.link, site: siteName(book.link) } : undefined,
    notes: book.notes?.split(/\s*\n\s*/) ?? [],
    filters: filtersOf.get(book) ?? [],
  }));
  return { statuses, groups: groups.filter(({ count }) => count > 0), books };
}

/** `lang` for a title, an author or notes: "bn" when the text has Bangla letters (font and screen readers). */
export const langOf = (s: string): 'bn' | undefined => (/[\u0980-\u09ff]/.test(s) ? 'bn' : undefined);

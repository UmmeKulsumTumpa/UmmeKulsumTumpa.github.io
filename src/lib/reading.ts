import { getCollection, type CollectionEntry } from 'astro:content';
import { groupNames, inOrder, placesOf } from './genres';

type Data = CollectionEntry<'reading'>['data'];
export interface Filter {
  id: string; // of its radio button; the rows it shows carry the same class
  label: string;
  count: number;
}
export interface Book {
  title: string;
  cover?: Data['cover'];
  author?: string;
  translator?: string;
  link?: { href: string; site: string };
  notes: string[]; // one string per line
  filters: string[]; // ids of the filters that show it
}

/** reading.css has one line per genre filter, up to this many. */
const MAX_GENRES = 30;

/** Sites whose address does not say their name. */
const SITE_NAMES: Record<string, string> = { bskbd: 'Bishwo Shahitto Kendro' };

/** "https://www.rokomari.com/book/8332" → "Rokomari", "https://en.wikipedia.org/…" → "Wikipedia" */
function siteName(href: string): string {
  const parts = new URL(href).hostname.split('.');
  if (parts.length > 1) parts.pop();
  while (parts.length > 1 && parts.at(-1)!.length <= 3) parts.pop(); // the "co" of co.uk
  const name = parts.at(-1)!;
  return SITE_NAMES[name] ?? name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * The whole reading page: the filters with their counts, and the books in the order of the sheet. Genres without a book are left out.
 * Text is shown as it is in the file: [square brackets] mean nothing here, unlike in the YAML and Markdown content.
 */
export async function getShelf() {
  const all = (await getCollection('reading')).map((entry) => entry.data).sort((a, b) => a.order - b.order);
  const read = all.filter((book) => book.status === 'read');
  const filtersOf = new Map<Data, string[]>(all.map((book) => [book, [`rd-${book.status}`]]));
  const filter = (id: string, label: string, books: Data[]): Filter => {
    for (const book of books) filtersOf.get(book)?.push(id);
    return { id, label, count: books.length };
  };

  let genres = 0;
  const groups = groupNames.map((group, g) => {
    const genresOf = (book: Data) => placesOf(book).flatMap((place) => (place.group === group ? place.genre ?? '' : [])); // '' is none
    const books = read.filter((book) => genresOf(book).length > 0);
    const labels = inOrder(group, books.flatMap(genresOf).filter(Boolean));
    const inGenre = (label: string) => books.filter((book) => genresOf(book).some((genre) => genre.toLowerCase() === label.toLowerCase()));
    return { ...filter(`rd-group-${g}`, group, books), genres: labels.map((label) => filter(`rd-genre-${genres++}`, label, inGenre(label))) };
  });
  // Not a genre: a translated novel is listed under Novels too.
  groups.push({ ...filter('rd-translated', 'Translations', read.filter((book) => book.translated)), genres: [] });
  if (genres > MAX_GENRES) throw new Error(`The reading list has ${genres} genres. Add their lines to src/styles/pages/reading.css and raise MAX_GENRES in src/lib/reading.ts.`);

  const statuses: Filter[] = [
    { id: 'rd-read', label: 'Read', count: read.length },
    { id: 'rd-in-progress', label: 'In progress', count: all.filter((book) => book.status === 'in-progress').length },
    { id: 'rd-wish-list', label: 'Wish list', count: all.filter((book) => book.status === 'wish-list').length },
  ]; // always all three, also when one is still empty

  const books = [...read, ...all.filter((book) => book.status !== 'read')].map((book): Book => ({
    title: book.title,
    cover: book.cover,
    author: book.author,
    translator: book.translator,
    link: book.link ? { href: book.link, site: siteName(book.link) } : undefined,
    notes: book.notes?.split(/\s*\n\s*/) ?? [],
    filters: filtersOf.get(book) ?? [],
  }));
  return { statuses, groups: groups.filter(({ count }) => count > 0), books };
}

/** First letter of a title with its vowel sign ("দী"), for the tile of a book without a cover. */
export const firstLetter = (title: string): string => [...new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(title)][0]?.segment ?? '';

/** `lang` for a title, an author or notes: "bn" when the text has Bangla letters (font and screen readers). */
export const langOf = (s: string): 'bn' | undefined => (/[\u0980-\u09ff]/.test(s) ? 'bn' : undefined);

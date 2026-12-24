import { getCollection, type CollectionEntry } from 'astro:content';
import { clean, keep, visible } from './placeholder';

type Data = CollectionEntry<'reading'>['data'];
export interface Filter {
  id: string; // of its radio button; rows carry the same class
  label: string;
  count: number;
}
export interface Book {
  title: string;
  author?: string;
  link?: { href: string; site: string };
  notes?: string;
  filters: string[]; // ids of the filters that show it
}

/**
 * Genres in the owner's order, each with the names from the Excel file it covers. Not by count: the first ones are
 * those she wants to show. A genre that is missing here comes last in its group (by the book's Type) under its own name.
 */
const GENRES: { group: string; genres: [label: string, ...names: string[]][] }[] = [
  {
    group: 'Non-fiction',
    genres: [
      ['Self-improvement', 'Self-improvement', 'Self-help'],
      ['Islam', 'Islam'],
      ['Science', 'Science'],
      ['History', 'History'],
      ['Geography', 'Geography'],
      ['Philosophy', 'Philosophy'],
      ['Psychology', 'Psychology'],
      ['Technology', 'Technology'],
      ['Biography and memoir', 'Biography', 'Memoir'],
      ['Essays', 'Essays'],
      ['Religion', 'Religion'],
      ['Travel', 'Travel'],
    ],
  },
  {
    group: 'Fiction',
    genres: [
      ['Science fiction', 'Science fiction'],
      ['Adventure', 'Adventure', 'Detective'],
      ['Novels', 'Novel', 'Historical fiction'],
      ['Short stories', 'Short stories'],
      ['Humour', 'Humour'],
      ['Folk tales and myth', 'Fairy and folk tales', 'Myth and epic'],
      ['Poetry and drama', 'Poetry', 'Drama'],
    ],
  },
];
/** reading.css has one line per genre filter, up to this many. */
const MAX_GENRES = 30;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "https://www.rokomari.com/book/8332" → "Rokomari" */
function siteName(href: string): string {
  const name = new URL(href).hostname.replace(/^www\./, '').split('.')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Books with notes first, then the last rows of the sheet first, so a new book goes to the end of the file and to the top of the page. */
const byNotes = (a: Data, b: Data) => Number(visible(b.notes)) - Number(visible(a.notes)) || b.order - a.order;

/** The whole reading page: the filters with their counts, and the books in page order. Filters without a book are left out. */
export async function getShelf() {
  const all = keep((await getCollection('reading')).map((entry) => entry.data), (book) => book.title).sort(byNotes);
  const read = all.filter((book) => book.status === 'read');

  const groupOf = (book: Data): number => {
    const known = GENRES.findIndex(({ genres }) => genres.some(([, ...names]) => names.some((name) => same(name, book.genre ?? ''))));
    if (known >= 0) return known;
    if (!book.type && !book.genre) return -1; // only in the list of all read books
    if (!book.type) throw new Error(`src/content/books.xlsx, row ${book.order} (${book.title}): "${book.genre}" is a new genre, so fill in the Type too: Fiction or Non-fiction`);
    return same(book.type ?? '', 'Non-fiction') ? 0 : 1;
  };

  const filtersOf = new Map<Data, string[]>(all.map((book) => [book, [`rd-${book.status}`]]));
  let next = 0;
  const groups = GENRES.map(({ group, genres }, g) => {
    const books = read.filter((book) => groupOf(book) === g);
    const id = `rd-group-${g}`;
    for (const book of books) filtersOf.get(book)?.push(id);

    const names = genres.flatMap(([, ...own]) => own);
    const extra = [...new Set(books.flatMap((book) => (book.genre && !names.some((name) => same(name, book.genre!)) ? [book.genre] : [])))];
    const list = [...genres, ...extra.map((name) => [name, name] as [string, string])].flatMap(([label, ...own]): Filter[] => {
      const inGenre = books.filter((book) => own.some((name) => same(name, book.genre ?? '')));
      if (!inGenre.length) return [];
      const genreId = `rd-genre-${next++}`;
      for (const book of inGenre) filtersOf.get(book)?.push(genreId);
      return [{ id: genreId, label, count: inGenre.length }];
    });
    return { id, label: group, count: books.length, genres: list };
  }).filter(({ count }) => count > 0);
  if (next > MAX_GENRES) throw new Error(`The reading list has ${next} genres. Add their lines to src/styles/pages/reading.css and raise MAX_GENRES in src/lib/reading.ts.`);

  const statuses: Filter[] = [
    { id: 'rd-read', label: 'Read', count: read.length },
    { id: 'rd-in-progress', label: 'In progress', count: all.filter((book) => book.status === 'in-progress').length },
    { id: 'rd-wish-list', label: 'Wish list', count: all.filter((book) => book.status === 'wish-list').length },
  ].filter(({ count }) => count > 0);

  const books = [...read, ...all.filter((book) => book.status !== 'read')].map((book): Book => ({
    title: clean(book.title),
    author: visible(book.author) ? clean(book.author) : undefined,
    link: book.link ? { href: book.link, site: siteName(book.link) } : undefined,
    notes: visible(book.notes) ? book.notes : undefined,
    filters: filtersOf.get(book) ?? [],
  }));
  return { statuses, groups, books };
}

/** `lang` for a title, an author or notes: "bn" when the text has Bangla letters (font, line height, screen readers). */
export const langOf = (s: string): 'bn' | undefined => (/[\u0980-\u09ff]/.test(s) ? 'bn' : undefined);

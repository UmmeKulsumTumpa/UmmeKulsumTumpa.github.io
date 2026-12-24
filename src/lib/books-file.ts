import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';
import { readSheet } from 'read-excel-file/node';
import { placesOf } from './genres';

/** Columns of the "Books" sheet, found by their header. "(optional)" after a header and any other column are ignored. */
const COLUMNS = { title: 'Title', author: 'Author', status: 'Status', type: 'Type', genre: 'Genre', translated: 'Translated', translator: 'Translator', notes: 'My notes', link: 'Link', cover: 'Cover' } as const;
type Column = keyof typeof COLUMNS;
const COVERS = 'src/assets/covers/'; // the Cover column holds a file name in this folder
const STATUSES: Record<string, string> = { read: 'read', 'in progress': 'in-progress', 'wish list': 'wish-list' };

const text = (cell: unknown): string => (cell === null || cell === undefined ? '' : String(cell).trim()); // a title can be a number: 1984
const oneLine = (s: string): string => s.replace(/\s+/g, ' ');
const plain = (s: string): string => oneLine(s.normalize('NFC').toLowerCase()).trim();

/**
 * The reading list, one Excel file with one row per book (SPEC §4). Only Title and Status must be filled in.
 * A mistake stops the build and names its row, so no book disappears from the live site unnoticed.
 * `npm run dev` shows the message, keeps the last good list and reads the file again when it is saved.
 */
export function booksFile(path: string): Loader {
  return {
    name: 'books-file-loader',
    load: async ({ config, logger, parseData, store, watcher }) => {
      const file = fileURLToPath(new URL(path, config.root));

      const update = async () => {
        const [head = [], ...rows] = await readSheet(file, 'Books');
        const headers = head.map((cell) => plain(text(cell).replace(/\(.*\)/, '')));
        const at = (column: Column) => headers.indexOf(COLUMNS[column].toLowerCase());
        const missing = (Object.keys(COLUMNS) as Column[]).filter((column) => at(column) < 0).map((column) => `"${COLUMNS[column]}"`);
        if (missing.length) throw new Error(`${path}, sheet "Books": the first row has no ${missing.join(', ')}. Every column must be there, also when it is empty`);

        const wrong: string[] = [];
        const seen = new Map<string, number>();
        const books: Record<string, unknown>[] = [];
        for (const [i, cells] of rows.entries()) {
          const row = i + 2; // as Excel counts: row 1 is the header
          const get = (column: Column) => text(cells[at(column)]) || undefined;
          const line = (column: Column) => { const value = get(column); return value && oneLine(value); };
          const book = { title: line('title'), author: line('author'), type: line('type'), genre: line('genre'), translator: line('translator'), notes: get('notes'), link: get('link'), cover: get('cover') };
          const status = line('status');
          const translated = plain(line('translated') ?? '');
          if (!status && !translated && Object.values(book).every((value) => !value)) continue; // an empty row
          const name = book.title ? `row ${row} (${book.title})` : `row ${row}`;

          for (const column of Object.keys(COLUMNS) as Column[])
            if (cells[at(column)] instanceof Date) wrong.push(`row ${row}: Excel made a date of the ${COLUMNS[column]}. Format the cell as Text and type it again`);
          if (!book.title) wrong.push(`${name}: the title is missing`);
          if (!STATUSES[plain(status ?? '')]) wrong.push(`${name}: the status is ${status ? `"${status}"` : 'empty'}, it must be Read, In progress or Wish list`);
          if (book.link && !(/^https?:\/\//i.test(book.link) && URL.canParse(book.link))) wrong.push(`${name}: the link "${book.link}" is not a full address (https://…)`);
          if (book.cover && !existsSync(fileURLToPath(new URL(COVERS + book.cover, config.root)))) wrong.push(`${name}: there is no picture ${COVERS}${book.cover}`);
          if (!['', 'yes', 'no'].includes(translated)) wrong.push(`${name}: Translated is "${translated}", it must be yes, no or empty`);
          for (const place of placesOf(book))
            if (place.genre && !place.group) wrong.push(`${name}: "${place.genre}" is a new genre, so its Type must be Fiction or Non-fiction`);
          const key = plain(`${book.title} | ${book.author ?? ''}`);
          if (book.title && seen.has(key)) wrong.push(`${name}: this book is already in row ${seen.get(key)}`);
          seen.set(key, row);
          books.push({ ...book, cover: book.cover && `/${COVERS}${book.cover}`, translated: translated === 'yes' || !!book.translator, status: STATUSES[plain(status ?? '')], order: row });
        }
        if (wrong.length) throw new Error(`${path}, sheet "Books":\n  ${wrong.join('\n  ')}`);

        const entries = await Promise.all(books.map(async (data) => ({ id: `row-${data.order}`, data: await parseData({ id: `row-${data.order}`, data, filePath: path }), filePath: path })));
        store.clear();
        for (const entry of entries) store.set(entry);
      };

      if (!watcher) return update();
      const attempt = () => update().catch((error: Error) => logger.error(error.message));
      await attempt();
      watcher.add(file);
      watcher.on('change', (changed) => { if (changed === file) void attempt(); });
    },
  };
}

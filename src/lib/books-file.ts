import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';
import { readSheet } from 'read-excel-file/node';

/** Columns of the "Books" sheet, found by their header. "(optional)" after a header and any other column are ignored. */
const COLUMNS = { title: 'title', author: 'author', status: 'status', type: 'type', genre: 'genre', notes: 'my notes', link: 'link' } as const;
type Column = keyof typeof COLUMNS;
const STATUSES: Record<string, string> = { read: 'read', 'in progress': 'in-progress', 'wish list': 'wish-list' };

const text = (cell: unknown): string => (cell === null || cell === undefined ? '' : String(cell).trim()); // a title can be a number: 1984
const plain = (s: string): string => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

/**
 * The reading list, one Excel file with one row per book (SPEC §4). Only Title and Status are required.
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
        const headers = head.map((cell) => plain(text(cell).replace(/\(.*\)/, '').trim()));
        const at = (column: Column) => headers.indexOf(COLUMNS[column]);
        for (const column of ['title', 'status'] as const) if (at(column) < 0) throw new Error(`${path}, sheet "Books": the first row has no "${COLUMNS[column]}" column`);

        const wrong: string[] = [];
        const seen = new Map<string, number>();
        const books: Record<string, unknown>[] = [];
        for (const [i, cells] of rows.entries()) {
          const row = i + 2; // as Excel counts: row 1 is the header
          const get = (column: Column) => text(cells[at(column)]) || undefined;
          const book = { title: get('title'), author: get('author'), type: get('type'), genre: get('genre'), notes: get('notes'), link: get('link') };
          const status = get('status');
          if (!status && Object.values(book).every((value) => !value)) continue; // an empty row
          const name = book.title ? `row ${row} (${book.title})` : `row ${row}`;

          if (!book.title) wrong.push(`${name}: the title is missing`);
          if (!STATUSES[plain(status ?? '')]) wrong.push(`${name}: the status is ${status ? `"${status}"` : 'empty'}, it must be Read, In progress or Wish list`);
          if (book.link && !URL.canParse(book.link)) wrong.push(`${name}: the link "${book.link}" is not a full address (https://…)`);
          const key = plain(`${book.title} | ${book.author ?? ''}`);
          if (book.title && seen.has(key)) wrong.push(`${name}: this book is already in row ${seen.get(key)}`);
          seen.set(key, row);
          books.push({ ...book, status: STATUSES[plain(status ?? '')], order: row });
        }
        if (wrong.length) throw new Error(`${path}, sheet "Books":\n  ${wrong.join('\n  ')}`);

        const entries = await Promise.all(books.map(async (data) => ({ id: `row-${data.order}`, data: await parseData({ id: `row-${data.order}`, data }) })));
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

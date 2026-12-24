/**
 * Genres of the reading list in the owner's order, each with the names from the Excel file it covers. Not by count: the
 * first ones are those she wants to show. A new name comes last in its group, which the book's Type decides.
 */
const GROUPS: { group: string; genres: [label: string, ...names: string[]][] }[] = [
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
      ['Education', 'Education'],
      ['Linguistics', 'Linguistics'],
      ['Agriculture', 'Agriculture'],
      ['Biography and memoir', 'Biography', 'Memoir'],
      ['Essays', 'Essays'],
      ['Religion', 'Religion'],
      ['Travel', 'Travel'],
    ],
  },
  {
    group: 'Fiction',
    genres: [
      ['Sci-fi', 'Science fiction', 'Sci-fi'],
      ['Crime thriller', 'Crime thriller', 'Thriller', 'Crime'],
      ['Detective', 'Detective'],
      ['Horror', 'Horror'],
      ['Adventure', 'Adventure'],
      ['Novels', 'Novel'],
      ['Historical fiction', 'Historical fiction'],
      ['Short stories', 'Short stories'],
      ['Humour', 'Humour'],
      ['Folk tales and myth', 'Fairy and folk tales', 'Myth and epic'],
      ['Poetry and drama', 'Poetry', 'Drama'],
    ],
  },
];
export const groupNames = GROUPS.map(({ group }) => group);

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

interface Place { group?: string; genre?: string }

/**
 * Where a book is listed: one place for each genre in its Genre cell ("Science fiction, Novel"), as the page names it.
 * The Type decides the group of a genre that is not in the list above, and of a book without a genre ("Other" is none).
 * A place without a group: the book is only in the list of all read books, or, with a genre, the Type is missing.
 */
export function placesOf({ genre = '', type = '' }: { genre?: string; type?: string }): Place[] {
  const byType = groupNames.find((name) => same(name.replace('-', ''), type.replace(/[-\s]/g, '')));
  const names = genre.split(/[,;]/).map((name) => name.trim()).filter((name) => name && !same(name, 'Other'));
  if (!names.length) return [{ group: byType }];
  return names.map((name) => {
    for (const { group, genres } of GROUPS) {
      const known = genres.find(([, ...own]) => own.some((n) => same(n, name)));
      if (known) return { group, genre: known[0] };
    }
    return { group: byType, genre: name };
  });
}

/** Labels of a group in page order: the ones above, then new genres in the order they are met. */
export function inOrder(group: string, labels: string[]): string[] {
  const known = GROUPS.find((g) => g.group === group)?.genres.map(([label]) => label) ?? [];
  const unique = labels.filter((label, i) => labels.findIndex((other) => same(other, label)) === i);
  return [...known.filter((label) => unique.includes(label)), ...unique.filter((label) => !known.includes(label))];
}

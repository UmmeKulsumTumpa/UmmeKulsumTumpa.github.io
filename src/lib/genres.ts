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
      ['Adventure', 'Adventure', 'Detective'],
      ['Novels', 'Novel', 'Historical fiction'],
      ['Short stories', 'Short stories'],
      ['Humour', 'Humour'],
      ['Folk tales and myth', 'Fairy and folk tales', 'Myth and epic'],
      ['Poetry and drama', 'Poetry', 'Drama'],
    ],
  },
];
export const groupNames = GROUPS.map(({ group }) => group);

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The group of a book (undefined: only in the list of all read books) and its genre as the page shows it. "Other" is no genre. */
export function placeOf({ genre, type }: { genre?: string; type?: string }): { group?: string; genre?: string } {
  for (const { group, genres } of GROUPS) {
    const known = genres.find(([, ...names]) => names.some((name) => same(name, genre ?? '')));
    if (known) return { group, genre: known[0] };
  }
  const group = groupNames.find((name) => same(name.replace('-', ''), (type ?? '').replace(/[-\s]/g, '')));
  return { group, genre: genre && !same(genre, 'Other') ? genre : undefined };
}

/** Labels of a group in page order: the ones above, then new genres in the order they are met. */
export function inOrder(group: string, labels: string[]): string[] {
  const known = GROUPS.find((g) => g.group === group)?.genres.map(([label]) => label) ?? [];
  const unique = labels.filter((label, i) => labels.findIndex((other) => same(other, label)) === i);
  return [...known.filter((label) => unique.includes(label)), ...unique.filter((label) => !known.includes(label))];
}

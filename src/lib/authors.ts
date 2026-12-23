import { site } from '../data/site';

// The owner's name in full, and as papers print it: initials, then the family name ("U. K. Tumpa").
const names = site.name.split(' ');
const OWNER = [site.name, [...names.slice(0, -1).map((name) => `${name[0]}.`), names.at(-1)].join(' ')];

/** True for the owner's name in an author list, which Home and Research set in bold. */
export const isOwner = (author: string) => OWNER.includes(author);

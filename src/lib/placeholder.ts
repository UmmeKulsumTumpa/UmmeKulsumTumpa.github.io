/**
 * [bracket placeholders] mark text the owner has not written yet. They stay in the content files,
 * `npm run dev` shows them (so the owner can see what is missing) and production builds hide them:
 * - an item with no words left once its placeholders are gone is not rendered (`visible`, `keep`, `cleanList`, `keepLinks`);
 * - a placeholder inside a string is removed with one neighbouring separator, ", ", " · " or " → " (`clean`);
 * - a section whose items are all placeholders is not rendered (`keep(...).length === 0`).
 * Every component uses these helpers; no ad-hoc regexes in components. Inline.astro cleans the text it renders.
 */
export const SHOW_PLACEHOLDERS: boolean = import.meta.env.DEV;

const TOKEN = String.raw`\[[^[\]\n]+\](?!\()`; // not a [link](url), see inline.ts
const SEPARATOR = ', | · | → ';
const RUN = `${TOKEN}(?:(?:${SEPARATOR}| )${TOKEN})*`; // "[place], [year]" goes as one
// With the bold or {keep together} marks around it, so none are left empty, and the separator on either side, if any.
const IN_TEXT = new RegExp(String.raw`(${SEPARATOR})?(?:\*\*${RUN}\*\*|\{${RUN}\}|${RUN})(${SEPARATOR})?`, 'g');
const LINK_TO_COME = /\[([^[\]\n]+)\]\(\[[^[\]\n]+\]\)/g; // "[Code]([url])": the words stay, without a link
// "[[title]](https://x.org)" or "[[title]]([url])": no words for the link yet, so only the placeholder is left to hide.
const LINK_WITHOUT_WORDS = /\[(\[[^[\]\n]+\])\]\((?:\[[^[\]\n]+\]|(?:[^()\s]|\([^()\s]*\))+)\)/g;

/**
 * Dev: unchanged. Production: drops every [ ... ] token plus one adjacent separator, then tidies spaces.
 * "[remote] · 2024" → "2024", "2024, [team size]" → "2024", "In **[venue]** and **bold**" → "In and **bold**".
 * Whitespace the string starts or ends with on purpose (text followed by a link) is kept.
 */
export function clean(s: string): string {
  if (SHOW_PLACEHOLDERS) return s;
  let out = s
    .replace(LINK_WITHOUT_WORDS, '$1')
    .replace(LINK_TO_COME, '$1')
    // Separators on both sides: keep one so the neighbours stay apart ("a · [x] · b" → "a · b").
    .replace(IN_TEXT, (_m, before?: string, after?: string) => (before && after ? after : ''))
    .replace(/ {2,}/g, ' ');
  if (!/^\s/.test(s)) out = out.trimStart();
  if (!/\s$/.test(s)) out = out.trimEnd();
  return out;
}

/** Dev: not empty. Production: a word or number is left without the placeholders, so "[Title]" and "[Title]." are not. */
export function visible(s?: string): s is string {
  return SHOW_PLACEHOLDERS ? !!s?.trim() : /[\p{L}\p{N}]/u.test(clean(s ?? ''));
}

/** The items whose text is visible() (all of them in dev, minus empty ones). */
export function keep<T>(items: T[], text: (t: T) => string | undefined): T[] {
  return items.filter((t) => visible(text(t)));
}

/** The visible() ones of a list of short texts (authors, chips), cleaned. */
export const cleanList = (items: string[]): string[] => keep(items, (s) => s).map(clean);

/** The links that have both their words and their address. */
export function keepLinks<T extends { label: string; href: string }>(links: T[]): T[] {
  return links.filter((l) => visible(l.label) && visible(l.href));
}

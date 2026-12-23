/**
 * The small text markup that content files (YAML) and site.ts may use inside a string:
 *   **important**        bold
 *   [words](/research/)  a link
 *   {alpha-beta}         words that stay on one line
 * Bold may hold the other two, but not the other way round: **[words](/research/)**, not [**words**](/research/).
 * components/Inline.astro renders it. A space after "Dr." and the spaces around the slash in "3.92 / 4.00" never break.
 */
export type InlinePart =
  | { kind: 'text' | 'nowrap'; text: string }
  | { kind: 'link'; text: string; href: string }
  | { kind: 'strong'; parts: InlinePart[] };

// An address may hold brackets in pairs: https://doi.org/10.1016/S0140-6736(20)30183-5
const MARKUP = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\{([^}]+)\}/g;
const NBSP = '\u00a0';
const glue = (s: string) => s.replace(/\bDr\. /g, `Dr.${NBSP}`).replace(/(\d) \/ (\d)/g, `$1${NBSP}/${NBSP}$2`);

export function parseInline(source: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let at = 0;
  for (const m of source.matchAll(MARKUP)) {
    if (m.index > at) parts.push({ kind: 'text', text: glue(source.slice(at, m.index)) });
    if (m[1] !== undefined) parts.push({ kind: 'strong', parts: parseInline(m[1]) });
    else if (m[2] !== undefined && m[3] !== undefined) parts.push({ kind: 'link', text: glue(m[2]), href: m[3] });
    else if (m[4] !== undefined) parts.push({ kind: 'nowrap', text: m[4] });
    at = m.index + m[0].length;
  }
  if (at < source.length) parts.push({ kind: 'text', text: glue(source.slice(at)) });
  return parts;
}

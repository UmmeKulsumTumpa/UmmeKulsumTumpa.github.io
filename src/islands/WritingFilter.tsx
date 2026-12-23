import { useEffect, useState, type FocusEvent } from 'react';

interface Row { id: string; href: string; date: string; title: string; summary: string; tags: string[]; minutes: number }
interface Props {
  posts: Row[]; // newest first
  tags: readonly string[]; // filter order
  heading: string; // id of the h2
}

// On phones the pills are one horizontally scrolling row, and Chrome does not scroll a partly hidden button into
// view on focus, so its focus ring would stay cut off. Bring the focused pill fully into the row (instant, no smooth
// scrolling, so nothing animates under reduced motion). Desktop rows wrap and never scroll, so this is a no-op there.
const reveal = (e: FocusEvent<HTMLButtonElement>) => e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });

/**
 * "All posts": tag filter pills over the post rows. The server renders every row, so the list
 * works without JS; the pills filter once hydrated. Posts can carry several tags; a pill matches any.
 * The pills do nothing without JS, so (as in ReadingLibrary) they stay hidden until the island is ready.
 */
export default function WritingFilter({ posts, tags, heading }: Props) {
  const [ready, setReady] = useState(false);
  const [tag, setTag] = useState('all');
  useEffect(() => setReady(true), []);
  const shown = tag === 'all' ? posts : posts.filter((p) => p.tags.includes(tag));

  return (
    <section className="wr-all" aria-labelledby={heading}>
      <h2 id={heading} className="section-title">All posts · {shown.length}</h2>
      <div className="wr-filters" role="group" aria-label="Filter by topic" hidden={!ready}>
        {['all', ...tags].map((t) => (
          <button key={t} type="button" className="pill-btn wr-pill" aria-pressed={t === tag} onClick={() => setTag(t)} onFocus={reveal}>
            {t}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="wr-empty">No posts tagged {tag} yet.</p>
      ) : (
        <ul className="wr-rows" role="list">
          {shown.map((p) => (
            <li key={p.id}>
              <a className="wr-row" href={p.href}>
                <span className="wr-row-date">{p.date}</span>
                <span className="wr-row-body">
                  <span className="item-title link-arrow wr-title">{p.title}</span>
                  <span className="wr-row-summary">{p.summary}</span>
                </span>
                <span className="wr-row-meta">{[...p.tags, `${p.minutes} min`].join(' · ')}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

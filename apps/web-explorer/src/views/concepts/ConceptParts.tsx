import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ExtLink from '../../components/ExtLink';

/**
 * Parts the written concept pages share (a section-level file): the closing links and the
 * Sources list. Server Components; the as-back and cp- classes come from concept-shell.css and
 * concept-pages.css.
 */

export type Source = { title: string; by: string; url: string };

/** The page's closing internal links, one per line, as on the other concept pages. */
export function ClosingLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <>
      {links.map((l) => (
        <p className="as-back" key={l.href}>
          <Link href={l.href}>
            {l.label} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </p>
      ))}
    </>
  );
}

/** The closing Sources section: each source's title as an external link, then author and date. */
export function Sources({ id, sources }: { id: string; sources: Source[] }) {
  return (
    <section className="mc-block" aria-labelledby={id}>
      <h2 id={id}>Sources</h2>
      <ol className="cp-sources">
        {sources.map((s) => (
          <li key={s.url}>
            <ExtLink href={s.url} className="cp-source-link">
              {s.title}
            </ExtLink>{' '}
            — {s.by}
          </li>
        ))}
      </ol>
    </section>
  );
}

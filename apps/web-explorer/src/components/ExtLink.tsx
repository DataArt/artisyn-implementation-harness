import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

/**
 * An external link that opens in a new tab, with an arrow and a screen-reader note saying so.
 * The note uses `as-sr-only`, which `components/concept-shell.css` defines; a page that renders
 * ExtLink must import that stylesheet. `className` is the page's own link style (`ap-ext`, `sl-ext`).
 */
export default function ExtLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
      <span className="as-sr-only"> (opens in a new tab)</span>
    </a>
  );
}

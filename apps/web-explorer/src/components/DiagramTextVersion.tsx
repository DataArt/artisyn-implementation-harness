import { Fragment, type ReactNode } from 'react';
import './diagram-text.css';

/** One labelled list in the text version: the label names the list (`aria-labelledby`). */
export type DiagramTextSection = {
  /** Unique on the page; the label's id. */
  id: string;
  label: string;
  /** An `<ol>` when the order means something (a walkthrough), else a `<ul>`. */
  ordered?: boolean;
  items: { key: string; content: ReactNode }[];
};

type DiagramTextVersionProps = {
  sections: DiagramTextSection[];
  summary?: string;
  /**
   * Set when the body scrolls inside a fixed-height container: it becomes a focusable, named
   * region so keyboard users can scroll it (WCAG 2.1.1). Leave unset when the page scrolls.
   */
  scrollLabel?: string;
};

/**
 * A diagram as text (NFR-A2): a closed `<details>` right after the diagram, listing its nodes
 * and connections. Server-rendered, so it is in the exported HTML with JavaScript off.
 */
export function DiagramTextVersion({
  sections,
  summary = 'Text version',
  scrollLabel,
}: DiagramTextVersionProps) {
  const scroll = scrollLabel
    ? { role: 'region', 'aria-label': scrollLabel, tabIndex: 0 }
    : undefined;
  return (
    <details className="diagram-text">
      <summary>{summary}</summary>
      <div
        className={scroll ? 'diagram-text__body diagram-text__body--scroll' : 'diagram-text__body'}
        {...scroll}
      >
        {sections.map((section) => {
          const List = section.ordered ? 'ol' : 'ul';
          return (
            <Fragment key={section.id}>
              <p id={section.id} className="diagram-text__label">
                {section.label}
              </p>
              <List aria-labelledby={section.id}>
                {section.items.map((item) => (
                  <li key={item.key}>{item.content}</li>
                ))}
              </List>
            </Fragment>
          );
        })}
      </div>
    </details>
  );
}

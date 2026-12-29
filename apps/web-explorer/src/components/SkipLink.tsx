'use client';

import type { MouseEvent } from 'react';

/**
 * Skip to content (NFR-A7): the first focusable element on every page. Each route renders its
 * own `<main>` without a shared id, so activation moves focus to whichever `<main>` the page has.
 */
export default function SkipLink() {
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.querySelector('main');
    if (!main) return;
    event.preventDefault();
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  };
  return (
    <a className="skip-link" href="#main" onClick={skip}>
      Skip to content
    </a>
  );
}

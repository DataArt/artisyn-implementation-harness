'use client';

import type { MouseEvent } from 'react';

/**
 * Skip to content (NFR-A7): the first focusable element on every page. Each route's `<main>`
 * carries `id="main"` and `tabIndex={-1}`, so the `#main` href works without JavaScript; with
 * JavaScript, activation focuses that element and scrolls it into view below the sticky header.
 */
export default function SkipLink() {
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById('main');
    if (!main) return;
    event.preventDefault();
    // defensive: every <main> already has tabIndex={-1}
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

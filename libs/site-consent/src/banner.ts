import { BANNER_CSS } from './banner.css.ts';

export type Banner = { show(): void; hide(): void; focus?(): void };

const STYLE_ID = 'artisyn-consent-style';
/** Set on `<html>` while the banner is open: its height in px. Removed when it closes. */
export const HEIGHT_PROPERTY = '--artisyn-consent-height';

/**
 * The consent banner: a labelled region, not a dialog, so it never traps focus. Accept and
 * Decline look the same. It is appended at the end of `body`, after the page in tab order,
 * and while open it reserves its height as scroll padding, so focused content scrolls clear,
 * and publishes it as `--artisyn-consent-height` on `<html>`.
 * Closing it while it holds focus returns focus to where it was opened from, or to `<main>`.
 */
export function renderBanner(
  doc: Document,
  { privacyUrl, onAccept, onDecline }: { privacyUrl: string; onAccept(): void; onDecline(): void }
): Banner {
  if (!doc.getElementById(STYLE_ID)) {
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = BANNER_CSS;
    doc.head.appendChild(style);
  }

  const root = doc.createElement('section');
  root.className = 'artisyn-consent';
  root.setAttribute('aria-label', 'Cookie consent');
  root.hidden = true;

  const text = doc.createElement('p');
  text.append(
    'We use Google Analytics to count visits and see which pages help. It sets cookies only if you accept. '
  );
  const link = doc.createElement('a');
  link.href = privacyUrl;
  // A full page load: an SPA router (VitePress) would otherwise catch the click and render
  // its own 404 for a page of the other app. Routers leave links with a target alone.
  link.target = '_self';
  link.textContent = 'Privacy';
  text.append(link);

  const actions = doc.createElement('div');
  actions.className = 'artisyn-consent__actions';
  const button = (label: string, onClick: () => void) => {
    const el = doc.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.addEventListener('click', onClick);
    actions.append(el);
    return el;
  };
  const accept = button('Accept', onAccept);
  button('Decline', onDecline);
  root.append(text, actions);

  const win = doc.defaultView;
  const reserve = () => {
    const height = root.hidden ? '' : `${root.offsetHeight}px`;
    doc.documentElement.style.scrollPaddingBottom = height;
    doc.body.style.paddingBottom = height;
    // A runtime measurement, not a design token: app layers that sit above the page (a
    // modal backdrop) read it with a 0px fallback to end above the banner.
    if (height) doc.documentElement.style.setProperty(HEIGHT_PROPERTY, height);
    else doc.documentElement.style.removeProperty(HEIGHT_PROPERTY);
  };
  // Font swaps and text wrapping change the height without a resize event.
  const observer = win && 'ResizeObserver' in win ? new win.ResizeObserver(reserve) : null;

  // Browsers scroll on focus only when the element is fully out of view, so one partly under
  // the banner would stay partly hidden. Once the browser's own (often smooth) focus scroll
  // has ended, `nearest` honours the scroll padding reserved above.
  const keepFocusClear = (event: FocusEvent) => {
    const el = event.target;
    if (!win || !(el instanceof Element) || root.contains(el) || root.hidden) return;
    const check = () => {
      // Keyboard focus only: a mouse click that focuses an element must not scroll the page.
      if (root.hidden || doc.activeElement !== el || !el.matches(':focus-visible')) return;
      if (el.getBoundingClientRect().bottom > root.getBoundingClientRect().top)
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    const startY = win.scrollY;
    win.requestAnimationFrame(() =>
      win.requestAnimationFrame(() => {
        if (win.scrollY === startY) return check();
        let done = false;
        const once = () => {
          if (done) return;
          done = true;
          win.removeEventListener('scrollend', once);
          check();
        };
        win.addEventListener('scrollend', once);
        win.setTimeout(once, 1000);
      })
    );
  };

  let returnTo: HTMLElement | null = null;
  const restoreFocus = () => {
    if (!root.contains(doc.activeElement)) return;
    const target =
      returnTo?.isConnected && returnTo !== doc.body ? returnTo : doc.querySelector('main');
    if (target instanceof HTMLElement) {
      if (target.tagName === 'MAIN' && !target.hasAttribute('tabindex'))
        target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  return {
    show() {
      if (!root.isConnected) doc.body.append(root);
      root.hidden = false;
      reserve();
      observer?.observe(root);
      win?.addEventListener('resize', reserve);
      doc.addEventListener('focusin', keepFocusClear);
    },
    hide() {
      restoreFocus();
      root.hidden = true;
      reserve();
      observer?.disconnect();
      win?.removeEventListener('resize', reserve);
      doc.removeEventListener('focusin', keepFocusClear);
    },
    focus() {
      const active = doc.activeElement;
      returnTo = active instanceof HTMLElement && !root.contains(active) ? active : null;
      accept.focus();
    },
  };
}

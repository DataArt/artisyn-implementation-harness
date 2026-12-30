/**
 * Banner styles. Each app maps the `--consent-*` properties from its own design tokens
 * (light and dark); the fallbacks only apply where an app maps nothing.
 */
export const BANNER_CSS = `
.artisyn-consent {
  position: fixed;
  inset: auto 0 0 0;
  z-index: 2147483000;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  padding: 16px max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom))
    max(16px, env(safe-area-inset-left));
  background: var(--consent-bg, #0f151d);
  color: var(--consent-fg, #f3f6f9);
  border-top: 1px solid var(--consent-border, #27313d);
  font: inherit;
  font-size: 15px;
  line-height: 1.5;
}
.artisyn-consent[hidden] { display: none; }
.artisyn-consent p { flex: 1 1 18rem; min-width: 0; max-width: 72ch; margin: 0; }
.artisyn-consent a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.artisyn-consent__actions { display: flex; flex-wrap: wrap; gap: 12px; }
.artisyn-consent button {
  min-width: 96px;
  min-height: 40px;
  padding: 8px 16px;
  /* Outlined, so the label keeps the banner's text contrast whatever the accent is. */
  border: 2px solid var(--consent-accent, #7c6cf0);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.artisyn-consent a:focus-visible,
.artisyn-consent button:focus-visible {
  outline: 3px solid var(--consent-focus, #2dd4bf);
  outline-offset: 2px;
}
/* Short viewports (400% zoom gives 320x256): at most 40% of the height. The whole notice stays
   in the flow, never clipped. If it overflows, the banner is the only scroller; it holds the
   focusable buttons, so keyboard users can reach and scroll it (axe scrollable-region-focusable). */
@media (max-height: 480px) {
  .artisyn-consent {
    max-height: 40vh;
    overflow-y: auto;
    gap: 4px 12px;
    padding: 6px max(10px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom))
      max(10px, env(safe-area-inset-left));
    font-size: 13px;
    line-height: 1.35;
  }
  .artisyn-consent__actions { gap: 8px; }
  .artisyn-consent button { min-height: 32px; padding: 4px 12px; }
}
`;

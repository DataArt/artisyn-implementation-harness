<script setup lang="ts">
// Privacy and Cookie settings on every page, in the layout-bottom slot. It
// renders only when the build has a container ID (GH-64). VitePress's own
// footer hides on sidebar pages, so this is a separate element.
// Brings in the library's `declare global` for `window.artisynConsent`; erased at build.
import type {} from '@artisyn-harness/site-consent';

const enabled = Boolean(__GTM_ID__);
const privacyUrl = __PRIVACY_URL__;

// Reopens the consent banner. Before the library has loaded, or if it failed
// to, it opens the privacy page instead.
function openCookieSettings() {
  if (window.artisynConsent) window.artisynConsent.open();
  else window.location.assign(privacyUrl);
}
</script>

<template>
  <footer v-if="enabled" class="site-footer">
    <!-- A plain link: /privacy/ is a Web Explorer page, outside the VitePress app. -->
    <a class="site-footer-link" :href="privacyUrl">Privacy</a>
    <button type="button" class="site-footer-link" @click="openCookieSettings">
      Cookie settings
    </button>
  </footer>
</template>

<style scoped>
/* No stacking context of its own: on desktop the fixed sidebar and outline aside
   paint over the footer's edges, and the centred links stay clear of both. */
.site-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 24px;
  padding: 16px 24px;
  border-top: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
  font-size: 14px;
  line-height: 24px;
}

.site-footer-link {
  display: inline-flex;
  align-items: center;
  min-width: 24px;
  min-height: 24px;
  padding: 0 4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--vp-c-text-2);
  font: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  transition: color 0.25s;
}

.site-footer-link:hover {
  color: var(--vp-c-text-1);
}

.site-footer-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
</style>

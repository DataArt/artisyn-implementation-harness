// Build-time constants from `vite.define` in config.ts (GH-64).

/** `NEXT_PUBLIC_GTM_ID`, or '' when the build has no container ID. */
declare const __GTM_ID__: string;
/** The shared privacy page at the project-site root, e.g. `/<repo>/privacy/`. */
declare const __PRIVACY_URL__: string;
/** The project-site root with a trailing slash, where the GA4 tag keeps its cookies. */
declare const __COOKIE_PATH__: string;

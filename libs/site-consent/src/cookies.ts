/** The cookie names Google Analytics 4 sets: `_ga` and `_ga_<stream id>`. */
export const gaCookieNames = (cookieString: string): string[] =>
  cookieString
    .split(';')
    .map((part) => part.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));

/**
 * Deletes the GA cookies on the site's own path only. Other sites share the
 * `dataart.github.io` host, so cookies on `/` may be theirs and are left alone; the GA4 tag
 * is configured with `cookie_path` set to this path. Both the host-only and the parent-domain
 * variant are cleared, since GA's `cookie_domain: auto` sets the latter.
 */
export function clearGaCookies(doc: { cookie: string }, path: string, hostname: string): void {
  for (const name of gaCookieNames(doc.cookie)) {
    doc.cookie = `${name}=; Max-Age=0; Path=${path}`;
    if (hostname.includes('.'))
      doc.cookie = `${name}=; Max-Age=0; Path=${path}; Domain=.${hostname}`;
  }
}

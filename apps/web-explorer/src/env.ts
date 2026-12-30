export const repoUrl =
  process.env.NEXT_PUBLIC_REPO_URL || 'https://github.com/DataArt/artisyn-implementation-harness';
export const docsUrl =
  process.env.NEXT_PUBLIC_DOCS_URL ||
  'https://dataart.github.io/artisyn-implementation-harness/docs/';
export const gtmId = process.env.NEXT_PUBLIC_GTM_ID || '';

/**
 * The Web Docs URL of a docs page, from its path under docs/ without `.md`, such as
 * `Engineering Guide/01 Conventions`. Each segment is URL-encoded; VitePress serves pages as
 * `.html`. `base` defaults to docsUrl.
 */
export const docsPageUrl = (docPath: string, base: string = docsUrl): string =>
  `${base.replace(/\/?$/, '/')}${docPath.split('/').map(encodeURIComponent).join('/')}.html`;

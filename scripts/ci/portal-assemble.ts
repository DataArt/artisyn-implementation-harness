// Assembles web-explorer's and web-docs's independent static builds into one
// deployable artifact tree at apps/web-portal/dist/, then asserts the entry points
// and the size limit so a copy bug fails the Nx build target loudly instead of
// shipping a partial deploy.
import fs from 'node:fs';
import path from 'node:path';
import { siteUrl } from '../../apps/web-explorer/src/site.ts';

const explorerOut = path.resolve('apps/web-explorer/out');
const docsDist = path.resolve('apps/web-docs/.vitepress/dist');
const portalDist = path.resolve('apps/web-portal/dist');

// GitHub Pages publishes at most 1 GB; fail well before that (NFR-17). PORTAL_MAX_BYTES may only
// tighten the limit (the negative checks use it); anything else fails rather than open the gate.
const NFR_17_BYTES = 900 * 1024 * 1024;
const override = process.env.PORTAL_MAX_BYTES;
const maxBytes = override ? Number(override) : NFR_17_BYTES;
if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > NFR_17_BYTES) {
  throw new Error(`portal-assemble: PORTAL_MAX_BYTES must be an integer from 1 to ${NFR_17_BYTES}`);
}

if (fs.existsSync(path.join(explorerOut, 'docs'))) {
  throw new Error(
    `portal-assemble: ${path.join(explorerOut, 'docs')} exists; Web Explorer must not emit anything under docs/`
  );
}

fs.rmSync(portalDist, { recursive: true, force: true });
fs.mkdirSync(portalDist, { recursive: true });

fs.cpSync(explorerOut, portalDist, { recursive: true });
fs.cpSync(docsDist, path.join(portalDist, 'docs'), { recursive: true });

const required = ['index.html', '404.html', '.nojekyll', path.join('docs', 'index.html')];
const missing = required.map((p) => path.join(portalDist, p)).filter((p) => !fs.existsSync(p));
if (missing.length) {
  throw new Error(`portal-assemble: missing expected file(s): ${missing.join(', ')}`);
}

// The WebMCP search tool reads both indexes by URL at runtime.
for (const rel of ['agent-index.json', path.join('docs', 'agent-index.json')]) {
  const file = path.join(portalDist, rel);
  let entries: unknown;
  try {
    entries = JSON.parse(fs.readFileSync(file, 'utf8')).entries;
  } catch (err) {
    throw new Error(`portal-assemble: ${file} is missing or does not parse`, { cause: err });
  }
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(`portal-assemble: ${file} has no entries`);
  }
  // The contract Web Explorer's tools read (src/agent/tools.ts AgentIndexEntry).
  const malformed = entries.findIndex(
    (e) =>
      !e ||
      ['path', 'url', 'title', 'text'].some((k) => typeof e[k] !== 'string' || !e[k]) ||
      typeof e.description !== 'string' ||
      !Array.isArray(e.headings)
  );
  if (malformed !== -1) {
    throw new Error(
      `portal-assemble: ${file} entry ${malformed} does not match the agent index contract`
    );
  }
}

// Each app writes its own sitemap.xml. Crawlers read robots.txt only at the origin root
// (dataart.github.io/robots.txt), outside this project site, so a sitemap index is how the
// docs pages are found from the root: submit <site>/sitemap-index.xml in Search Console.
const sitemaps = ['sitemap.xml', path.join('docs', 'sitemap.xml')];
for (const rel of sitemaps) {
  const file = path.join(portalDist, rel);
  if (!fs.existsSync(file) || !/<urlset[\s>]/.test(fs.readFileSync(file, 'utf8'))) {
    throw new Error(`portal-assemble: ${file} is missing or is not a <urlset> sitemap`);
  }
}
const indexFile = path.join(portalDist, 'sitemap-index.xml');
if (fs.existsSync(indexFile)) {
  throw new Error(
    `portal-assemble: ${indexFile} already exists; the portal owns the sitemap index`
  );
}
const sitemapLocs = sitemaps.map(
  (rel) => `  <sitemap><loc>${siteUrl}/${rel.split(path.sep).join('/')}</loc></sitemap>`
);
fs.writeFileSync(
  indexFile,
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapLocs.join('\n')}\n</sitemapindex>\n`
);

function sizeOf(dir: string): number {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? sizeOf(p) : fs.statSync(p).size;
  }
  return total;
}

const publishedBytes = sizeOf(portalDist);
if (publishedBytes > maxBytes) {
  throw new Error(
    `portal-assemble: published size ${publishedBytes} bytes exceeds the ${maxBytes}-byte limit`
  );
}

console.log(
  `portal-assemble: ${required.join(', ')} and both agent indexes present; sitemap-index.xml lists both sitemaps; published size ${publishedBytes} bytes (limit ${maxBytes}).`
);

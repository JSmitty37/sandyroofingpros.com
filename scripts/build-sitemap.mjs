// Builds dist/sitemap.xml after `astro build`.
// Each page's <lastmod> is the date of the last git commit that touched its
// source file in src/pages, so dates update on their own when a page changes.
// The deploy workflow checks out full history (fetch-depth: 0) so git log works.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = 'https://sandyroofingpros.com';
const DIST = 'dist';
const PAGES = 'src/pages';
const TZ = 'America/Denver';
const EXCLUDE = new Set(['404', 'thank-you']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
}

function gitDate(file) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim();
    if (!out) return null;
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(out));
  } catch {
    return null;
  }
}

function priority(route) {
  if (route === '') return '1.0';
  if (route.startsWith('areas/') || route.startsWith('services/') || ['services', 'insurance-claims', 'contact'].includes(route)) return '0.8';
  if (route.startsWith('blog/')) return '0.7';
  return '0.6';
}

const pages = walk(PAGES)
  .filter((f) => /\.(astro|md|mdx|html)$/.test(f))
  .map((f) => {
    let route = relative(PAGES, f).split(sep).join('/').replace(/\.(astro|md|mdx|html)$/, '');
    if (route === 'index') route = '';
    route = route.replace(/\/index$/, '');
    return { route, file: f };
  })
  .filter(({ route }) => !route.includes('[') && !EXCLUDE.has(route))
  .filter(({ route }) => existsSync(join(DIST, route, 'index.html')) || existsSync(join(DIST, `${route}.html`)))
  .sort((a, b) => (a.route === '' ? -1 : b.route === '' ? 1 : a.route.localeCompare(b.route)));

const rows = pages.map(({ route, file }) => {
  const loc = route === '' ? `${SITE}/` : `${SITE}/${route}/`;
  const lastmod = gitDate(file) || today();
  return `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod><priority>${priority(route)}</priority></url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
writeFileSync(join(DIST, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${rows.length} URLs`);

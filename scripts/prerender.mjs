/*
 * Writes the finished site after both builds: one HTML file for each page in both languages, sitemap.xml, robots.txt and llms.txt.
 * Everything comes from the same list of pages, so nothing can be forgotten.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const OUT = 'dist';
const { pages, missing, pathOf, renderDocument, SITE, THEME_SCRIPT } = await import(new URL('../.ssr/index.js', import.meta.url));

const manifest = JSON.parse(readFileSync(join(OUT, '.vite/manifest.json'), 'utf8'));
const entry = manifest['src/client.ts'];
const shared = (entry.imports ?? []).map((key) => manifest[key]);
const assets = [
  ...[entry, ...shared].flatMap((chunk) => chunk.css ?? []).map((file) => `<link rel="stylesheet" href="/${file}">`),
  ...shared.map((chunk) => `<link rel="modulepreload" href="/${chunk.file}">`),
  `<script type="module" src="/${entry.file}"></script>`,
].join('\n');
rmSync(join(OUT, '.vite'), { recursive: true });

const hash = createHash('sha256').update(THEME_SCRIPT).digest('base64');
const policy = `default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`;

const write = (path, text) => {
  const file = join(OUT, path.endsWith('/') ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
for (const page of [...pages, missing]) write(page.path, await renderDocument(page, assets, policy, THEME_SCRIPT));

const url = (path) => SITE.origin + path;
const open = pages.filter((page) => !page.noindex);
const alternates = ({ view }) => [['en', 'en'], ['pl', 'pl'], ['x-default', 'en']].map(([name, locale]) => `<xhtml:link rel="alternate" hreflang="${name}" href="${url(pathOf(locale, view))}"/>`).join('');
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${open.map((page) => `<url><loc>${url(page.path)}</loc><lastmod>${page.lastmod}</lastmod>${alternates(page)}</url>`).join('\n')}
</urlset>
`);
write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`);

const list = (locale, guides) => open.filter((page) => page.locale === locale && (page.view.page === 'guide') === guides)
  .map((page) => `- [${page.title.replace(/ \| Rent App$/, '')}](${url(page.path)}): ${page.description}`).join('\n');
write('/llms.txt', `# Rent App

> An open source demonstration of choosing a flat on an interactive building. The building, its address, flats, prices and states are invented, and nothing on the site can be bought, rented or booked. The guides, the sunlight hours, the mortgage arithmetic and the list of one-time costs of buying in Poland are real and name their sources. Made by ${SITE.maker.name}.

## Pages

${list('en', false)}

## Guides

${list('en', true)}

## Polish version

${list('pl', false)}
${list('pl', true)}

## Source

- [Code on GitHub](${SITE.source})
`);
console.log(`${pages.length} pages written to ${OUT}/`);

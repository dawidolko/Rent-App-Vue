/* Reads the finished files and fails when a page breaks a rule: titles, descriptions, one h1, both languages, links, share pictures, structured data, sitemap. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist';
const ORIGIN = 'https://rent.dawidolko.pl';
const faults = [];
const files = readdirSync(OUT, { recursive: true }).map(String).filter((file) => file.endsWith('.html') && !file.startsWith('google'));
const read = (file) => readFileSync(join(OUT, file), 'utf8');
const decode = (text) => text.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const sitemap = [...readFileSync(join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc><lastmod>\d{4}-\d\d-\d\d<\/lastmod><xhtml:link/g)].map((match) => match[1]);
const seen = { title: new Map(), description: new Map(), picture: new Map() };
const linked = new Set();
const ids = new Map(files.map((file) => [file, new Set([...read(file).matchAll(/ id="([^"]+)"/g)].map((match) => match[1]))]));
const fileOf = (path) => (path.endsWith('/') ? `${path}index.html` : path).slice(1);

for (const file of files) {
  const html = read(file);
  const fail = (text) => faults.push(`${file}: ${text}`);
  const once = (kind, value) => {
    if (seen[kind].has(value)) fail(`${kind} is the same as in ${seen[kind].get(value)}`);
    seen[kind].set(value, file);
  };
  const title = decode(/<title>(.*?)<\/title>/.exec(html)?.[1] ?? '');
  const description = decode(/<meta name="description" content="(.*?)">/.exec(html)?.[1] ?? '');
  if (!title || title.length > 60) fail(`title has ${title.length} characters: ${title}`);
  const hidden = /name="robots" content="noindex/.test(html);
  if (description.length > 155 || (!hidden && description.length < 90)) fail(`description has ${description.length} characters`);
  once('title', title);
  once('description', description);
  const headings = [...html.matchAll(/<h([1-6])[ >]/g)].map((match) => Number(match[1]));
  if (headings.filter((level) => level === 1).length !== 1) fail('there must be exactly one h1');
  headings.reduce((before, level) => { if (level > before + 1) fail(`heading level jumps from ${before} to ${level}`); return level; }, 0);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (/—| – (?!\d)/.test(text)) fail('long dash in the text');
  if (/undefined|NaN|\[object/.test(text)) fail('a value is missing in the text');
  if (!/(?:invented|wymyślon)/.test(text)) fail('nothing says that the flats are invented');
  if (/(?:src|srcset)="https?:|<link rel="(?:stylesheet|preload)" href="https?:/.test(html)) fail('file from another server');

  // An address such as /#3-02 opens a flat on the building, so it has no element of its own.
  for (const [, href] of html.matchAll(/ (?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = href.split('#');
    const target = path ? fileOf(path.split('?')[0]) : file;
    if (!existsSync(join(OUT, target)) || statSync(join(OUT, target)).isDirectory()) fail(`broken link ${href}`);
    else if (hash && !/^\d-\d\d$/.test(hash) && !ids.get(target)?.has(hash)) fail(`no element with the id of ${href}`);
    if (path && file !== target) linked.add(path);
  }

  const address = ORIGIN + (file === 'index.html' ? '/' : `/${file.replace(/index\.html$/, '')}`);
  if (hidden) {
    if (/rel="canonical"|ld\+json/.test(html)) fail('a page kept out of search has a canonical address or structured data');
    if (sitemap.includes(address)) fail('has no place in the sitemap');
    continue;
  }
  if (/<link rel="canonical" href="(.*?)">/.exec(html)?.[1] !== address) fail('wrong canonical');
  if (!sitemap.includes(address)) fail('missing in the sitemap');
  const picture = /property="og:image" content="(.*?)"/.exec(html)?.[1] ?? '';
  once('picture', picture);
  const languages = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)">/g)].map((match) => [match[1], match[2]]));
  const other = languages[file.startsWith('pl/') ? 'en' : 'pl'];
  if (languages['x-default'] !== languages.en || languages[file.startsWith('pl/') ? 'pl' : 'en'] !== address) fail('wrong language links');
  if (!read(fileOf(other.replace(ORIGIN, ''))).includes(`href="${address}"`)) fail(`${other} does not link back`);
  if (!existsSync(join(OUT, picture.replace(ORIGIN, '')))) fail(`share picture ${picture} does not exist`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
    const graph = JSON.parse(json)['@graph'];
    if (!graph.length) fail('empty structured data');
    for (const question of graph.find((item) => item['@type'] === 'FAQPage')?.mainEntity ?? []) if (!decode(text).includes(question.name)) fail(`question not on the page: ${question.name}`);
  }
}
for (const address of sitemap) if (!linked.has(address.replace(ORIGIN, ''))) faults.push(`no page links to ${address}`);
const open = files.filter((file) => !/content="noindex/.test(read(file))).length;
if (sitemap.length !== open) faults.push(`sitemap has ${sitemap.length} addresses for ${open} pages`);

if (faults.length) { console.error(faults.join('\n')); process.exit(1); }
console.log(`${files.length} pages checked, no faults`);

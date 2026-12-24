/* Both languages in step: the same texts, the same parts of the guides, addresses without doubles, and nothing that looks like a real offer. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { en } from '../src/content/en.ts';
import { guideTitles } from '../src/content/guides.ts';
import { pl } from '../src/content/pl.ts';
import { flats } from '../src/lib/building.ts';
import { GUIDES, LOCALES, pathOf, type View } from '../src/lib/routes.ts';

const shape = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, shape(item)]));
  return typeof value;
};
const strings = (value: unknown): string[] => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []);
const guide = (locale: string, id: string) => readFileSync(`src/content/guides/${locale}/${id}.md`, 'utf8');

test('both languages have the same texts', () => assert.deepEqual(shape(en), shape(pl)));

test('no text is empty and none has a long dash', () => {
  for (const text of [...strings(en), ...strings(pl), ...strings(guideTitles)]) {
    assert.ok(text.trim(), 'empty text');
    assert.doesNotMatch(text, /—| – /, text);
  }
});

test('Polish plurals', () => {
  assert.equal(pl.free(1), '1 wolne');
  assert.equal(pl.weeks(1), 'za 1 tydzień');
  assert.equal(pl.weeks(2), 'za 2 tygodnie');
  assert.equal(pl.weeks(12), 'za 12 tygodni');
});

for (const id of GUIDES) test(`guide ${id}: the same parts in both languages`, () => {
  const parts = LOCALES.map((locale) => (guide(locale, id).match(/^## /gm) ?? []).length);
  assert.equal(parts[0], parts[1]);
  assert.ok(parts[0] >= 4);
  for (const locale of LOCALES) {
    const info = guideTitles[locale][id];
    assert.ok(info.seoTitle.length <= 60, info.seoTitle);
    assert.ok(info.description.length >= 90 && info.description.length <= 155, `${info.description.length}: ${info.description}`);
    assert.doesNotMatch(guide(locale, id), /—| – /);
    assert.ok(guide(locale, id).split(/\s+/).length > 300, `${locale} is thin`);
  }
});

test('every address is different', () => {
  const views: View[] = [...(['home', 'flats', 'compare', 'saved', 'loan', 'guides', 'about'] as const).map((page) => ({ page })), ...GUIDES.map((id) => ({ page: 'guide' as const, id })), ...flats.map((flat) => ({ page: 'flat' as const, id: flat.id }))];
  const all = LOCALES.flatMap((locale) => views.map((view) => pathOf(locale, view)));
  assert.equal(new Set(all).size, all.length);
  for (const path of all) assert.match(path, /^\/[a-z0-9/-]*$/);
});

test('the site says that it is a demonstration and names no bank', () => {
  assert.match(en.demo.line, /invented/);
  assert.match(pl.demo.line, /wymyślone/);
  assert.doesNotMatch([...strings(en), ...strings(pl)].join(' '), /\+48|PKO|mBank|Santander|Pekao|ING /);
});

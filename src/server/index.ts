/* The build side of the site: the list of all pages in both languages with what search engines read, and the function that draws a page. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from '@vue/server-renderer';
import { marked } from 'marked';
import { createSSRApp, type Component } from 'vue';
import App from '../App.vue';
import { en } from '../content/en.ts';
import { guideTitles } from '../content/guides.ts';
import { pl } from '../content/pl.ts';
import { flats } from '../lib/building.ts';
import { area, money } from '../lib/format.ts';
import { GUIDES, LOCALES, pathOf, SITE, type GuideId, type Locale, type View } from '../lib/routes.ts';
import AboutPage from '../pages/AboutPage.vue';
import ComparePage from '../pages/ComparePage.vue';
import FlatPage from '../pages/FlatPage.vue';
import FlatsPage from '../pages/FlatsPage.vue';
import GuidePage from '../pages/GuidePage.vue';
import GuidesPage from '../pages/GuidesPage.vue';
import HomePage from '../pages/HomePage.vue';
import LoanPage from '../pages/LoanPage.vue';
import MissingPage from '../pages/MissingPage.vue';
import SavedPage from '../pages/SavedPage.vue';

export { THEME_SCRIPT } from './theme.ts';
export { flats, pathOf, SITE };

const PAGES: Record<View['page'], Component> = { home: HomePage, flats: FlatsPage, flat: FlatPage, compare: ComparePage, saved: SavedPage, loan: LoanPage, guides: GuidesPage, guide: GuidePage, about: AboutPage, missing: MissingPage };
const TEXT = { en, pl };
const LAST = '2026-12-24';
export const url = (path: string) => SITE.origin + path;
export const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface PageDef { path: string; locale: Locale; view: View; title: string; description: string; picture: string; pictureAlt: string; lastmod: string; noindex?: boolean; jsonLd: object[] }

type Meta = { title: string; description: string };
const META: Record<Locale, Record<'home' | 'flats' | 'compare' | 'saved' | 'loan' | 'guides' | 'about' | 'missing', Meta>> = {
  en: {
    home: { title: 'Interactive apartment building: flats by floor | Rent App', description: 'Point at a floor and a flat to see its plan, price and state. A demonstration of an interactive building plan with invented flats for sale and to rent.' },
    flats: { title: 'Flats for sale and to rent: list with filters | Rent App', description: 'Example flats in one list: filter by price, area, rooms, floor and side of the world. Plans to scale, saved flats and a comparison. Demonstration data.' },
    compare: { title: 'Compare apartments side by side to scale | Rent App', description: 'Put up to three flats next to each other: plans at one scale, price per square metre, sunlight and floor. A demonstration with example flats.' },
    saved: { title: 'Saved flats | Rent App', description: 'Your list of saved example flats. It is kept in this browser only.' },
    loan: { title: 'Mortgage calculator with a schedule by year | Rent App', description: 'Count a mortgage instalment from your own rate: equal or falling, extra payments, interest by year and the formula. Includes one-time costs in Poland.' },
    guides: { title: 'Guides to buying and renting a flat in Poland | Rent App', description: 'Short guides with sources: how to read a floor plan, sunlight by direction, costs of buying a flat in Poland and a checklist before renting.' },
    about: { title: 'About Rent App: what is real and what is invented', description: 'Rent App is an open source demonstration made with Vue. The building and prices are invented; plans, sunlight and calculators are counted for real.' },
    missing: { title: 'Page not found | Rent App', description: 'This address leads to no flat and no page.' },
  },
  pl: {
    home: { title: 'Interaktywny budynek: wybór mieszkania | Rent App', description: 'Wskaż piętro i mieszkanie, a zobaczysz rzut, cenę i stan. Demonstracja interaktywnego planu budynku z wymyślonymi mieszkaniami na sprzedaż i wynajem.' },
    flats: { title: 'Mieszkania na sprzedaż i wynajem: filtry | Rent App', description: 'Przykładowe mieszkania na jednej liście: filtry ceny, powierzchni, pokoi, piętra i stron świata. Rzuty w skali, zapisane i porównanie. Dane demonstracyjne.' },
    compare: { title: 'Porównanie mieszkań: rzuty w jednej skali | Rent App', description: 'Zestaw do trzech mieszkań obok siebie: rzuty w jednej skali, cena za metr, nasłonecznienie i piętro. Demonstracja na przykładowych mieszkaniach.' },
    saved: { title: 'Zapisane mieszkania | Rent App', description: 'Twoja lista zapisanych przykładowych mieszkań. Jest tylko w tej przeglądarce.' },
    loan: { title: 'Kalkulator kredytu hipotecznego i harmonogram | Rent App', description: 'Policz ratę kredytu z własnym oprocentowaniem: raty równe i malejące, nadpłata, odsetki w każdym roku, wzór oraz koszty jednorazowe zakupu.' },
    guides: { title: 'Poradniki o zakupie i wynajmie mieszkania | Rent App', description: 'Krótkie poradniki ze źródłami: jak czytać rzut mieszkania, strony świata i słońce, koszty zakupu oraz na co uważać przy wynajmie.' },
    about: { title: 'O Rent App: co jest prawdziwe, a co wymyślone', description: 'Rent App to demonstracja z otwartym kodem, zrobiona w Vue. Budynek i ceny są wymyślone; rzuty, słońce i kalkulatory są liczone naprawdę.' },
    missing: { title: 'Nie ma takiej strony | Rent App', description: 'Ten adres nie prowadzi do mieszkania ani do strony.' },
  },
};

/* The guides: Markdown with headings that can be linked to. */
const slug = (text: string) => text.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function guideBody(locale: Locale, id: GuideId): string {
  const source = readFileSync(join(process.cwd(), 'src/content/guides', locale, `${id}.md`), 'utf8');
  return (marked.parse(source, { async: false }) as string)
    .replace(/<h2>(.*?)<\/h2>/g, (_, name: string) => `<h2 id="${slug(name)}">${name}</h2>`)
    .replace(/<table>/g, '<div class="tablebox" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>')
    .replace(/PLN (?=\d)/g, 'PLN\u00a0').replace(/(\d) (?=\d{3}\b|zł|cm|%)/g, '$1\u00a0').trim();
}

const crumbs = (locale: Locale, ...items: [name: string, view: View][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[TEXT[locale].nav.home, { page: 'home' }] as [string, View], ...items].map(([name, view], index) => ({ '@type': 'ListItem', position: index + 1, name, item: url(pathOf(locale, view)) })),
});
const maker = { '@type': 'Person', ...SITE.maker };

function pagesOf(locale: Locale): PageDef[] {
  const t = TEXT[locale];
  const page = (name: Exclude<View['page'], 'flat' | 'guide' | 'missing'>, extra: Partial<PageDef>): PageDef => ({ locale, view: { page: name }, path: pathOf(locale, { page: name }), ...META[locale][name], picture: `${locale}-${name}`, pictureAlt: META[locale][name].title.replace(/ \| Rent App$/, ''), lastmod: LAST, jsonLd: [], ...extra });
  const app = (name: string, view: View, description: string, category: string) => ({ '@type': 'WebApplication', name, url: url(pathOf(locale, view)), description, applicationCategory: category, operatingSystem: 'Any', browserRequirements: 'JavaScript', inLanguage: locale, isAccessibleForFree: true, author: maker });
  return [
    page('home', { jsonLd: [{ '@type': 'WebSite', name: SITE.name, url: url(pathOf(locale, { page: 'home' })), inLanguage: locale, author: maker }, app(SITE.name, { page: 'home' }, META[locale].home.description, 'DesignApplication')] }),
    page('flats', { jsonLd: [{ '@type': 'CollectionPage', name: t.list.title, description: `${t.demo.line}`, url: url(pathOf(locale, { page: 'flats' })), inLanguage: locale }, crumbs(locale, [t.nav.flats, { page: 'flats' }])] }),
    page('compare', { jsonLd: [app(t.comparison.title, { page: 'compare' }, META[locale].compare.description, 'UtilitiesApplication'), crumbs(locale, [t.nav.compare, { page: 'compare' }])] }),
    page('saved', { noindex: true, picture: `${locale}-home` }),
    page('loan', { jsonLd: [app(t.loan.title, { page: 'loan' }, META[locale].loan.description, 'FinanceApplication'), { '@type': 'FAQPage', mainEntity: t.loan.questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }, crumbs(locale, [t.nav.loan, { page: 'loan' }])] }),
    page('guides', { jsonLd: [{ '@type': 'CollectionPage', name: t.guides.title, url: url(pathOf(locale, { page: 'guides' })), inLanguage: locale, mainEntity: { '@type': 'ItemList', itemListElement: GUIDES.map((id, index) => ({ '@type': 'ListItem', position: index + 1, name: guideTitles[locale][id].title, url: url(pathOf(locale, { page: 'guide', id })) })) } }, crumbs(locale, [t.foot.guides, { page: 'guides' }])] }),
    ...GUIDES.map((id): PageDef => {
      const info = guideTitles[locale][id];
      const view: View = { page: 'guide', id };
      const path = pathOf(locale, view);
      return {
        locale, view, path, title: info.seoTitle, description: info.description, picture: `${locale}-${id}`, pictureAlt: info.title, lastmod: LAST,
        jsonLd: [{ '@type': 'Article', headline: info.title, description: info.description, url: url(path), mainEntityOfPage: url(path), image: url(`/og/${locale}-${id}.jpg`), datePublished: LAST, dateModified: LAST, inLanguage: locale, author: maker, publisher: maker, ...(info.sources.length ? { citation: info.sources.map(([, address]) => address) } : {}) }, crumbs(locale, [t.foot.guides, { page: 'guides' }], [info.short, view])],
      };
    }),
    page('about', { jsonLd: [{ '@type': 'AboutPage', name: t.about.title, url: url(pathOf(locale, { page: 'about' })), inLanguage: locale, author: maker }, crumbs(locale, [t.nav.about, { page: 'about' }])] }),
    // The invented flats can be opened and shared, but they are not offers, so search engines are asked to leave them out.
    ...flats.map((flat): PageDef => ({
      locale, view: { page: 'flat', id: flat.id }, path: pathOf(locale, { page: 'flat', id: flat.id }), noindex: true, picture: `${locale}-flats`, pictureAlt: META[locale].flats.title.replace(/ \| Rent App$/, ''), lastmod: LAST, jsonLd: [],
      title: `${t.flat} ${flat.number}, ${t.type[flat.type].toLowerCase()} | Rent App`,
      description: `${t.demo.short}. ${t.flat} ${flat.number}: ${t.type[flat.type].toLowerCase()}, ${area(locale, flat.area)}, ${t.floorLow(flat.floor)}, ${money(locale, flat.price)}${flat.offer === 'rent' ? ` ${t.month}` : ''}.`,
    })),
  ];
}
export const pages: PageDef[] = LOCALES.flatMap(pagesOf);
export const missing: PageDef = { path: '/404.html', locale: 'en', view: { page: 'missing' }, ...META.en.missing, picture: 'en-home', pictureAlt: SITE.name, lastmod: LAST, noindex: true, jsonLd: [] };

const mark = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

/** The complete document. `assets` are the tags of the styles and scripts, which differ between development and the build. */
export async function renderDocument(page: PageDef, assets: string, policy: string, themeScript: string): Promise<string> {
  const { locale, view } = page;
  const body = view.page === 'guide' ? guideBody(locale, view.id) : '';
  const html = await renderToString(createSSRApp(App, { page: { locale, view, text: TEXT[locale] }, content: PAGES[view.page], body }));
  const picture = url(`/og/${page.picture}.jpg`);
  const tag = (name: string, value: string) => `<meta property="${name}" content="${escapeHtml(value)}">`;
  const languages = view.page === 'missing' ? [] : [...LOCALES.map((item) => `<link rel="alternate" hreflang="${item}" href="${url(pathOf(item, view))}">`), `<link rel="alternate" hreflang="x-default" href="${url(pathOf('en', view))}">`];
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>${themeScript}</script>
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${url(page.path)}">\n<meta name="robots" content="max-image-preview:large">\n${languages.join('\n')}`}
${[tag('og:type', view.page === 'guide' ? 'article' : 'website'), tag('og:site_name', SITE.name), tag('og:locale', locale === 'pl' ? 'pl_PL' : 'en_GB'), tag('og:title', page.title.replace(/ \| Rent App$/, '')), tag('og:description', page.description), tag('og:url', url(page.path)), tag('og:image', picture), tag('og:image:width', '1200'), tag('og:image:height', '630'), tag('og:image:alt', page.pictureAlt)].join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14242b" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/rent-sans.woff2" as="font" type="font/woff2" crossorigin>
${assets}
<script src="/pwa.js" defer></script>
${page.jsonLd.length ? `<script type="application/ld+json">${mark({ '@context': 'https://schema.org', '@graph': page.jsonLd })}</script>` : ''}
</head>
<body>
<div id="app">${html}</div>
<script type="application/json" id="page-data">${mark({ locale, view })}</script>
</body>
</html>
`;
}

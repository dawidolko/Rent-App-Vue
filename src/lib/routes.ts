/* Every address of the site, in both languages. Pages, menus, the sitemap and the language switch take them from here.
   sameView: The same view, with what a link needs. */
export type Locale = 'en' | 'pl';
export const LOCALES: Locale[] = ['en', 'pl'];
export const GUIDES = ['plan', 'sun', 'costs', 'renting'] as const;
export type GuideId = (typeof GUIDES)[number];
export type View =
  | { page: 'home' | 'flats' | 'compare' | 'saved' | 'loan' | 'guides' | 'about' | 'missing' }
  | { page: 'flat'; id: string }
  | { page: 'guide'; id: GuideId };

const PARTS: Record<Locale, Record<Exclude<View['page'], 'missing' | 'flat' | 'guide'>, string>> = {
  en: { home: '', flats: 'flats/', compare: 'compare/', saved: 'saved/', loan: 'mortgage-calculator/', guides: 'guides/', about: 'about/' },
  pl: { home: '', flats: 'mieszkania/', compare: 'porownanie/', saved: 'zapisane/', loan: 'kalkulator-kredytu-hipotecznego/', guides: 'poradniki/', about: 'o-projekcie/' },
};
const GUIDE_PARTS: Record<Locale, Record<GuideId, string>> = {
  en: { plan: 'how-to-read-a-floor-plan', sun: 'apartment-orientation-and-sunlight', costs: 'costs-of-buying-a-flat-in-poland', renting: 'renting-a-flat-in-poland-checklist' },
  pl: { plan: 'jak-czytac-rzut-mieszkania', sun: 'strony-swiata-i-naslonecznienie-mieszkania', costs: 'koszty-zakupu-mieszkania', renting: 'wynajem-mieszkania-na-co-uwazac' },
};

export function pathOf(locale: Locale, view: View): string {
  const root = locale === 'en' ? '/' : '/pl/';
  if (view.page === 'missing') return '/404.html';
  if (view.page === 'flat') return `${root}${PARTS[locale].flats}${view.id}/`;
  if (view.page === 'guide') return `${root}${PARTS[locale].guides}${GUIDE_PARTS[locale][view.id]}/`;
  return root + PARTS[locale][view.page];
}
export const sameView = (one: View, two: View) => one.page === two.page && ('id' in one ? one.id : '') === ('id' in two ? two.id : '');

export const SITE = {
  origin: 'https://rent.dawidolko.pl',
  name: 'Rent App',
  source: 'https://github.com/dawidolko/Rent-App-Vue',
  sponsors: 'https://github.com/sponsors/dawidolko',
  coffee: 'https://buycoffee.to/dawidolko',
  maker: { name: 'Dawid Olko', url: 'https://dawidolko.pl' },
};

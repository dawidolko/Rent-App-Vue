/* What every component may ask for: the language, its texts and the current view. */
import { inject, type InjectionKey } from 'vue';
import type { Text } from '../content/en.ts';
import { area, money, number } from './format.ts';
import { pathOf, type Locale, type View } from './routes.ts';

export interface Page { locale: Locale; view: View; text: Text }
export const PAGE: InjectionKey<Page> = Symbol('page');

export function usePage() {
  const page = inject(PAGE)!;
  return {
    ...page,
    t: page.text,
    to: (view: View) => pathOf(page.locale, view),
    money: (value: number, digits = 0) => money(page.locale, value, digits),
    area: (value: number) => area(page.locale, value),
    number: (value: number, digits = 0) => number(page.locale, value, digits),
  };
}
/** A short message at the bottom of the screen; `href` adds a link to it. */
export const notify = (text: string, link?: { text: string; href: string }) => dispatchEvent(new CustomEvent('rentapp:notice', { detail: { text, link } }));

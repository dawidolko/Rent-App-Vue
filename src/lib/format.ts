/* Numbers the way each language writes them. The amounts are in zloty in both.
   number: "always", because Polish leaves four digits together by default and 3 150 next to 11 900 looks like
   a mistake.
   money: The spaces do not break, so an amount never loses its currency at the end of a line. */
import type { Locale } from './routes.ts';

const TAG: Record<Locale, string> = { en: 'en-GB', pl: 'pl-PL' };
export const number = (locale: Locale, value: number, digits = 0) => new Intl.NumberFormat(TAG[locale], { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: 'always' as unknown as boolean }).format(value);
export const money = (locale: Locale, value: number, digits = 0) => (locale === 'en' ? `PLN\u00a0${number(locale, value, digits)}` : `${number(locale, value, digits)}\u00a0zł`);
export const area = (locale: Locale, value: number) => `${number(locale, value, 1)}\u00a0m²`;
export const hour = (value: number) => `${Math.floor(value)}:${String(Math.round((value % 1) * 60)).padStart(2, '0')}`;
export function readNumber(text: string): number | null {
  const plain = text.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  return /^\d+(\.\d*)?$/.test(plain) ? Number(plain) : null;
}

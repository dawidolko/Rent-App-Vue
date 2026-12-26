/*
 * A home loan as arithmetic: instalments, interest and a schedule year by year. The rate is always the visitor's own number;
 * this file knows no bank and no offer. Fees, insurance and changes of the rate are not counted.
 * equalInstalment: The equal instalment: K r / (1 - (1 + r)^-n), where r is the monthly rate. Without
 * interest it is K / n.
 * repay: Pays the loan off month by month. `extra` is paid every month on top and shortens the loan.
 * VAT: One-time costs of buying a flat in Poland, checked on 24 December 2026: the notary's highest fee
 * (Dz.U. 2004 poz. 1564 with the change Dz.U. 2026 poz. 1370, in force since 5 November 2026), court fees
 * (Dz.U. 2005 poz. 1398, art. 42 and 44) and the tax on civil law transactions (Dz.U. 2000 poz. 959, art. 7
 * and 9).
 * notaryFee: Highest net fee for the deed of sale of a flat: half of the general rate.
 * Above five million the general rate is counted differently; the example does not go there.
 */
export type LoanKind = 'equal' | 'falling';
export interface Loan { amount: number; years: number; rate: number; kind: LoanKind; extra: number }
export interface LoanYear { year: number; interest: number; capital: number; left: number }
export interface LoanResult { first: number; last: number; months: number; interest: number; total: number; years: LoanYear[] }

export function equalInstalment(amount: number, months: number, rate: number): number {
  const r = rate / 100 / 12;
  return r === 0 ? amount / months : (amount * r) / (1 - (1 + r) ** -months);
}

export function repay({ amount, years, rate, kind, extra }: Loan): LoanResult {
  const months = Math.round(years * 12);
  const r = rate / 100 / 12;
  const equal = equalInstalment(amount, months, rate);
  const table: LoanYear[] = [];
  let left = amount;
  let interest = 0;
  let first = 0;
  let last = 0;
  let month = 0;
  while (left > 0.005 && month < months) {
    const due = left * r;
    const planned = kind === 'equal' ? equal - due : amount / months;
    const capital = Math.min(left, planned + extra);
    if (month === 0) first = planned + due;
    last = capital + due;
    left -= capital;
    interest += due;
    if (month % 12 === 0) table.push({ year: month / 12 + 1, interest: 0, capital: 0, left: 0 });
    const row = table[table.length - 1];
    row.interest += due;
    row.capital += capital;
    row.left = Math.max(0, left);
    month += 1;
  }
  return { first, last, months: month, interest, total: amount + interest, years: table };
}

export const VAT = 0.23;
export function notaryFee(price: number): number {
  const steps: [above: number, base: number, share: number][] = [[2_000_000, 6770, 0.0025], [1_000_000, 4770, 0.002], [60_000, 1010, 0.004], [30_000, 710, 0.01], [10_000, 310, 0.02], [3000, 100, 0.03]];
  const step = steps.find(([above]) => price > above);
  const full = step ? step[1] + (price - step[0]) * step[2] : 100;
  return full / 2;
}
export type Seller = 'developer' | 'person';
export interface BuyingCosts { tax: number; notary: number; entry: number; register: number; mortgage: number; mortgageTax: number; application: number; total: number }
export function buyingCosts({ price, seller, first, loan }: { price: number; seller: Seller; first: boolean; loan: boolean }): BuyingCosts {
  const cost = {
    tax: seller === 'person' && !first ? Math.round(price * 0.02) : 0,
    notary: Math.round(notaryFee(price) * (1 + VAT)),
    entry: 200,
    register: seller === 'developer' ? 100 : 0,
    mortgage: loan ? 200 : 0,
    mortgageTax: loan ? 19 : 0,
    application: Math.round(300 * (1 + VAT)),
  };
  return { ...cost, total: Object.values(cost).reduce((sum, value) => sum + value, 0) };
}

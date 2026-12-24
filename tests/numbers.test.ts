/* The numbers people rely on: instalments, one-time costs, the sun, formats. Expected values were counted apart from this code. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hour, money, number, readNumber } from '../src/lib/format.ts';
import { buyingCosts, equalInstalment, notaryFee, repay } from '../src/lib/loan.ts';
import { anySun, lightOn, sunAt, sunHours } from '../src/lib/sun.ts';

const near = (value: number, wanted: number, by: number) => assert.ok(Math.abs(value - wanted) <= by, `${value} is not ${wanted}`);

test('equal instalment', () => {
  near(equalInstalment(520_000, 300, 7), 3675.25, 0.01);
  near(equalInstalment(100_000, 12, 12), 8884.88, 0.01);
  assert.equal(equalInstalment(120_000, 120, 0), 1000);
});

for (const kind of ['equal', 'falling'] as const) test(`${kind} instalments pay back exactly the loan`, () => {
  const loan = repay({ amount: 400_000, years: 20, rate: 6.5, kind, extra: 0 });
  near(loan.years.reduce((sum, year) => sum + year.capital, 0), 400_000, 0.01);
  near(loan.years.reduce((sum, year) => sum + year.interest, 0), loan.interest, 0.01);
  assert.equal(loan.months, 240);
  near(loan.years.at(-1)!.left, 0, 0.01);
});

test('falling instalments: the first is higher, the interest lower, by the closed formula', () => {
  const [equal, falling] = (['equal', 'falling'] as const).map((kind) => repay({ amount: 300_000, years: 25, rate: 7, kind, extra: 0 }));
  assert.ok(falling.first > equal.first && falling.interest < equal.interest);
  near(falling.interest, (300_000 * (0.07 / 12) * 301) / 2, 0.01);
});

test('extra payments shorten the loan and save interest', () => {
  const plain = repay({ amount: 520_000, years: 25, rate: 7, kind: 'equal', extra: 0 });
  const quick = repay({ amount: 520_000, years: 25, rate: 7, kind: 'equal', extra: 500 });
  assert.ok(quick.months < plain.months && quick.interest < plain.interest);
  near(quick.years.reduce((sum, year) => sum + year.capital, 0), 520_000, 0.01);
});

test('a loan of nothing costs nothing', () => {
  assert.deepEqual(repay({ amount: 0, years: 10, rate: 7, kind: 'equal', extra: 0 }).years, []);
});

test('highest notary fee, half of the general rate', () => {
  assert.equal(notaryFee(650_000), 1685);
  assert.equal(notaryFee(60_000), 505);
  assert.equal(notaryFee(1_000_000), 2385);
  assert.equal(notaryFee(2_000_000), 3385);
});

test('one-time costs of the examples in the guide', () => {
  assert.equal(buyingCosts({ price: 650_000, seller: 'person', first: true, loan: true }).total, 2861);
  const second = buyingCosts({ price: 650_000, seller: 'person', first: false, loan: true });
  assert.equal(second.tax, 13_000);
  assert.equal(second.total, 15_861);
  assert.equal(buyingCosts({ price: 650_000, seller: 'developer', first: false, loan: false }).tax, 0);
});

test('the sun stands where tables put it', () => {
  near(sunAt('june', 12).height, 61.44, 0.01);
  near(sunAt('december', 12).height, 14.56, 0.01);
  near(sunAt('march', 6).azimuth, 90, 0.01);
  near(sunAt('march', 18).azimuth, 270, 0.01);
});

test('hours of sun for each side', () => {
  assert.deepEqual(sunHours('north', 'december'), []);
  assert.equal(sunHours('north', 'june').length, 2);
  assert.ok(sunHours('south', 'march')[0][0] < 7);
  assert.equal(lightOn('east', sunAt('march', 18)), 0);
  assert.ok(anySun(['south', 'east'], 'june') > anySun(['south'], 'june'));
});

test('numbers in both languages', () => {
  assert.equal(money('en', 3150), 'PLN\u00a03,150');
  assert.equal(money('pl', 3150), '3\u00a0150\u00a0zł');
  assert.equal(number('pl', 45.8, 1), '45,8');
  assert.equal(hour(9.5), '9:30');
});

test('numbers the way people type them', () => {
  assert.equal(readNumber('650 000'), 650_000);
  assert.equal(readNumber('7,25'), 7.25);
  assert.equal(readNumber('12.'), 12);
  for (const text of ['', 'abc', '-5', '1e9', '7,2,5']) assert.equal(readNumber(text), null, text);
});

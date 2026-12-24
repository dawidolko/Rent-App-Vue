/* Filters of the list and the way through the address, together with the short lists kept in the browser. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flats } from '../src/lib/building.ts';
import { AREA, countFilters, fromQuery, listed, NO_FILTERS, PRICE, toQuery, type Filters } from '../src/lib/list.ts';
import { setCompared, store, toggleCompared, toggleSaved } from '../src/lib/store.ts';

const free = flats.filter((flat) => flat.state === 'free');

test('without filters the list has every free flat, and all of them on demand', () => {
  assert.equal(listed(flats, NO_FILTERS).length, free.length);
  assert.equal(listed(flats, { ...NO_FILTERS, all: true }).length, flats.length);
  assert.equal(toQuery(NO_FILTERS), '');
  assert.equal(countFilters(NO_FILTERS), 0);
});

test('the sliders reach every flat', () => {
  for (const flat of flats) {
    const [low, high] = PRICE[flat.offer].bounds;
    assert.ok(flat.price >= low && flat.price <= high, `${flat.id}: ${flat.price}`);
    assert.ok(flat.area >= AREA[0] && flat.area <= AREA[1], `${flat.id}: ${flat.area}`);
  }
});

test('an order by price keeps rents and prices apart', () => {
  for (const order of ['cheap', 'dear'] as const) {
    const offers = listed(flats, { ...NO_FILTERS, order }).map((flat) => flat.offer);
    assert.equal(offers.lastIndexOf('sale') + 1, offers.indexOf('rent'));
  }
});

test('a view survives the way through the address', () => {
  const view: Filters = { offer: 'rent', rooms: [2, 3], area: [40, 65], price: [2200, 3300], floors: [1, 5], side: 'south', outdoor: ['balcony'], finished: true, all: true, order: 'large' };
  assert.deepEqual(fromQuery(toQuery(view)), view);
  assert.equal(countFilters(view), 9);
  for (const flat of listed(flats, view)) assert.ok(flat.offer === 'rent' && [2, 3].includes(flat.rooms) && flat.price <= 3300 && flat.sides.includes('south'), flat.id);
});

test('nonsense in the address is ignored', () => {
  assert.deepEqual(fromQuery('?offer=gift&rooms=9.x&area=90-10&price=1-2&floor=a&side=up&outside=pool&order=best'), NO_FILTERS);
  assert.deepEqual(fromQuery('?floor=3-99').floors, [3, 6]);
});

test('up to three flats are compared, unknown ones never', () => {
  setCompared(['3-02', 'x', '4-01']);
  assert.deepEqual(store.compared, ['3-02', '4-01']);
  assert.equal(toggleCompared('5-02'), 'added');
  assert.equal(toggleCompared('5-03'), 'full');
  assert.equal(toggleCompared('3-02'), 'removed');
  assert.equal(store.compared.length, 2);
  assert.equal(toggleSaved('3-02'), true);
  assert.equal(toggleSaved('3-02'), false);
});

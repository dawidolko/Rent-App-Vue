/* The building as data: areas that fit the walls, plans without holes, prices that follow the rule, and names that do not cover doors.
   top: The sun stands in the south, so the shadow falls to the north, which is up on the picture. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEPTH, drawnWidth, FLAT_DEPTH, flatById, flats, furnitureOf, monthly, openingsOf, outdoorOf, priceForMetre, roomsOf, widthOf, type Point } from '../src/lib/building.ts';
import { labelSpot } from '../src/lib/label.ts';
import { closedFloor, cutFloor, project, shadow, viewBox } from '../src/lib/view.ts';

const size = (shape: Point[]) => Math.abs(shape.reduce((sum, [x, y], index) => { const [nx, ny] = shape[(index + 1) % shape.length]; return sum + x * ny - nx * y; }, 0)) / 2;

test('there are 36 flats with numbers of their own', () => {
  assert.equal(flats.length, 36);
  assert.equal(new Set(flats.map((flat) => flat.id)).size, 36);
  assert.equal(flatById('3-04')!.number, '3.04');
  assert.equal(flatById('9-99'), undefined);
});

test('rooms fill the whole flat without gaps and overlaps', () => {
  for (const flat of flats) {
    const sum = roomsOf(flat).reduce((all, room) => all + size(room.shape), 0);
    assert.ok(Math.abs(sum - widthOf(flat) * FLAT_DEPTH) < 0.01, `${flat.id}: ${sum}`);
  }
});

test('the area of a flat is the sum of its rooms and smaller than the space between the outer walls', () => {
  for (const flat of flats) {
    assert.ok(Math.abs(roomsOf(flat).reduce((all, room) => all + room.area, 0) - flat.area) < 0.05, flat.id);
    assert.ok(flat.area < widthOf(flat) * FLAT_DEPTH);
  }
});

test('flats of one floor do not overlap and stay inside the house', () => {
  for (const floor of [0, 1, 6]) for (const side of ['south', 'north']) {
    const row = flats.filter((flat) => flat.floor === floor && flat.place.side === side).sort((a, b) => a.place.x - b.place.x);
    row.forEach((flat, index) => { if (index) assert.ok(flat.place.x >= row[index - 1].place.x + widthOf(row[index - 1]) - 0.001, flat.id); });
    for (const flat of row) for (const [x, y] of roomsOf(flat).flatMap((room) => room.shape)) assert.ok(x >= 0 && x <= 30 && y >= 0 && y <= DEPTH, flat.id);
  }
});

test('furniture stands inside the walls', () => {
  for (const flat of flats) for (const thing of furnitureOf(flat)) {
    assert.ok(thing.x >= flat.place.x && thing.x + thing.w <= flat.place.x + widthOf(flat) + 0.001, `${flat.id} ${thing.kind}`);
  }
});

test('every flat has a front door, and a corner flat has windows on two sides', () => {
  for (const flat of flats) {
    const openings = openingsOf(flat);
    assert.equal(openings.filter((gap) => gap.kind === 'entry').length, 1, flat.id);
    const sides = new Set(openings.filter((gap) => gap.kind === 'window').map((gap) => (gap.a[0] === gap.b[0] ? 'end' : 'long')));
    assert.equal(sides.size, flat.sides.length, flat.id);
  }
});

test('prices rise with the floor, and a rent is a monthly amount', () => {
  const twins = flats.filter((flat) => flat.offer === 'sale' && flat.type === 'two' && flat.floor > 0 && flat.place.x === 0);
  twins.slice(1).forEach((flat, index) => assert.ok(flat.price > twins[index].price));
  for (const flat of flats) {
    assert.ok(flat.offer === 'sale' ? flat.price > 300_000 : flat.price < 5000, flat.id);
    if (flat.offer === 'sale') assert.ok(priceForMetre(flat) > 11_000 && priceForMetre(flat) < 17_000, flat.id);
    assert.equal(monthly(flat), flat.price + flat.fee);
  }
});

test('the outdoor area is the size that is drawn', () => {
  for (const flat of flats) {
    const { from, to } = outdoorOf(flat);
    assert.ok(Math.abs(Math.abs((to[0] - from[0]) * (to[1] - from[1])) - flat.outdoorArea) < 0.06, flat.id);
  }
  assert.ok(drawnWidth(flatById('6-01')!) > drawnWidth(flatById('4-01')!));
});

test('the view turns the house round its middle', () => {
  const [x, y] = project([0, 0, 0], false);
  assert.deepEqual(project([30, 14, 0], true), [x, y]);
  assert.ok(project([0, 0, 3], false)[1] < y, 'up is up');
});

test('a closed floor shows the windows of the flats on the visible sides only', () => {
  const south = closedFloor(3, false).glass.map((pane) => pane.id);
  const north = closedFloor(3, true).glass.map((pane) => pane.id);
  assert.ok(south.includes('3-02') && !south.includes('3-05'));
  assert.ok(north.includes('3-05') && !north.includes('3-02'));
});

test('an open floor has a tile for each of its flats', () => {
  for (const floor of [0, 3, 6]) assert.equal(cutFloor(floor, false).tiles.length, flats.filter((flat) => flat.floor === floor).length);
});

test('there is no shadow at night, and a lower house throws a shorter one', () => {
  assert.equal(shadow({ height: -3, azimuth: 20 }, false), '');
  const top = (path: string) => Math.min(...path.slice(1, -1).split('L').map((point) => Number(point.split(' ')[1])));
  const sun = { height: 40, azimuth: 180 };
  assert.ok(top(shadow(sun, false)) < top(shadow(sun, false, 4)));
  assert.notEqual(viewBox(1, true), viewBox(1, false));
});

test('a name moves away from the bed and from the door', () => {
  const room = { x: 0, y: 0, w: 4, h: 4 };
  assert.deepEqual(labelSpot([room], { w: 1, h: 0.6 }, [], []), [2, 2]);
  const [, y] = labelSpot([room], { w: 1, h: 0.6 }, [{ x: 0, y: 1, w: 4, h: 2 }], []);
  assert.ok(y < 1 || y > 3, `${y}`);
  const [x] = labelSpot([room], { w: 1, h: 0.6 }, [], [{ x: 1, y: 0, w: 3, h: 4 }]);
  assert.ok(x < 1);
});

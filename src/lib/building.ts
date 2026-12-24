/*
 * The building as data: every room is a shape in metres, and areas, plans, the drawing of the house and prices follow from it.
 * x runs east and y runs north from the south-west corner; a floor is 30 by 14 metres. Everything here is invented.
 */
export type Point = [x: number, y: number];
export type RoomKind = 'living' | 'studio' | 'bedroom' | 'kitchen' | 'hall' | 'bath' | 'wc' | 'storage';
export type FlatType = 'studio' | 'two' | 'three' | 'four';
export type Offer = 'sale' | 'rent';
export type State = 'free' | 'reserved' | 'taken';
export type Side = 'south' | 'north' | 'east' | 'west';
export type Outdoor = 'balcony' | 'garden' | 'terrace';
export type FurnitureKind = 'bed' | 'sofa' | 'table' | 'counter' | 'tub' | 'shower' | 'toilet' | 'basin' | 'wardrobe' | 'desk';

interface RoomDef { kind: RoomKind; shape: Point[] }
/** A door or an opening in a wall. In a wall along the facade `at` is the depth and from/to run along it; in a cross wall the other way round. */
interface Gap { wall: 'along' | 'across'; at: number; from: number; to: number; open?: boolean }
interface Thing { kind: FurnitureKind; box: [u: number, v: number, w: number, h: number] }
interface TypeDef { width: number; rooms: RoomDef[]; doors: Gap[]; windows: [from: number, to: number][]; things: Thing[]; outside: [from: number, to: number] }

export const WIDTH = 30;
export const DEPTH = 14;
export const FLAT_DEPTH = 6.2;
export const FLOOR_HEIGHT = 3;
export const FLOORS = 7;
export const TOP = FLOORS - 1;
/** Stairs and lift, on the north side of the corridor. */
export const CORE: [x0: number, x1: number] = [13.2, 18];
/** The top floor is narrower; the rest of the roof is terraces. */
export const TOP_SPAN: [x0: number, x1: number] = [4, 26];
/** Half of a partition wall is taken from each side of a room. */
const WALL = 0.06;

const box = (u0: number, v0: number, u1: number, v1: number): Point[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/* Local coordinates of a flat: u runs along the facade from the living room, v runs from the windows to the corridor. */
const TYPES: Record<FlatType, TypeDef> = {
  studio: {
    width: 5.2,
    rooms: [
      { kind: 'studio', shape: box(0, 0, 5.2, 4) },
      { kind: 'hall', shape: box(0, 4, 2.9, 6.2) },
      { kind: 'bath', shape: box(2.9, 4, 5.2, 6.2) },
    ],
    doors: [{ wall: 'along', at: 4, from: 1.5, to: 2.4 }, { wall: 'across', at: 2.9, from: 4.9, to: 5.7 }, { wall: 'along', at: 6.2, from: 0.9, to: 1.9 }],
    windows: [[1.2, 4]],
    things: [
      { kind: 'bed', box: [0.15, 0.5, 2, 1.5] }, { kind: 'counter', box: [2.75, 3.34, 2.38, 0.6] }, { kind: 'table', box: [3.6, 1.4, 0.9, 0.9] },
      { kind: 'wardrobe', box: [0.08, 4.1, 0.6, 1.6] }, { kind: 'shower', box: [4.2, 5.2, 0.9, 0.9] }, { kind: 'toilet', box: [4.3, 4.15, 0.4, 0.62] }, { kind: 'basin', box: [3.3, 4.1, 0.6, 0.45] },
    ],
    outside: [1, 4.2],
  },
  two: {
    width: 8,
    rooms: [
      { kind: 'living', shape: box(0, 0, 4.8, 4) },
      { kind: 'bedroom', shape: box(4.8, 0, 8, 4) },
      { kind: 'kitchen', shape: box(0, 4, 2.4, 6.2) },
      { kind: 'hall', shape: box(2.4, 4, 5.9, 6.2) },
      { kind: 'bath', shape: box(5.9, 4, 8, 6.2) },
    ],
    doors: [{ wall: 'along', at: 4, from: 0.3, to: 2.1, open: true }, { wall: 'along', at: 4, from: 3, to: 3.9 }, { wall: 'along', at: 4, from: 4.95, to: 5.75 }, { wall: 'across', at: 5.9, from: 4.9, to: 5.7 }, { wall: 'along', at: 6.2, from: 3.3, to: 4.3 }],
    windows: [[1, 4], [5.7, 7.2]],
    things: [
      { kind: 'sofa', box: [0.15, 0.9, 0.9, 2] }, { kind: 'table', box: [2.7, 1.5, 1.4, 0.9] }, { kind: 'counter', box: [0.08, 4.1, 0.6, 2] }, { kind: 'counter', box: [0.68, 5.52, 1.6, 0.6] },
      { kind: 'bed', box: [5.9, 1.2, 2, 1.6] }, { kind: 'wardrobe', box: [6, 3.35, 1.9, 0.58] }, { kind: 'wardrobe', box: [4.7, 5.55, 1.1, 0.58] },
      { kind: 'tub', box: [6.2, 5.42, 1.7, 0.7] }, { kind: 'toilet', box: [7.35, 4.15, 0.4, 0.62] }, { kind: 'basin', box: [6.4, 4.1, 0.6, 0.45] },
    ],
    outside: [0.8, 4.4],
  },
  three: {
    width: 11,
    rooms: [
      { kind: 'living', shape: box(0, 0, 4.8, 4) },
      { kind: 'bedroom', shape: box(4.8, 0, 8.1, 4) },
      { kind: 'bedroom', shape: box(8.1, 0, 11, 4) },
      { kind: 'kitchen', shape: box(0, 4, 2.6, 6.2) },
      { kind: 'hall', shape: [[2.6, 4], [9.1, 4], [9.1, 5.1], [4.6, 5.1], [4.6, 6.2], [2.6, 6.2]] },
      { kind: 'storage', shape: box(4.6, 5.1, 6.9, 6.2) },
      { kind: 'wc', shape: box(6.9, 5.1, 9.1, 6.2) },
      { kind: 'bath', shape: box(9.1, 4, 11, 6.2) },
    ],
    doors: [
      { wall: 'along', at: 4, from: 0.3, to: 2.3, open: true }, { wall: 'along', at: 4, from: 3.2, to: 4.1 }, { wall: 'along', at: 4, from: 5, to: 5.8 }, { wall: 'along', at: 4, from: 8.2, to: 9 },
      { wall: 'along', at: 5.1, from: 5.4, to: 6.1 }, { wall: 'along', at: 5.1, from: 7.1, to: 7.8 }, { wall: 'across', at: 9.1, from: 4.15, to: 4.95 }, { wall: 'along', at: 6.2, from: 3.1, to: 4.1 },
    ],
    windows: [[1, 4], [5.6, 7.2], [8.8, 10.2]],
    things: [
      { kind: 'sofa', box: [0.15, 0.9, 0.9, 2.1] }, { kind: 'table', box: [2.6, 1.5, 1.6, 0.9] }, { kind: 'counter', box: [0.08, 4.1, 0.6, 2] }, { kind: 'counter', box: [0.68, 5.52, 1.8, 0.6] },
      { kind: 'bed', box: [6, 1.2, 2, 1.6] }, { kind: 'wardrobe', box: [6.1, 3.35, 1.9, 0.58] },
      { kind: 'bed', box: [8.98, 1.3, 1.95, 0.9] }, { kind: 'desk', box: [8.2, 0.5, 0.6, 1.3] }, { kind: 'wardrobe', box: [9.4, 3.35, 1.5, 0.58] },
      { kind: 'toilet', box: [8.35, 5.4, 0.62, 0.4] }, { kind: 'tub', box: [9.25, 5.42, 1.67, 0.7] }, { kind: 'basin', box: [10.35, 4.3, 0.5, 0.7] },
    ],
    outside: [0.8, 4.4],
  },
  four: {
    width: 12,
    rooms: [
      { kind: 'living', shape: box(0, 0, 4.4, 4) },
      { kind: 'bedroom', shape: box(4.4, 0, 7, 4) },
      { kind: 'bedroom', shape: box(7, 0, 9.4, 4) },
      { kind: 'bedroom', shape: box(9.4, 0, 12, 4) },
      { kind: 'kitchen', shape: box(0, 4, 2.5, 6.2) },
      { kind: 'hall', shape: [[2.5, 4], [10.3, 4], [10.3, 5.1], [4.4, 5.1], [4.4, 6.2], [2.5, 6.2]] },
      { kind: 'storage', shape: box(4.4, 5.1, 7.2, 6.2) },
      { kind: 'wc', shape: box(7.2, 5.1, 10.3, 6.2) },
      { kind: 'bath', shape: box(10.3, 4, 12, 6.2) },
    ],
    doors: [
      { wall: 'along', at: 4, from: 0.3, to: 2.2, open: true }, { wall: 'along', at: 4, from: 3, to: 3.9 }, { wall: 'along', at: 4, from: 4.55, to: 5.35 }, { wall: 'along', at: 4, from: 7.15, to: 7.95 }, { wall: 'along', at: 4, from: 9.45, to: 10.2 },
      { wall: 'along', at: 5.1, from: 5.4, to: 6.1 }, { wall: 'along', at: 5.1, from: 7.4, to: 8.1 }, { wall: 'across', at: 10.3, from: 4.15, to: 4.95 }, { wall: 'along', at: 6.2, from: 2.9, to: 3.9 },
    ],
    windows: [[1, 3.8], [5, 6.4], [7.5, 8.9], [10, 11.4]],
    things: [
      { kind: 'sofa', box: [0.15, 0.9, 0.9, 2.1] }, { kind: 'table', box: [2.4, 1.5, 1.6, 0.9] }, { kind: 'counter', box: [0.08, 4.1, 0.6, 2] }, { kind: 'counter', box: [0.68, 5.52, 1.7, 0.6] },
      { kind: 'bed', box: [4.95, 1.1, 2, 1.6] }, { kind: 'wardrobe', box: [5.6, 3.35, 1.3, 0.58] },
      { kind: 'bed', box: [8.42, 1, 0.9, 1.95] }, { kind: 'desk', box: [7.08, 0.8, 0.6, 1.3] }, { kind: 'wardrobe', box: [8.1, 3.35, 1.2, 0.58] },
      { kind: 'bed', box: [11.02, 1, 0.9, 1.95] }, { kind: 'desk', box: [9.48, 0.8, 0.6, 1.3] }, { kind: 'wardrobe', box: [10.4, 3.35, 1.5, 0.58] },
      { kind: 'toilet', box: [9.55, 5.4, 0.62, 0.4] }, { kind: 'basin', box: [8.6, 5.62, 0.6, 0.45] }, { kind: 'tub', box: [10.44, 5.42, 1.48, 0.7] }, { kind: 'basin', box: [11.4, 4.3, 0.5, 0.7] },
    ],
    outside: [0.7, 4],
  },
};
const ROOMS: Record<FlatType, number> = { studio: 1, two: 2, three: 3, four: 4 };

/** Where a flat stands on its floor. A mirrored flat has its living room at the east end. */
interface Place { type: FlatType; x: number; side: 'south' | 'north'; mirror: boolean }
const TYPICAL: Place[] = [
  { type: 'three', x: 0, side: 'south', mirror: false },
  { type: 'two', x: 11, side: 'south', mirror: false },
  { type: 'three', x: 19, side: 'south', mirror: true },
  { type: 'four', x: 18, side: 'north', mirror: true },
  { type: 'studio', x: 8, side: 'north', mirror: false },
  { type: 'two', x: 0, side: 'north', mirror: false },
];
const PENTHOUSE: Place[] = [
  { type: 'three', x: 4, side: 'south', mirror: false },
  { type: 'three', x: 15, side: 'south', mirror: true },
];
const placesOn = (floor: number) => (floor === TOP ? PENTHOUSE : floor === 0 ? TYPICAL.slice(0, 4) : TYPICAL);

/* One letter for a flat, in the order of the numbers. Sale: S free, s reserved, x sold. Rent: R free, r reserved, o let. */
const OFFERS = ['SxRS', 'xRSoxR', 'SxRSxr', 'RSxSRx', 'SsxRSS', 'xSRSxS', 'Sx'];
const LETTERS: Record<string, [Offer, State]> = { S: ['sale', 'free'], s: ['sale', 'reserved'], x: ['sale', 'taken'], R: ['rent', 'free'], r: ['rent', 'reserved'], o: ['rent', 'taken'] };

export interface Room { kind: RoomKind; shape: Point[]; area: number; centre: Point }
export interface Flat {
  /** Address part and key, for example 3-04. */
  id: string;
  /** Number on the door, for example 3.04. */
  number: string;
  floor: number;
  index: number;
  type: FlatType;
  rooms: number;
  area: number;
  offer: Offer;
  state: State;
  /** Whole price for a flat for sale, monthly rent for a flat to rent, in zloty. */
  price: number;
  /** Monthly payment for the building, on top of the rent or after buying. */
  fee: number;
  sides: Side[];
  outdoor: Outdoor;
  outdoorArea: number;
  finished: boolean;
  /** Weeks until the keys; 0 means now. There are no dates, so the example never gets old. */
  weeks: number;
  place: Place;
}

const areaOf = (shape: Point[]) => Math.abs(shape.reduce((sum, [x, y], index) => { const [nx, ny] = shape[(index + 1) % shape.length]; return sum + x * ny - nx * y; }, 0)) / 2;
const around = (shape: Point[]) => shape.reduce((sum, [x, y], index) => { const [nx, ny] = shape[(index + 1) % shape.length]; return sum + Math.abs(nx - x) + Math.abs(ny - y); }, 0);
/** Floor area between the walls. */
const netArea = (shape: Point[]) => Math.round((areaOf(shape) - around(shape) * WALL) * 10) / 10;

/** Turns a point of the flat into a point of the floor. */
export function locate(place: Place, [u, v]: Point): Point {
  const { width } = TYPES[place.type];
  return [place.mirror ? place.x + width - u : place.x + u, place.side === 'south' ? v : DEPTH - v];
}

export function roomsOf(flat: Pick<Flat, 'type' | 'place'>): Room[] {
  return TYPES[flat.type].rooms.map(({ kind, shape }) => {
    // The name of an L-shaped hall goes into its wide part, by the front door.
    const label = shape.length > 4 ? [shape[0], [shape[4][0], shape[5][1]] as Point] : [shape[0], shape[2]];
    const centre: Point = [(label[0][0] + label[1][0]) / 2, (label[0][1] + label[1][1]) / 2];
    return { kind, shape: shape.map((point) => locate(flat.place, point)), area: netArea(shape), centre: locate(flat.place, centre) };
  });
}

/** The end of the building at which the living room stands, or nothing for a flat in the middle. */
const cornerOf = (place: Place, floor: number): Side | undefined => {
  const [west, east] = floor === TOP ? TOP_SPAN : [0, WIDTH];
  if (!place.mirror && place.x === west) return 'west';
  if (place.mirror && place.x + TYPES[place.type].width === east) return 'east';
  return undefined;
};
/** Window in the end wall of a corner flat, as a depth from the facade. */
export const SIDE_WINDOW: [number, number] = [1.1, 2.9];

export interface Opening { a: Point; b: Point; kind: 'window' | 'door' | 'open' | 'entry' }
export function openingsOf(flat: Pick<Flat, 'type' | 'place' | 'floor'>): Opening[] {
  const type = TYPES[flat.type];
  const at = (u: number, v: number) => locate(flat.place, [u, v]);
  const list: Opening[] = type.windows.map(([from, to]) => ({ a: at(from, 0), b: at(to, 0), kind: 'window' }));
  if (cornerOf(flat.place, flat.floor)) list.push({ a: at(0, SIDE_WINDOW[0]), b: at(0, SIDE_WINDOW[1]), kind: 'window' });
  for (const gap of type.doors) {
    const kind = gap.open ? 'open' : gap.at === FLAT_DEPTH ? 'entry' : 'door';
    list.push(gap.wall === 'along' ? { a: at(gap.from, gap.at), b: at(gap.to, gap.at), kind } : { a: at(gap.at, gap.from), b: at(gap.at, gap.to), kind });
  }
  return list;
}

export interface Furniture { kind: FurnitureKind; x: number; y: number; w: number; h: number }
export function furnitureOf(flat: Pick<Flat, 'type' | 'place'>): Furniture[] {
  return TYPES[flat.type].things.map(({ kind, box: [u, v, w, h] }) => {
    const [ax, ay] = locate(flat.place, [u, v]);
    const [bx, by] = locate(flat.place, [u + w, v + h]);
    return { kind, x: Math.min(ax, bx), y: Math.min(ay, by), w, h };
  });
}

/** The balcony, garden or terrace as a rectangle of the floor. */
export function outdoorOf(flat: Pick<Flat, 'type' | 'place' | 'floor'>): { from: Point; to: Point } {
  const { place, floor } = flat;
  const out = place.side === 'south' ? -1 : 1;
  const facade = place.side === 'south' ? 0 : DEPTH;
  if (floor === TOP) return place.mirror ? { from: [TOP_SPAN[1], 0], to: [WIDTH, 7.8] } : { from: [0, 0], to: [TOP_SPAN[0], 7.8] };
  const [from, to] = floor === 0 ? [0.15, TYPES[place.type].width - 0.15] : TYPES[place.type].outside;
  const deep = floor === 0 ? 4 : 1.4;
  return { from: [locate(place, [from, 0])[0], facade], to: [locate(place, [to, 0])[0], facade + out * deep] };
}

function build(floor: number, index: number): Flat {
  const place = placesOn(floor)[index];
  const [offer, state] = LETTERS[OFFERS[floor][index]];
  const number = `${floor}.${String(index + 1).padStart(2, '0')}`;
  const base = { type: place.type, place, floor };
  const area = Math.round(roomsOf(base).reduce((sum, room) => sum + room.area, 0) * 10) / 10;
  const { from, to } = outdoorOf(base);
  const outdoorArea = Math.round(Math.abs((to[0] - from[0]) * (to[1] - from[1])) * 10) / 10;
  const corner = cornerOf(place, floor);
  const small = { studio: 1500, two: 700, three: 0, four: -300 }[place.type];
  const metre = 11900 + floor * 190 + (place.side === 'south' ? 450 : 0) + (corner ? 250 : 0) + small;
  const outdoorRate = floor === TOP ? 3200 : floor === 0 ? 900 : 2500;
  const price = offer === 'sale'
    ? Math.round((area * metre + outdoorArea * outdoorRate) / 1000) * 1000
    : Math.round((area * (43 + floor * 0.8 + small / 110) + 350) / 50) * 50;
  return {
    id: number.replace('.', '-'), number, floor, index, type: place.type, rooms: ROOMS[place.type], area, offer, state, price, place,
    fee: Math.round((area * 9.5) / 10) * 10,
    sides: corner ? [place.side, corner] : [place.side],
    outdoor: floor === TOP ? 'terrace' : floor === 0 ? 'garden' : 'balcony', outdoorArea,
    finished: offer === 'rent' || (floor + index) % 3 === 0,
    weeks: offer === 'rent' ? [0, 4, 0, 2][(floor + index) % 4] : [0, 0, 8, 12][(floor * 2 + index) % 4],
  };
}

export const flats: Flat[] = OFFERS.flatMap((row, floor) => [...row].map((_, index) => build(floor, index)));
export const flatById = (id: string) => flats.find((flat) => flat.id === id);
export const widthOf = (flat: Pick<Flat, 'type'>) => TYPES[flat.type].width;
/** Width of the drawing of a flat with its walls; a roof terrace lies beside the flat and makes it wider. */
export const drawnWidth = (flat: Pick<Flat, 'type' | 'outdoor'>) => widthOf(flat) + 0.6 + (flat.outdoor === 'terrace' ? TOP_SPAN[0] : 0);
export const floorsDown = Array.from({ length: FLOORS }, (_, index) => TOP - index);
export const priceForMetre = (flat: Flat) => Math.round(flat.price / flat.area);
/** What a month costs a tenant. */
export const monthly = (flat: Flat) => flat.price + flat.fee;

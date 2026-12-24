/* The list of flats: filters, order and the way they are kept in the address, so that a view can be sent to somebody. */
import { TOP, type Flat, type Offer, type Side } from './building.ts';

export type Order = 'cheap' | 'dear' | 'large' | 'small' | 'high';
export const ORDERS: Order[] = ['cheap', 'dear', 'large', 'small', 'high'];
export const OUTDOORS = ['balcony', 'garden', 'terrace'] as const;
export const AREA: [number, number] = [30, 70];
/** Bounds of the price slider and its step, separately for buying and renting. */
export const PRICE: Record<Offer, { bounds: [number, number]; step: number }> = { sale: { bounds: [400_000, 1_000_000], step: 10_000 }, rent: { bounds: [2000, 4000], step: 50 } };

export interface Filters {
  offer: Offer | 'all';
  rooms: number[];
  area: [number, number];
  /** Only with one kind of offer: a monthly rent and a whole price have no common scale. */
  price: [number, number] | null;
  floors: [number, number];
  side: Side | '';
  outdoor: string[];
  finished: boolean;
  /** Reserved and sold flats as well. */
  all: boolean;
  order: Order;
}
export const NO_FILTERS: Filters = { offer: 'all', rooms: [], area: AREA, price: null, floors: [0, TOP], side: '', outdoor: [], finished: false, all: false, order: 'cheap' };

const within = (value: number, [low, high]: [number, number]) => value >= low && value <= high;
export function matches(flat: Flat, filters: Filters): boolean {
  return (filters.all || flat.state === 'free')
    && (filters.offer === 'all' || flat.offer === filters.offer)
    && (!filters.rooms.length || filters.rooms.includes(flat.rooms))
    && within(flat.area, filters.area)
    && (!filters.price || filters.offer === 'all' || within(flat.price, filters.price))
    && within(flat.floor, filters.floors)
    && (!filters.side || flat.sides.includes(filters.side))
    && (!filters.outdoor.length || filters.outdoor.includes(flat.outdoor))
    && (!filters.finished || flat.finished);
}
const SORT: Record<Order, (a: Flat, b: Flat) => number> = {
  cheap: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price, large: (a, b) => b.area - a.area, small: (a, b) => a.area - b.area, high: (a, b) => b.floor - a.floor,
};
/** A monthly rent and a whole price have no common scale, so an order by price keeps the two kinds apart. */
const OFFER_ORDER = { sale: 0, rent: 1 };
export const listed = (all: Flat[], filters: Filters) => all.filter((flat) => matches(flat, filters)).sort((a, b) => (filters.order === 'cheap' || filters.order === 'dear' ? OFFER_ORDER[a.offer] - OFFER_ORDER[b.offer] : 0) || SORT[filters.order](a, b) || a.number.localeCompare(b.number));

const same = (one: [number, number], two: [number, number]) => one[0] === two[0] && one[1] === two[1];
/** Number of narrowed criteria, for the badge of the filter button. */
export function countFilters(filters: Filters): number {
  return [filters.offer !== 'all', filters.rooms.length, !same(filters.area, AREA), filters.price, !same(filters.floors, [0, TOP]), filters.side, filters.outdoor.length, filters.finished, filters.all].filter(Boolean).length;
}

export function toQuery(filters: Filters): string {
  const query = new URLSearchParams();
  if (filters.offer !== 'all') query.set('offer', filters.offer);
  if (filters.rooms.length) query.set('rooms', [...filters.rooms].sort().join('.'));
  if (!same(filters.area, AREA)) query.set('area', filters.area.join('-'));
  if (filters.price && filters.offer !== 'all') query.set('price', filters.price.join('-'));
  if (!same(filters.floors, [0, TOP])) query.set('floor', filters.floors.join('-'));
  if (filters.side) query.set('side', filters.side);
  if (filters.outdoor.length) query.set('outside', filters.outdoor.join('.'));
  if (filters.finished) query.set('finished', '1');
  if (filters.all) query.set('all', '1');
  if (filters.order !== 'cheap') query.set('order', filters.order);
  const text = query.toString();
  return text ? `?${text}` : '';
}
/** Reads the address and ignores everything that makes no sense. */
export function fromQuery(text: string): Filters {
  const query = new URLSearchParams(text);
  const pair = (name: string, [low, high]: [number, number]): [number, number] | null => {
    const found = /^(\d+)-(\d+)$/.exec(query.get(name) ?? '');
    if (!found) return null;
    const [from, to] = [Number(found[1]), Number(found[2])].map((value) => Math.min(high, Math.max(low, value)));
    return from <= to ? [from, to] : null;
  };
  const offer = query.get('offer');
  const kind = offer === 'sale' || offer === 'rent' ? offer : 'all';
  const side = query.get('side') as Side;
  const order = query.get('order') as Order;
  return {
    offer: kind,
    rooms: (query.get('rooms') ?? '').split('.').map(Number).filter((value) => value >= 1 && value <= 4),
    area: pair('area', AREA) ?? AREA,
    price: kind === 'all' ? null : pair('price', PRICE[kind].bounds),
    floors: pair('floor', [0, TOP]) ?? [0, TOP],
    side: ['south', 'north', 'east', 'west'].includes(side) ? side : '',
    outdoor: (query.get('outside') ?? '').split('.').filter((value) => (OUTDOORS as readonly string[]).includes(value)),
    finished: query.get('finished') === '1',
    all: query.get('all') === '1',
    order: ORDERS.includes(order) ? order : 'cheap',
  };
}

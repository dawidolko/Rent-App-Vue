/*
 * Draws the building from its data: turns metres into points of an SVG and gives back the paths of every floor.
 * The view is from above, from the south-east; `turn` looks from the opposite corner, so that the north flats can be seen too.
 */
import { CORE, DEPTH, FLAT_DEPTH, FLOOR_HEIGHT, flats, openingsOf, outdoorOf, roomsOf, TOP, TOP_SPAN, WIDTH, type Point, type Side } from './building.ts';

const SCALE = 20;
/** One metre along the front, into the depth and up, on the screen. */
const ALONG: Point = [0.93, 0.21];
const DEEP: Point = [0.53, -0.37];
const UP = 0.9;
/** Height of the walls that stay when the floors above are lifted off. */
const CUT = 1.15;
const FRAME = [-128, -556, 980, 772];
/** The frame of the picture. A still picture of a low floor loses the empty sky of the floors that were lifted off. */
export const viewBox = (floor: number | null, still: boolean) => {
  const [x, y, w, h] = FRAME;
  const empty = still && floor !== null ? (TOP - floor) * FLOOR_HEIGHT * UP * SCALE : 0;
  return `${x} ${y + empty} ${w} ${h - empty}`;
};

export type Spot = [x: number, y: number, z: number];
export function project([x, y, z]: Spot, turn: boolean): Point {
  const a = turn ? WIDTH - x : x;
  const b = turn ? DEPTH - y : y;
  return [(a * ALONG[0] + b * DEEP[0]) * SCALE, (a * ALONG[1] + b * DEEP[1] - z * UP) * SCALE];
}
const round = (value: number) => Math.round(value * 10) / 10;
export const path = (spots: Spot[], turn: boolean) => `M${spots.map((spot) => project(spot, turn).map(round).join(' ')).join('L')}Z`;

/** A standing rectangle between two points of the floor. */
const wall = ([ax, ay]: Point, [bx, by]: Point, z0: number, z1: number): Spot[] => [[ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1]];
const flat3 = (points: Point[], z: number): Spot[] => points.map(([x, y]) => [x, y, z]);
const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const nearer = ([x, y]: Point, turn: boolean) => (turn ? WIDTH - x : x) * ALONG[1] + (turn ? DEPTH - y : y) * DEEP[1];

/** The outline of a floor. The top floor is narrower and has only the stairs on the north side. */
export function outline(floor: number): Point[] {
  if (floor < TOP) return rect(0, 0, WIDTH, DEPTH);
  const back = FLAT_DEPTH + 1.6;
  return [[TOP_SPAN[0], 0], [TOP_SPAN[1], 0], [TOP_SPAN[1], back], [CORE[1], back], [CORE[1], DEPTH], [CORE[0], DEPTH], [CORE[0], back], [TOP_SPAN[0], back]];
}
/** Which way a wall looks, for an outline drawn from the south-west corner along the south side. */
function sideOf([ax, ay]: Point, [bx, by]: Point): Side {
  if (ay === by) return bx > ax ? 'south' : 'north';
  return by > ay ? 'east' : 'west';
}
export const seen = (turn: boolean): Side[] => (turn ? ['north', 'west'] : ['south', 'east']);

export interface WallShape { side: Side; d: string }
export interface GlassShape { id: string; side: Side; d: string }
export interface FloorShape { walls: WallShape[]; bands: string; glass: GlassShape[]; plain: string; roof: string; edge: string; balconies: { slab: string; rail: string }[] }

/** A closed floor: walls, windows of each flat as one shape, balconies. */
export function closedFloor(floor: number, turn: boolean): FloorShape {
  const z = floor * FLOOR_HEIGHT;
  const visible = seen(turn);
  const points = outline(floor);
  const pairs = points.map((point, index) => [point, points[(index + 1) % points.length]] as const);
  const shown = pairs.filter(([a, b]) => visible.includes(sideOf(a, b))).sort((a, b) => nearer(a[0], turn) + nearer(a[1], turn) - nearer(b[0], turn) - nearer(b[1], turn));
  const height = floor === TOP ? FLOOR_HEIGHT + 0.5 : FLOOR_HEIGHT;
  const walls = shown.map(([a, b]) => ({ side: sideOf(a, b), d: path(wall(a, b, z, z + height), turn) }));
  const bands = shown.map(([a, b]) => path(wall(a, b, z + FLOOR_HEIGHT - 0.22, z + FLOOR_HEIGHT), turn)).join('');

  const glass: GlassShape[] = [];
  const balconies: FloorShape['balconies'] = [];
  for (const flat of flats.filter((item) => item.floor === floor)) {
    for (const opening of openingsOf(flat)) {
      if (opening.kind !== 'window') continue;
      const side: Side = opening.a[1] === opening.b[1] ? flat.place.side : flat.place.mirror ? 'east' : 'west';
      if (!visible.includes(side)) continue;
      const tall = Math.abs(opening.b[0] - opening.a[0]) > 2.5;
      const d = path(wall(opening.a, opening.b, z + (tall ? 0.08 : 0.85), z + 2.5), turn);
      const same = glass.find((item) => item.id === flat.id && item.side === side);
      if (same) same.d += d; else glass.push({ id: flat.id, side, d });
    }
    if (flat.outdoor === 'balcony' && visible.includes(flat.place.side)) {
      const { from, to } = outdoorOf(flat);
      const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])];
      const near = turn ? x0 : x1;
      const slab = path(flat3(rect(x0, from[1], x1, to[1]), z), turn) + path(wall([x0, to[1]], [x1, to[1]], z - 0.18, z), turn) + path(wall([near, from[1]], [near, to[1]], z - 0.18, z), turn);
      const rail = path(wall([x0, to[1]], [x1, to[1]], z + 0.05, z + 1.05), turn) + path(wall([near, from[1]], [near, to[1]], z + 0.05, z + 1.05), turn);
      balconies.push({ slab, rail });
    }
  }
  // Windows that belong to no flat: the staircase, the ends of the corridor, the entrance and the bicycle room.
  const other: [Point, Point, number, number][] = [];
  if (turn) {
    if (floor > 0) other.push([[CORE[0] + 1.4, DEPTH], [CORE[1] - 1.4, DEPTH], 0.5, 2.5]);
    if (floor < TOP) other.push([[0, 6.6], [0, 7.4], 0.85, 2.5]);
    if (floor === 0) other.push([[14.2, DEPTH], [17, DEPTH], 0.05, 2.5], [[9, DEPTH], [12.4, DEPTH], 0.4, 2.5], [[1.2, DEPTH], [3, DEPTH], 1.5, 2.3], [[4.4, DEPTH], [6.2, DEPTH], 1.5, 2.3]);
  } else if (floor < TOP) other.push([[WIDTH, 6.6], [WIDTH, 7.4], 0.85, 2.5]);
  const plain = other.map(([a, b, low, high]) => path(wall(a, b, z + low, z + high), turn)).join('');
  const roof = floor >= TOP - 1 ? path(flat3(points, z + (floor === TOP ? height : FLOOR_HEIGHT)), turn) : '';
  const edge = floor === TOP ? path(flat3(points, z + height), turn) : '';
  return { walls, bands, glass, plain, roof, edge, balconies };
}

export interface CutShape { slab: string; sides: WallShape[]; tiles: { id: string; d: string; label: Point }[]; common: string; outdoors: { id: string; d: string; kind: string }[]; walls: { d: string; top: string; low: boolean }[] }

/** The chosen floor with everything above it lifted off: tiles of the flats and walls cut a little above the knee. */
export function cutFloor(floor: number, turn: boolean): CutShape {
  const z = floor * FLOOR_HEIGHT + 0.05;
  const points = outline(floor);
  const here = flats.filter((flat) => flat.floor === floor);
  const visible = seen(turn);
  const sides = points.map((point, index) => [point, points[(index + 1) % points.length]] as const)
    .filter(([a, b]) => visible.includes(sideOf(a, b)))
    .map(([a, b]) => ({ side: sideOf(a, b), d: path(wall(a, b, z - 0.35, z), turn) }));
  const tiles = here.map((flat) => {
    const y0 = flat.place.side === 'south' ? 0 : DEPTH - FLAT_DEPTH;
    const shapes = roomsOf(flat);
    const xs = shapes.flatMap((room) => room.shape.map(([x]) => x));
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    return { id: flat.id, d: path(flat3(rect(x0, y0, x1, y0 + FLAT_DEPTH), z), turn), label: project([(x0 + x1) / 2, y0 + (flat.place.side === 'south' ? 2.3 : FLAT_DEPTH - 2.3), z], turn) };
  });
  const outdoors = here.map((flat) => {
    const { from, to } = outdoorOf(flat);
    return { id: flat.id, kind: flat.outdoor, d: path(flat3(rect(Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.max(from[0], to[0]), Math.max(from[1], to[1])), z), turn) };
  });

  // Every wall once, with its doors and windows left out, sorted from the far corner to the near one.
  const lines: { a: Point; b: Point; low: boolean }[] = [];
  const gaps: { a: Point; b: Point; window: boolean }[] = here.flatMap((flat) => openingsOf(flat).map((item) => ({ a: item.a, b: item.b, window: item.kind === 'window' })));
  if (floor < TOP) gaps.push({ a: [WIDTH, 6.6], b: [WIDTH, 7.4], window: true }, { a: [0, 6.6], b: [0, 7.4], window: true });
  const shapes: Point[][] = [points, rect(CORE[0], DEPTH - FLAT_DEPTH, CORE[1], DEPTH), ...here.flatMap((flat) => roomsOf(flat).map((room) => room.shape))];
  if (floor === 0) shapes.push(rect(0, DEPTH - FLAT_DEPTH, 8, DEPTH), rect(8, DEPTH - FLAT_DEPTH, CORE[0], DEPTH));
  const known = new Set<string>();
  for (const shape of shapes) shape.forEach((point, index) => {
    const next = shape[(index + 1) % shape.length];
    const vertical = point[0] === next[0];
    const fixed = vertical ? point[0] : point[1];
    const [from, to] = [vertical ? point[1] : point[0], vertical ? next[1] : next[0]].sort((a, b) => a - b);
    const marks = new Set([from, to]);
    const cuts = gaps.filter((gap) => (vertical ? gap.a[0] === gap.b[0] && Math.abs(gap.a[0] - fixed) < 0.01 : gap.a[1] === gap.b[1] && Math.abs(gap.a[1] - fixed) < 0.01))
      .map((gap) => ({ window: gap.window, span: (vertical ? [gap.a[1], gap.b[1]] : [gap.a[0], gap.b[0]]).sort((a, b) => a - b) }));
    for (const { span } of cuts) for (const mark of span) if (mark > from && mark < to) marks.add(mark);
    // Corners of other rooms on this wall split it as well, so that the same piece is never drawn twice.
    for (const other of shapes) for (const corner of other) if (Math.abs((vertical ? corner[0] : corner[1]) - fixed) < 0.01) { const mark = vertical ? corner[1] : corner[0]; if (mark > from && mark < to) marks.add(mark); }
    const sorted = [...marks].sort((a, b) => a - b);
    for (let step = 0; step < sorted.length - 1; step += 1) {
      const [low, high] = [sorted[step], sorted[step + 1]];
      const key = `${vertical}${fixed.toFixed(2)}:${low.toFixed(2)}:${high.toFixed(2)}`;
      if (known.has(key) || high - low < 0.01) continue;
      known.add(key);
      const cut = cuts.find(({ span }) => span[0] <= low + 0.01 && span[1] >= high - 0.01);
      if (cut && !cut.window) continue;
      lines.push(vertical ? { a: [fixed, low], b: [fixed, high], low: Boolean(cut) } : { a: [low, fixed], b: [high, fixed], low: Boolean(cut) });
    }
  });
  const thick = 0.07;
  const walls = lines.sort((one, two) => nearer(one.a, turn) + nearer(one.b, turn) - nearer(two.a, turn) - nearer(two.b, turn)).map(({ a, b, low }) => {
    const top = z + (low ? 0.35 : CUT);
    const plate = a[0] === b[0] ? rect(a[0] - thick, a[1] - thick, a[0] + thick, b[1] + thick) : rect(a[0] - thick, a[1] - thick, b[0] + thick, a[1] + thick);
    return { d: path(wall(a, b, z, top), turn), top: path(flat3(plate, top), turn), low };
  });
  return { slab: path(flat3(points, z), turn), sides, tiles, common: path(flat3(rect(CORE[0], DEPTH - FLAT_DEPTH, CORE[1], DEPTH), z), turn), outdoors, walls };
}

export const ground = (turn: boolean) => path(flat3(rect(-3, -5.4, WIDTH + 3, DEPTH + 5.4), 0), turn);
export const lawns = (turn: boolean) => flats.filter((flat) => flat.floor === 0).map((flat) => {
  const { from, to } = outdoorOf(flat);
  return { id: flat.id, d: path(flat3(rect(Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.max(from[0], to[0]), Math.max(from[1], to[1])), 0.02), turn) };
});
export const walk = (turn: boolean) => path(flat3(rect(14.4, DEPTH, 16.8, DEPTH + 5.4), 0.02), turn) + path(flat3(rect(1, DEPTH + 0.6, 12.4, DEPTH + 3), 0.02), turn);

/** The shadow of the house on the ground, as tall as it stands now: its outline and the same outline moved away from the sun. */
export function shadow(sun: { azimuth: number; height: number }, turn: boolean, tall = TOP * FLOOR_HEIGHT): string {
  if (sun.height <= 1) return '';
  const length = Math.min(26, tall / Math.tan((sun.height * Math.PI) / 180));
  const angle = (sun.azimuth * Math.PI) / 180;
  const [dx, dy] = [-Math.sin(angle) * length, -Math.cos(angle) * length];
  const corners = rect(0, 0, WIDTH, DEPTH);
  return path(flat3(hull([...corners, ...corners.map(([x, y]): Point => [x + dx, y + dy])]), 0.03), turn);
}
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turnOf = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Point[]) => list.reduce<Point[]>((out, point) => {
    while (out.length > 1 && turnOf(out[out.length - 2], out[out.length - 1], point) <= 0) out.pop();
    return [...out, point];
  }, []).slice(0, -1);
  return [...half(sorted), ...half(sorted.reverse())];
}


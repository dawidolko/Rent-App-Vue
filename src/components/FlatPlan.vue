<!-- The plan of one flat, drawn from its rooms in metres: walls, windows, doors, furniture and, when there is room, names and sizes. North is up. -->
<script setup lang="ts">
import { computed } from 'vue';
import { DEPTH, FLAT_DEPTH, furnitureOf, openingsOf, outdoorOf, roomsOf, widthOf, type Flat, type Point } from '../lib/building.ts';
import { labelSpot, type Box } from '../lib/label.ts';
import { usePage } from '../lib/page.ts';

/** `scale` is the width of the drawing in metres; the same number for several plans makes them comparable. */
const props = defineProps<{ flat: Flat; detail?: boolean; scale?: number; bare?: boolean; start?: boolean }>();
const { t, number, area } = usePage();

const south = computed(() => props.flat.place.side === 'south');
const outside = computed(() => {
  const { from, to } = outdoorOf(props.flat);
  return { x: Math.min(from[0], to[0]), y: Math.min(from[1], to[1]), w: Math.abs(to[0] - from[0]), h: Math.abs(to[1] - from[1]) };
});
const frame = computed(() => {
  const x0 = props.flat.place.x;
  const x1 = x0 + widthOf(props.flat);
  const y0 = south.value ? 0 : DEPTH - FLAT_DEPTH;
  const y1 = y0 + FLAT_DEPTH;
  return { x0, x1, y0, y1 };
});
const box = computed(() => {
  const { x0, x1, y0, y1 } = frame.value;
  const deep = props.flat.outdoor === 'garden' ? 2.4 : outside.value.h;
  const side = props.flat.outdoor === 'terrace' ? outside.value.w : 0;
  const low = south.value && !side ? y0 - deep : y0;
  const high = side ? outside.value.y + outside.value.h : south.value ? y1 : y1 + deep;
  const dims = props.detail ? 1.15 : 0.3;
  const wide = x1 - x0;
  const more = props.scale ? Math.max(0, props.scale - wide - 0.6 - side) / 2 : 0;
  const left = x0 - (props.start ? 0 : more) - (props.flat.place.mirror ? 0.3 : 0.3 + side) - (props.detail ? 0.85 : 0);
  const right = x1 + (props.start ? more * 2 : more) + (props.flat.place.mirror ? 0.3 + side : 0.3);
  return { x: left, y: -high - 0.3, w: right - left, h: high - low + 0.3 + dims };
});
const P = ([x, y]: Point) => `${x.toFixed(2)} ${(-y).toFixed(2)}`;
const shape = (points: Point[]) => `M${points.map(P).join('L')}Z`;
const rooms = computed(() => roomsOf(props.flat));
const openings = computed(() => openingsOf(props.flat));
const things = computed(() => furnitureOf(props.flat));
const outer = computed(() => { const { x0, x1, y0, y1 } = frame.value; return shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); });

/** The point where the edge of an open door stands. */
function tipOf({ a, b }: { a: Point; b: Point }, entry: boolean): Point {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = a[1] === b[1];
  // Doors open into the rooms, away from the hall; the front door opens into the hall. `inward` points from the corridor to the windows.
  const inward = south.value ? -1 : 1;
  const facadeBand = Math.abs(a[1] - (south.value ? 4 : DEPTH - 4)) < 0.01;
  const away = along ? (entry || facadeBand ? inward : -inward) : props.flat.place.mirror ? -1 : 1;
  return along ? [a[0], a[1] + away * width] : [a[0] + away * width, a[1]];
}
/** A door leaf and the quarter circle it draws while it opens. */
function leaf(gap: { a: Point; b: Point }, entry: boolean): string {
  const { a, b } = gap;
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tip = tipOf(gap, entry);
  const cross = (b[0] - a[0]) * (tip[1] - a[1]) - (b[1] - a[1]) * (tip[0] - a[0]);
  return `M${P(a)}L${P(tip)}A${width} ${width} 0 0 ${cross > 0 ? 1 : 0} ${P(b)}`;
}
const around = (points: Point[]): Box => {
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
/** Names of the rooms, each where it covers the least. The width of a word is close to half of its height for every letter. */
const names = computed(() => {
  if (!props.detail) return [];
  const doors = openings.value.filter((gap) => gap.kind === 'door' || gap.kind === 'entry').map((gap) => around([gap.a, gap.b, tipOf(gap, gap.kind === 'entry')]));
  return rooms.value.map((room) => {
    const name = t.roomShort[room.kind];
    const tiny = room.area < 6;
    // An L-shaped hall is two rectangles: the part by the front door and the way to the rooms.
    const spaces = room.shape.length > 4 ? [around([room.shape[0], [room.shape[4][0], room.shape[5][1]]]), around([room.shape[1], [room.shape[4][0], room.shape[3][1]]])] : [around(room.shape)];
    const [x, y] = labelSpot(spaces, { w: Math.max(name.length, 4) * (tiny ? 0.15 : 0.2), h: tiny ? 0.62 : 0.8 }, things.value, doors);
    return { name, tiny, x, y: -y, area: room.area };
  });
});
const marks = computed(() => {
  const { x0, x1, y0, y1 } = frame.value;
  const xs = [...new Set(rooms.value.filter((room) => ['living', 'studio', 'bedroom'].includes(room.kind)).flatMap((room) => room.shape.map(([x]) => x)))].sort((p, q) => p - q);
  const base = -(y0 - (south.value && props.flat.outdoor !== 'terrace' ? (props.flat.outdoor === 'garden' ? 2.4 : outside.value.h) : 0)) + 0.55;
  return { base, across: xs.slice(1).map((x, index) => ({ from: xs[index], to: x })), left: x0 - (props.flat.outdoor === 'terrace' && !props.flat.place.mirror ? outside.value.w : 0) - 0.6, y0: -y0, y1: -y1, x0, x1 };
});
</script>
<template>
  <svg class="plan" :class="{ detail }" :viewBox="`${box.x} ${box.y} ${box.w} ${box.h}`" role="img" :aria-label="bare ? undefined : t.card.plan(flat.number)" :aria-hidden="bare || undefined">
    <rect class="outdoorplan" :class="flat.outdoor" :x="outside.x" :y="-(outside.y + outside.h)" :width="outside.w" :height="outside.h" />
    <path v-for="(room, index) in rooms" :key="index" class="room" :class="room.kind" :d="shape(room.shape)" />
    <g class="things" :transform="`scale(1 -1)`">
      <template v-for="(thing, index) in things" :key="index">
        <rect class="thing" :class="thing.kind" :x="thing.x" :y="thing.y" :width="thing.w" :height="thing.h" :rx="thing.kind === 'toilet' || thing.kind === 'basin' ? 0.18 : 0.04" />
        <circle v-if="thing.kind === 'shower'" :cx="thing.x + thing.w / 2" :cy="thing.y + thing.h / 2" r="0.12" class="thing" />
        <rect v-if="thing.kind === 'tub'" class="thing" :x="thing.x + 0.1" :y="thing.y + 0.1" :width="thing.w - 0.2" :height="thing.h - 0.2" rx="0.22" />
        <path v-if="thing.kind === 'bed'" class="thing" :d="thing.w > thing.h ? `M${thing.x + (flat.place.mirror === (thing.x < flat.place.x + widthOf(flat) / 2) ? thing.w * 0.72 : thing.w * 0.28)} ${thing.y}v${thing.h}` : `M${thing.x} ${thing.y + thing.h * (south ? 0.72 : 0.28)}h${thing.w}`" />
        <path v-if="thing.kind === 'wardrobe'" class="thing" :d="`M${thing.x} ${thing.y}l${thing.w} ${thing.h}`" />
      </template>
    </g>
    <path v-for="(room, index) in rooms" :key="`w${index}`" class="partition" :d="shape(room.shape)" />
    <path class="outerwall" :d="outer" />
    <template v-for="(gap, index) in openings" :key="`g${index}`">
      <path v-if="gap.kind === 'window'" class="gap window" :d="`M${P(gap.a)}L${P(gap.b)}`" />
      <path v-if="gap.kind === 'window'" class="pane" :d="`M${P(gap.a)}L${P(gap.b)}`" />
      <path v-if="gap.kind === 'open' || gap.kind === 'door'" class="gap inner" :d="`M${P(gap.a)}L${P(gap.b)}`" />
      <path v-if="gap.kind === 'entry'" class="gap window" :d="`M${P(gap.a)}L${P(gap.b)}`" />
      <path v-if="gap.kind === 'door' || gap.kind === 'entry'" class="leaf" :class="{ entry: gap.kind === 'entry' }" :d="leaf(gap, gap.kind === 'entry')" />
    </template>
    <template v-if="detail">
      <g v-for="(room, index) in names" :key="`n${index}`" class="roomname" :transform="`translate(${room.x} ${room.y})`" :class="{ tiny: room.tiny }">
        <text :y="room.tiny ? -0.05 : -0.06">{{ room.name }}</text><text :y="room.tiny ? 0.27 : 0.36" class="roomarea">{{ number(room.area, 1) }}</text>
      </g>
      <text class="roomname outdoorname" :x="outside.x + outside.w / 2" :y="flat.outdoor === 'garden' ? (south ? 1.4 : -(DEPTH + 1.2)) : -(outside.y + outside.h / 2) + 0.12">{{ t.outdoor[flat.outdoor] }} {{ area(flat.outdoorArea) }}</text>
      <g class="dims">
        <template v-for="part in marks.across" :key="part.from">
          <path :d="`M${part.from} ${marks.base}H${part.to}M${part.from} ${marks.base - 0.14}v.28M${part.to} ${marks.base - 0.14}v.28`" /><text :x="(part.from + part.to) / 2" :y="marks.base + 0.42">{{ number(part.to - part.from, 2) }}</text>
        </template>
        <path :d="`M${marks.left} ${marks.y0}V${marks.y1}M${marks.left - 0.14} ${marks.y0}h.28M${marks.left - 0.14} ${marks.y1}h.28`" /><text :transform="`translate(${marks.left - 0.18} ${(marks.y0 + marks.y1) / 2}) rotate(-90)`">{{ number(FLAT_DEPTH, 2) }}</text>
      </g>
    </template>
  </svg>
</template>

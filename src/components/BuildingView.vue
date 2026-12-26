<!--
  The building, drawn from the same data as the plans. With a floor chosen, the ones above it lift off and its flats lie open.
  The picture answers the pointer; everything it does can also be done with the buttons beside it, so it is one image for a screen reader.
  kindOf: What a flat looks like on the picture: free for sale, free to rent, or not free.
-->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { flatById, FLOOR_HEIGHT, floorsDown, type Flat, type Side } from '../lib/building.ts';
import { lightOn } from '../lib/sun.ts';
import { closedFloor, cutFloor, ground, lawns, project, shadow, viewBox, walk } from '../lib/view.ts';

const props = withDefaults(defineProps<{ label: string; floor?: number | null; flat?: string; turn?: boolean; shown?: string[]; sun?: { height: number; azimuth: number }; still?: boolean }>(), { floor: null, flat: '', turn: false, shown: undefined, sun: () => ({ height: 38, azimuth: 152 }), still: false });
const emit = defineEmits<{ floor: [floor: number]; flat: [id: string]; over: [id: string] }>();

const over = ref<number | null>(null);
const overFlat = ref('');
const closed = computed(() => [...floorsDown].reverse().map((floor) => ({ floor, ...closedFloor(floor, props.turn) })));
const cut = computed(() => (props.floor === null ? null : cutFloor(props.floor, props.turn)));
const grass = computed(() => lawns(props.turn));

const kindOf = (id: string) => { const flat = flatById(id) as Flat; return flat.state === 'free' && (!props.shown || props.shown.includes(id)) ? flat.offer : 'other'; };
const light = computed(() => Object.fromEntries((['south', 'north', 'east', 'west'] as Side[]).map((side) => [side, `${Math.round(18 + lightOn(side, props.sun) * 82)}%`])));
const shade = computed(() => shadow(props.sun, props.turn, props.floor === null ? undefined : props.floor * FLOOR_HEIGHT + 1.2));

const TREES: [x: number, y: number, size: number][] = [[-1.6, 17.6, 1.25], [31.8, 17.4, 1.1], [31.9, 10, 1], [-1.9, 8, 1.15], [-1.8, -3.4, 1.05], [31.8, -3.6, 1.2]];
const trees = computed(() => TREES.map(([x, y, size]) => {
  const [cx, cy] = project([x, y, 0], props.turn);
  const far = props.turn ? y > 14 || x < 0 : y < 0 || x > 30;
  return { cx, cy, size, front: far };
}));
const LABEL_Y = 9;
const go = (floor: number, id?: string) => { if (props.still) return; if (id) emit('flat', id); else emit('floor', floor); };
const point = (id: string) => { overFlat.value = id; emit('over', id); };
</script>
<template>
  <svg class="building" :class="{ still, open: floor !== null }" :viewBox="viewBox(floor, still)" role="img" :aria-label="label" @pointerleave="over = null; point('')">
    <defs><pattern id="taken" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" class="hatchback" /><rect width="2.5" height="9" class="hatchline" /></pattern></defs>
    <path class="plot" :d="ground(turn)" />
    <path class="walk" :d="walk(turn)" />
    <path v-for="lawn in grass" :key="lawn.id" class="lawn" :d="lawn.d" />
    <path v-if="shade" class="shadow" :d="shade" />
    <g v-for="(tree, index) in trees.filter((item) => !item.front)" :key="`b${index}`" class="tree" :transform="`translate(${tree.cx} ${tree.cy}) scale(${tree.size})`"><path d="M-2 0V-22H2V0Z" class="trunk" /><ellipse cx="0" cy="-44" rx="24" ry="28" /><ellipse cx="7" cy="-50" rx="14" ry="17" class="sunny" /></g>

    <template v-for="item in closed" :key="item.floor">
      <g v-if="item.floor !== floor" class="floor" :class="{ lifted: floor !== null && item.floor > floor, over: over === item.floor }" @pointerenter="over = item.floor" @click="go(item.floor)">
        <path v-for="wall in item.walls" :key="wall.side + wall.d" class="wall" :style="{ '--light': light[wall.side] }" :d="wall.d" />
        <path class="band" :d="item.bands" />
        <path v-if="item.plain" class="glass plain" :d="item.plain" />
        <path v-for="pane in item.glass" :key="pane.id + pane.side" class="glass" :class="[kindOf(pane.id), { chosen: flat === pane.id, over: overFlat === pane.id }]" :d="pane.d" @pointerenter="point(pane.id)" @pointerleave="point('')" @click.stop="go(item.floor, pane.id)" />
        <g v-for="(balcony, index) in item.balconies" :key="index" class="balcony"><path class="slab" :d="balcony.slab" /><path class="rail" :d="balcony.rail" /></g>
        <path v-if="item.roof" class="roof" :d="item.roof" />
        <path v-if="item.edge" class="roofedge" :d="item.edge" />
      </g>
      <g v-else-if="cut" class="cut">
        <path v-for="wall in cut.sides" :key="wall.d" class="wall" :style="{ '--light': light[wall.side] }" :d="wall.d" />
        <path class="slabtop" :d="cut.slab" />
        <path v-for="place in cut.outdoors" :key="`o${place.id}`" class="outdoor" :class="place.kind" :d="place.d" />
        <path v-for="tile in cut.tiles" :key="tile.id" class="tile" :class="[kindOf(tile.id), { chosen: flat === tile.id, over: overFlat === tile.id }]" :d="tile.d" @pointerenter="point(tile.id)" @pointerleave="point('')" @click="go(item.floor, tile.id)" />
        <path class="common" :d="cut.common" />
        <g class="inside"><template v-for="wall in cut.walls" :key="wall.d"><path class="cutwall" :class="{ low: wall.low }" :d="wall.d" /><path class="cuttop" :d="wall.top" /></template></g>
        <g v-for="tile in cut.tiles" :key="`t${tile.id}`" class="doorplate" :class="[kindOf(tile.id), { chosen: flat === tile.id }]" :transform="`translate(${tile.label[0]} ${tile.label[1]})`"><rect x="-37" y="-21" width="74" height="42" rx="2" /><text :y="LABEL_Y">{{ tile.id.replace('-', '.') }}</text></g>
      </g>
    </template>

    <g v-for="(tree, index) in trees.filter((item) => item.front)" :key="`f${index}`" class="tree" :transform="`translate(${tree.cx} ${tree.cy}) scale(${tree.size})`"><path d="M-2 0V-22H2V0Z" class="trunk" /><ellipse cx="0" cy="-44" rx="24" ry="28" /><ellipse cx="7" cy="-50" rx="14" ry="17" class="sunny" /></g>
  </svg>
</template>

<!-- A flat in a list: its plan at the common scale, the price and the few facts people choose by. -->
<script setup lang="ts">
import type { Flat } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';
import FlatActions from './FlatActions.vue';
import FlatPlan from './FlatPlan.vue';
import PriceTag from './PriceTag.vue';
import StateMark from './StateMark.vue';
withDefaults(defineProps<{ flat: Flat; heading?: 'h2' | 'h3' }>(), { heading: 'h2' });
const { t, to, area } = usePage();
</script>
<template>
  <article class="flatcard" :class="{ gone: flat.state !== 'free' }">
    <div class="cardplan"><FlatPlan :flat="flat" :scale="13" bare /></div>
    <div class="cardhead"><StateMark :flat="flat" brief /><FlatActions :flat="flat" small /></div>
    <component :is="heading"><a :href="to({ page: 'flat', id: flat.id })">{{ t.flat }} {{ flat.number }}</a></component>
    <PriceTag :flat="flat" />
    <ul class="factline"><li>{{ t.type[flat.type] }}</li><li>{{ area(flat.area) }}</li><li>{{ t.floorShort(flat.floor) }}</li></ul>
    <p class="cardnote">{{ t.outdoor[flat.outdoor] }} {{ area(flat.outdoorArea) }}. {{ t.card.facing(t.sides(flat.sides.map((side) => t.side[side]))) }}.</p>
  </article>
</template>

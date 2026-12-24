<!-- The chosen flat beside the building: plan, price, state and the way to its page. -->
<script setup lang="ts">
import type { Flat } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';
import AppButton from './ui/AppButton.vue';
import FlatActions from './FlatActions.vue';
import FlatPlan from './FlatPlan.vue';
import PriceTag from './PriceTag.vue';
import StateMark from './StateMark.vue';
defineProps<{ flat: Flat }>();
const { t, to, area } = usePage();
</script>
<template>
  <div class="summary">
    <div class="summaryplan"><FlatPlan :flat="flat" :scale="13.6" /></div>
    <StateMark :flat="flat" offer />
    <h2 tabindex="-1" autofocus>{{ t.flat }} {{ flat.number }}</h2>
    <PriceTag :flat="flat" fee />
    <dl class="pairs">
      <div><dt>{{ t.card.rooms }}</dt><dd>{{ t.type[flat.type] }}, {{ area(flat.area) }}</dd></div>
      <div><dt>{{ t.outdoor[flat.outdoor] }}</dt><dd>{{ area(flat.outdoorArea) }}</dd></div>
      <div><dt>{{ t.detail.fact.sides }}</dt><dd>{{ t.sides(flat.sides.map((side) => t.side[side])) }}</dd></div>
      <div><dt>{{ t.detail.fact.keys }}</dt><dd>{{ t.weeks(flat.weeks) }}</dd></div>
    </dl>
    <AppButton look="main" :size="44" after="arrow" :href="to({ page: 'flat', id: flat.id })">{{ t.home.open }}</AppButton>
    <FlatActions :flat="flat" />
  </div>
</template>

<!-- All filters of the list. The same form stands beside the list on a wide screen and in a sheet on a phone. -->
<script setup lang="ts">
import type { Side } from '../lib/building.ts';
import { TOP } from '../lib/building.ts';
import { AREA, OUTDOORS, PRICE, type Filters } from '../lib/list.ts';
import { usePage } from '../lib/page.ts';
import ChipSet from './ui/ChipSet.vue';
import RangeSlider from './ui/RangeSlider.vue';
import SegmentedChoice from './ui/SegmentedChoice.vue';
import SelectBox from './ui/SelectBox.vue';
import SwitchBox from './ui/SwitchBox.vue';
const filters = defineModel<Filters>({ required: true });
const { t, money, number } = usePage();
const set = (part: Partial<Filters>) => { filters.value = { ...filters.value, ...part }; };
const names: [string, string] = [t.list.from, t.list.to];
</script>
<template>
  <div class="filterform">
    <SegmentedChoice :model-value="filters.offer" :label="t.list.offer" :options="(['all', 'sale', 'rent'] as const).map((value) => ({ value, label: t.offer[value] }))" @update:model-value="set({ offer: $event, price: null })" />
    <RangeSlider v-if="filters.offer !== 'all'" :key="filters.offer" :model-value="filters.price ?? PRICE[filters.offer].bounds" :label="t.list.price[filters.offer]" :min="PRICE[filters.offer].bounds[0]" :max="PRICE[filters.offer].bounds[1]" :step="PRICE[filters.offer].step" :names="names" :show="(value) => money(value)" @update:model-value="set({ price: $event })" />
    <p v-else class="fieldnote">{{ t.list.priceHint }}</p>
    <ChipSet :model-value="filters.rooms" :label="t.list.rooms" :options="[1, 2, 3, 4].map((value) => ({ value, label: String(value) }))" @update:model-value="set({ rooms: $event })" />
    <RangeSlider :model-value="filters.area" :label="t.list.area" :min="AREA[0]" :max="AREA[1]" :step="1" :names="names" :show="(value) => `${number(value)} m²`" @update:model-value="set({ area: $event })" />
    <RangeSlider :model-value="filters.floors" :label="t.list.floors" :min="0" :max="TOP" :step="1" :names="names" :show="(value) => (value === 0 ? t.list.groundShort : String(value))" @update:model-value="set({ floors: $event })" />
    <SelectBox wide :model-value="filters.side || 'any'" :label="t.list.side" :options="[{ value: 'any', label: t.list.anySide }, ...(['south', 'west', 'east', 'north'] as const).map((value) => ({ value, label: t.side[value] }))]" @update:model-value="set({ side: $event === 'any' ? '' : $event as Side })" />
    <ChipSet :model-value="filters.outdoor" :label="t.list.outdoor" :options="OUTDOORS.map((value) => ({ value: value as string, label: t.outdoor[value] }))" @update:model-value="set({ outdoor: $event })" />
    <SwitchBox :model-value="filters.finished" :label="t.list.finished" @update:model-value="set({ finished: $event })" />
    <SwitchBox :model-value="filters.all" :label="t.list.all" @update:model-value="set({ all: $event })" />
  </div>
</template>

<!-- The list of flats with filters, which are kept in the address. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import FilterForm from '../components/FilterForm.vue';
import FlatCard from '../components/FlatCard.vue';
import AppButton from '../components/ui/AppButton.vue';
import AppIcon from '../components/ui/AppIcon.vue';
import ModalBox from '../components/ui/ModalBox.vue';
import SelectBox from '../components/ui/SelectBox.vue';
import { flats } from '../lib/building.ts';
import { AREA, countFilters, fromQuery, listed, NO_FILTERS, ORDERS, toQuery, type Filters } from '../lib/list.ts';
import { TOP } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';

const { t, money, number } = usePage();
const filters = ref<Filters>(NO_FILTERS);
const sheet = ref(false);
const shown = computed(() => listed(flats, filters.value));
const count = computed(() => countFilters(filters.value));
function change(next: Filters) {
  filters.value = next;
  history.replaceState(null, '', location.pathname + toQuery(next));
}
const clear = () => change({ ...NO_FILTERS, order: filters.value.order });
/** The filters that are on, in words, each with what removes it. */
const active = computed(() => {
  const now = filters.value;
  const list: { text: string; off: Partial<Filters> }[] = [];
  if (now.offer !== 'all') list.push({ text: t.offer[now.offer], off: { offer: 'all', price: null } });
  if (now.price) list.push({ text: now.price.map((value) => money(value)).join(' – '), off: { price: null } });
  if (now.rooms.length) list.push({ text: `${[...now.rooms].sort().join(', ')} ${t.list.roomsAny}`, off: { rooms: [] } });
  if (now.area[0] !== AREA[0] || now.area[1] !== AREA[1]) list.push({ text: `${number(now.area[0])} – ${number(now.area[1])} m²`, off: { area: AREA } });
  if (now.floors[0] !== 0 || now.floors[1] !== TOP) list.push({ text: `${t.list.floors} ${now.floors[0]} – ${now.floors[1]}`, off: { floors: [0, TOP] } });
  if (now.side) list.push({ text: `${t.list.side} ${t.side[now.side]}`, off: { side: '' } });
  for (const one of now.outdoor) list.push({ text: t.outdoor[one as 'balcony'], off: { outdoor: now.outdoor.filter((item) => item !== one) } });
  if (now.finished) list.push({ text: t.list.finished, off: { finished: false } });
  if (now.all) list.push({ text: t.list.all, off: { all: false } });
  return list;
});
onMounted(() => { filters.value = fromQuery(location.search); });
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.nav.flats" />
    <h1>{{ t.list.title }}</h1>
    <p class="lead">{{ t.list.lead }}</p>
    <div class="listgrid">
      <aside class="filters" :aria-label="t.list.filters"><FilterForm :model-value="filters" @update:model-value="change" /></aside>
      <div>
        <div class="listbar">
          <p class="found" role="status">{{ t.list.found(shown.length) }}</p>
          <AppButton icon="filter" class="filteropen" @click="sheet = true">{{ t.list.filters }}<span v-if="count" class="count">{{ count }}</span></AppButton>
          <SelectBox :model-value="filters.order" :label="t.list.order" :options="ORDERS.map((value) => ({ value, label: t.list.orders[value] }))" @update:model-value="change({ ...filters, order: $event })" />
        </div>
        <ul v-if="active.length" class="activelist"><li v-for="item in active" :key="item.text"><button type="button" class="active" :aria-label="`${t.list.remove}: ${item.text}`" @click="change({ ...filters, ...item.off })">{{ item.text }}<AppIcon name="x" :size="16" /></button></li><li><AppButton look="quiet" :size="36" @click="clear">{{ t.list.clear }}</AppButton></li></ul>
        <div v-if="shown.length" class="cards"><FlatCard v-for="flat in shown" :key="flat.id" :flat="flat" /></div>
        <div v-else class="empty"><h2>{{ t.list.empty }}</h2><p>{{ t.list.emptyText }}</p><AppButton look="main" @click="clear">{{ t.list.clear }}</AppButton></div>
      </div>
    </div>
    <ModalBox v-model="sheet" :label="t.list.filters" kind="sheet">
      <div class="sheethead"><h2>{{ t.list.filters }}</h2><AppButton look="quiet" :size="44" icon="x" :only="t.nav.close" :tip="false" @click="sheet = false" /></div>
      <FilterForm :model-value="filters" @update:model-value="change" />
      <div class="sheetend"><AppButton look="quiet" :size="44" @click="clear">{{ t.list.clear }}</AppButton><AppButton look="main" :size="44" @click="sheet = false">{{ t.list.show(shown.length) }}</AppButton></div>
    </ModalBox>
  </div>
</template>

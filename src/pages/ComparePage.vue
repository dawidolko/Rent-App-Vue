<!-- Up to three flats side by side, their plans at one scale. The address names them, so a comparison can be sent.
     mark: The mark for the lowest price or the largest room; nothing when all are equal or when prices have
     no common scale. -->
<script setup lang="ts">
import { computed, onMounted } from 'vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import FlatPlan from '../components/FlatPlan.vue';
import StateMark from '../components/StateMark.vue';
import AppButton from '../components/ui/AppButton.vue';
import SelectBox from '../components/ui/SelectBox.vue';
import { drawnWidth, flatById, flats, priceForMetre, roomsOf, type Flat } from '../lib/building.ts';
import { notify, usePage } from '../lib/page.ts';
import { COMPARE_LIMIT, setCompared, store } from '../lib/store.ts';
import { anySun } from '../lib/sun.ts';

const { t, to, money, area, number } = usePage();
const chosen = computed(() => store.compared.map((id) => flatById(id)).filter((flat): flat is Flat => Boolean(flat)));
const scale = computed(() => Math.max(...chosen.value.map(drawnWidth), 11.6));
const mixed = computed(() => new Set(chosen.value.map((flat) => flat.offer)).size > 1);
const living = (flat: Flat) => roomsOf(flat).find((room) => room.kind === 'living' || room.kind === 'studio')!.area;

interface Row { id: keyof typeof t.comparison.rows; show: (flat: Flat) => string; value?: (flat: Flat) => number; best?: 'low' | 'high'; money?: boolean }
const ROWS: Row[] = [
  { id: 'price', show: (flat) => (flat.offer === 'rent' ? `${money(flat.price)} ${t.month}` : money(flat.price)), value: (flat) => flat.price, best: 'low', money: true },
  { id: 'metre', show: (flat) => money(priceForMetre(flat)), value: priceForMetre, best: 'low', money: true },
  { id: 'area', show: (flat) => area(flat.area), value: (flat) => flat.area, best: 'high' },
  { id: 'living', show: (flat) => area(living(flat)), value: living, best: 'high' },
  { id: 'floor', show: (flat) => t.floor(flat.floor) },
  { id: 'sides', show: (flat) => t.sides(flat.sides.map((side) => t.side[side])) },
  { id: 'sun', show: (flat) => t.comparison.sunHours(number(anySun(flat.sides, 'march'), 1)), value: (flat) => anySun(flat.sides, 'march'), best: 'high' },
  { id: 'outdoor', show: (flat) => `${t.outdoor[flat.outdoor]}, ${area(flat.outdoorArea)}` },
  { id: 'finish', show: (flat) => t.finish[flat.offer][flat.finished ? 'yes' : 'no'] },
  { id: 'keys', show: (flat) => t.weeks(flat.weeks) },
];
function mark(row: Row, flat: Flat): string {
  if (!row.value || chosen.value.length < 2 || (row.money && mixed.value)) return '';
  const values = chosen.value.map(row.value);
  const best = row.best === 'low' ? Math.min(...values) : Math.max(...values);
  if (values.every((value) => value === values[0]) || row.value(flat) !== best) return '';
  return row.best === 'low' ? t.comparison.best : t.comparison.most;
}
const choices = computed(() => [{ value: '', label: t.comparison.choose }, ...flats.filter((flat) => !store.compared.includes(flat.id)).map((flat) => ({ value: flat.id, label: `${flat.number}, ${t.type[flat.type].toLowerCase()}`, note: `${area(flat.area)}, ${t.offerLow[flat.offer]}` }))]);
function put(ids: string[]) { setCompared(ids); history.replaceState(null, '', location.pathname + (store.compared.length ? `?flats=${store.compared.join('.')}` : '')); }
const add = (id: string) => { if (id) put([...store.compared, id]); };
async function share() { await navigator.clipboard.writeText(`${location.origin}${location.pathname}?flats=${store.compared.join('.')}`); notify(t.comparison.copied); }
onMounted(() => { const sent = new URLSearchParams(location.search).get('flats'); if (sent) setCompared(sent.split('.')); });
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.nav.compare" />
    <h1>{{ t.comparison.title }}</h1>
    <p class="lead">{{ t.comparison.lead }}</p>
    <div v-if="!chosen.length" class="empty"><h2>{{ t.comparison.empty }}</h2><p>{{ t.comparison.emptyText }}</p><AppButton look="main" @click="put(['3-02', '4-01', '3-04'])">{{ t.comparison.sample }}</AppButton></div>
    <template v-else>
      <div class="comparebar"><SelectBox v-if="chosen.length < COMPARE_LIMIT" :key="store.compared.join()" model-value="" :label="t.comparison.add" :options="choices" @update:model-value="add" /><AppButton icon="link" @click="share">{{ t.comparison.share }}</AppButton></div>
      <p v-if="mixed" class="fieldnote">{{ t.comparison.mixed }}</p>
      <div class="comparescroll" tabindex="0" role="region" :aria-label="t.comparison.title">
        <table class="comparetable" role="table" :style="{ '--count': chosen.length }">
          <thead role="rowgroup"><tr role="row"><td role="cell" /><th v-for="flat in chosen" :key="flat.id" scope="col" role="columnheader">
            <FlatPlan :flat="flat" :scale="scale" bare start />
            <a :href="to({ page: 'flat', id: flat.id })">{{ t.flat }} {{ flat.number }}</a><StateMark :flat="flat" offer />
            <AppButton look="quiet" :size="36" icon="x" @click="put(store.compared.filter((id) => id !== flat.id))">{{ t.comparison.remove }}<span class="sr"> {{ flat.number }}</span></AppButton>
          </th></tr></thead>
          <tbody role="rowgroup"><tr v-for="row in ROWS" :key="row.id" role="row"><th scope="row" role="rowheader">{{ t.comparison.rows[row.id] }}</th><td v-for="flat in chosen" :key="flat.id" role="cell" :class="{ best: mark(row, flat) }">{{ row.show(flat) }}<small v-if="mark(row, flat)">{{ mark(row, flat) }}</small></td></tr></tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<!-- The heart of the site: buttons of the lift, the building and the panel that follows the choice. The choice is kept in the address after #. -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { flatById, flats, floorsDown, type Flat, type Offer } from '../lib/building.ts';
import { hour as clock } from '../lib/format.ts';
import { usePage } from '../lib/page.ts';
import { sunAt, type Season } from '../lib/sun.ts';
import BuildingView from './BuildingView.vue';
import FlatSummary from './FlatSummary.vue';
import StateMark from './StateMark.vue';
import AppButton from './ui/AppButton.vue';
import AppIcon from './ui/AppIcon.vue';
import ModalBox from './ui/ModalBox.vue';
import SegmentedChoice from './ui/SegmentedChoice.vue';

const { t, to, area, money } = usePage();
const offer = ref<Offer | 'all'>('all');
const floor = ref<number | null>(null);
const flat = ref<Flat | null>(null);
const turn = ref(false);
const hour = ref(10);
const season = ref<Season>('march');
const narrow = ref(false);
const panel = ref<HTMLElement>();
const hovered = ref('');

const wanted = computed(() => flats.filter((item) => item.state === 'free' && (offer.value === 'all' || item.offer === offer.value)));
const shown = computed(() => wanted.value.map((item) => item.id));
const freeOn = (level: number) => wanted.value.filter((item) => item.floor === level).length;
const onFloor = computed(() => flats.filter((item) => item.floor === floor.value));
const sun = computed(() => sunAt(season.value, hour.value));
const sheet = computed({ get: () => narrow.value && Boolean(flat.value), set: (open) => { if (!open) flat.value = null; } });

function goFloor(level: number | null) { floor.value = level; flat.value = null; }
async function goFlat(id: string) {
  const next = flatById(id);
  if (!next) return;
  floor.value = next.floor;
  flat.value = next;
  if (narrow.value) return;
  await nextTick();
  panel.value?.querySelector('h2')?.focus({ preventScroll: true });
}

watch([floor, flat], () => { history.replaceState(null, '', flat.value ? `#${flat.value.id}` : floor.value === null ? location.pathname : `#floor-${floor.value}`); });
let query: MediaQueryList | undefined;
const measure = () => { narrow.value = query!.matches; };
onMounted(() => {
  query = matchMedia('(max-width: 899px)');
  measure();
  query.addEventListener('change', measure);
  const level = /^#floor-([0-6])$/.exec(location.hash);
  if (level) goFloor(Number(level[1]));
  else if (location.hash) goFlat(location.hash.slice(1));
});
onBeforeUnmount(() => query?.removeEventListener('change', measure));
</script>
<template>
  <section class="explorer" :aria-label="t.nav.home">
    <div class="homehead"><slot /></div>
    <div class="lift" role="group" :aria-label="t.home.floors">
      <button type="button" class="stop whole" :aria-pressed="floor === null" :aria-label="t.home.wholeLong" @click="goFloor(null)">{{ t.home.whole }}</button>
      <button v-for="level in floorsDown" :key="level" type="button" class="stop" :aria-pressed="floor === level" :aria-label="`${level}, ${t.floor(level)}, ${t.free(freeOn(level))}`" @click="goFloor(level)"><b>{{ level }}</b><span class="lamps" aria-hidden="true"><i v-for="item in flats.filter((one) => one.floor === level)" :key="item.id" :class="shown.includes(item.id) ? item.offer : 'other'" /></span></button>
    </div>

    <div class="scene">
      <BuildingView :label="t.home.picture(wanted.length)" :floor="floor" :flat="flat?.id ?? hovered" :turn="turn" :shown="shown" :sun="sun" @floor="goFloor" @flat="goFlat" />
      <div class="sceneend">
        <p class="legend"><span class="sale"><i class="pane" />{{ t.home.legend.sale }}</span><span class="rent"><i class="pane" />{{ t.home.legend.rent }}</span><span class="other"><i class="pane" />{{ t.home.legend.other }}</span></p>
        <div class="sunbar">
          <AppIcon name="sun" />
          <label class="sr" for="sun-hour">{{ t.home.hour }}</label>
          <input id="sun-hour" v-model.number="hour" class="slider" type="range" min="4" max="21" step="0.5" :aria-valuetext="clock(hour)" :style="{ '--done': `${((hour - 4) / 17) * 100}%` }">
          <output for="sun-hour">{{ clock(hour) }}</output>
          <SegmentedChoice v-model="season" :label="t.home.season" hide-label :options="(['june', 'march', 'december'] as Season[]).map((value) => ({ value, label: t.home.seasons[value] }))" />
          <AppButton icon="turn" :size="36" :only="t.home.turn" :pressed="turn" @click="turn = !turn" />
        </div>
        <p class="sr" role="status">{{ t.home.seenFrom(turn) }}</p>
      </div>
    </div>

    <div ref="panel" class="panel">
      <SegmentedChoice v-model="offer" :label="t.list.offer" hide-label :options="(['all', 'sale', 'rent'] as const).map((value) => ({ value, label: t.offer[value] }))" />
      <template v-if="flat && !narrow">
        <AppButton look="quiet" :size="36" icon="back" class="panelback" @click="flat = null">{{ t.home.back }}</AppButton>
        <FlatSummary :key="flat.id" :flat="flat" />
      </template>
      <template v-else-if="floor === null">
        <h2>{{ t.home.panel }}</h2>
        <p class="panelnote">{{ t.home.panelText(wanted.length, flats.length) }}</p>
        <ul class="floorlist"><li v-for="level in floorsDown" :key="level"><button type="button" @click="goFloor(level)"><span>{{ t.floor(level) }}</span><span class="amount">{{ t.free(freeOn(level)) }}</span><AppIcon name="right" :size="18" /></button></li></ul>
      </template>
      <template v-else>
        <h2>{{ t.floor(floor) }}</h2>
        <p class="panelnote">{{ freeOn(floor) ? t.home.pick : t.home.none }}</p>
        <ul class="flatlist">
          <li v-for="item in onFloor" :key="item.id"><button type="button" :class="{ dim: !shown.includes(item.id) }" @click="goFlat(item.id)" @pointerenter="hovered = item.id" @pointerleave="hovered = ''"><b>{{ item.number }}</b><span>{{ t.type[item.type] }}, {{ area(item.area) }}<StateMark :flat="item" brief /></span><strong><template v-if="item.state !== 'taken'">{{ money(item.price) }}<small v-if="item.offer === 'rent'">{{ t.month }}</small></template></strong></button></li>
        </ul>
        <AppButton look="quiet" :size="36" icon="back" class="panelback" @click="goFloor(null)">{{ t.home.backWhole }}</AppButton>
      </template>
      <a class="alllink" :href="to({ page: 'flats' })">{{ t.home.freeAll(flats.filter((item) => item.state === 'free').length) }}</a>
    </div>

    <ModalBox v-model="sheet" :label="flat ? `${t.flat} ${flat.number}` : ''" kind="sheet">
      <AppButton look="quiet" :size="44" icon="x" :only="t.nav.close" :tip="false" class="sheetclose" @click="flat = null" />
      <FlatSummary v-if="flat" :flat="flat" />
    </ModalBox>
  </section>
</template>

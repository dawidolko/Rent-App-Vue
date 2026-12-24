<!-- Hours of sun on each window side in three seasons, drawn along one scale of the day. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { Side } from '../lib/building.ts';
import { hour } from '../lib/format.ts';
import { usePage } from '../lib/page.ts';
import { sunHours, totalHours, type Season } from '../lib/sun.ts';
const props = defineProps<{ sides: Side[]; bare?: boolean }>();
const { t, number } = usePage();
const [FROM, TO] = [3, 21];
const place = (value: number) => `${((value - FROM) / (TO - FROM)) * 100}%`;
const rows = computed(() => (['june', 'march', 'december'] as Season[]).map((season) => ({ season, sides: props.sides.map((side) => { const spans = sunHours(side, season); return { side, spans, total: totalHours(spans) }; }) })));
const TICKS = [6, 9, 12, 15, 18];
</script>
<template>
  <div class="suntable" :class="{ bare }">
    <section v-for="row in rows" :key="row.season">
      <h3 v-if="!bare">{{ t.home.seasons[row.season] }}</h3>
      <div v-for="item in row.sides" :key="item.side" class="sunrow">
        <span v-if="!bare" class="sunside">{{ t.side[item.side] }}</span>
        <span class="sunday"><i v-for="tick in TICKS" :key="tick" class="suntick" :style="{ left: place(tick) }" /><b v-for="[from, to] in item.spans" :key="from" :style="{ left: place(from), right: `calc(100% - ${place(to)})` }" /></span>
        <span v-if="!bare" class="suntotal"><template v-if="item.total"><span v-for="[from, to] in item.spans" :key="from">{{ `${hour(from)}–${hour(to)} ` }}</span><small>{{ t.detail.sunSum(number(item.total, 1)) }}</small></template><template v-else>{{ t.detail.sunNone }}</template></span>
      </div>
    </section>
    <div v-if="!bare" class="sunscale" aria-hidden="true"><span /><span class="sunday"><i v-for="tick in TICKS" :key="tick" :style="{ left: place(tick) }">{{ tick }}</i></span><span /></div>
  </div>
</template>

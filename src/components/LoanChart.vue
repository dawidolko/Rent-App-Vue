<!-- Interest and capital in each year as stacked columns. Pointing at a year, or moving with the arrows, shows its numbers; the same numbers are in the table below. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LoanYear } from '../lib/loan.ts';
import { usePage } from '../lib/page.ts';
const props = defineProps<{ years: LoanYear[]; bare?: boolean }>();
const { t, money } = usePage();
const top = computed(() => Math.max(...props.years.map((item) => item.interest + item.capital), 1));
/** Round numbers for the two lines of the scale. */
const step = computed(() => { const rough = top.value / 2.4; const power = 10 ** Math.floor(Math.log10(rough)); return [1, 2, 2.5, 5, 10].map((item) => item * power).filter((item) => item <= rough).at(-1)!; });
const lines = computed(() => [1, 2, 3, 4].map((item) => item * step.value).filter((value) => value < top.value));
const at = ref<number | null>(null);
const shown = computed(() => (at.value === null ? null : props.years[at.value]));
const part = (value: number) => `${(value / top.value) * 100}%`;
function key(event: KeyboardEvent) {
  const last = props.years.length - 1;
  const now = at.value ?? -1;
  const next = { ArrowRight: Math.min(last, now + 1), ArrowLeft: Math.max(0, now - 1), Home: 0, End: last }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  at.value = next;
}
const label = (year: number) => year === 1 || year % 5 === 0;
</script>
<template>
  <figure class="loanchart" :class="{ bare }">
    <figcaption v-if="!bare"><span>{{ t.loan.chart }}</span><span class="keys"><i class="capital" />{{ t.loan.chartCapital }}<i class="interest" />{{ t.loan.chartInterest }}</span></figcaption>
    <div class="plotarea" :role="bare ? undefined : 'group'" :aria-label="bare ? undefined : t.loan.chart" :tabindex="bare ? undefined : 0" @keydown="key" @blur="at = null" @pointerleave="at = null">
      <template v-if="!bare"><span v-for="value in lines" :key="value" class="line" :style="{ bottom: part(value) }"><span>{{ money(value) }}</span></span></template>
      <div v-for="(item, index) in years" :key="item.year" class="column" :class="{ at: at === index }" @pointerenter="at = index">
        <span class="stack" :style="{ height: part(item.interest + item.capital) }"><i class="interest" :style="{ flexGrow: item.interest }" /><i class="capital" :style="{ flexGrow: item.capital }" /></span>
        <span v-if="!bare && label(item.year)" class="tick">{{ item.year }}</span>
      </div>
      <div v-if="shown && !bare" class="charttip" role="status" :style="{ left: `${((at! + 0.5) / years.length) * 100}%`, translate: at! / years.length > 0.6 ? 'calc(-100% - 12px)' : '12px' }">
        <b>{{ t.loan.chartYear(shown.year) }}</b><span><i class="capital" />{{ t.loan.chartCapital }}<em>{{ money(shown.capital) }}</em></span><span><i class="interest" />{{ t.loan.chartInterest }}<em>{{ money(shown.interest) }}</em></span><span>{{ t.loan.left }}<em>{{ money(shown.left) }}</em></span>
      </div>
    </div>
  </figure>
</template>

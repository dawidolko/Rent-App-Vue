<!-- The mortgage calculator: the visitor's numbers, the result, a chart by year, the formula and one-time costs.
     The own money keeps its share when the price changes. -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import BuyingCosts from '../components/BuyingCosts.vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import LoanChart from '../components/LoanChart.vue';
import AppButton from '../components/ui/AppButton.vue';
import SegmentedChoice from '../components/ui/SegmentedChoice.vue';
import SliderField from '../components/ui/SliderField.vue';
import { repay, type LoanKind } from '../lib/loan.ts';
import { usePage } from '../lib/page.ts';

const { t, to, money, number, locale } = usePage();
const price = ref(650_000);
const own = ref(130_000);
const years = ref(25);
const rate = ref(7);
const kind = ref<LoanKind>('equal');
const extra = ref(0);
const table = ref(false);
const amount = computed(() => Math.max(0, price.value - own.value));
const input = computed(() => ({ amount: amount.value, years: years.value, rate: rate.value, kind: kind.value, extra: extra.value }));
const result = computed(() => repay(input.value));
const plain = computed(() => repay({ ...input.value, extra: 0 }));
const time = (months: number) => t.loan.timeOf(Math.floor(months / 12), months % 12);
const tests = computed(() => [0, 1, 2, 3].map((more) => { const first = repay({ ...input.value, rate: rate.value + more, extra: 0 }).first; return { rate: rate.value + more, first, diff: first - plain.value.first }; }));
const percent = (value: number) => `${number(value, 2)}%`;
const month = computed(() => rate.value / 1200);
watch(price, (next, last) => { own.value = Math.round((own.value / last) * next / 1000) * 1000; });

function remember() {
  const query = new URLSearchParams({ price: String(price.value), own: String(own.value), years: String(years.value), rate: String(rate.value) });
  if (kind.value === 'falling') query.set('kind', 'falling');
  if (extra.value) query.set('extra', String(extra.value));
  history.replaceState(null, '', `${location.pathname}?${query}`);
}
onMounted(() => {
  const query = new URLSearchParams(location.search);
  const read = (name: string, low: number, high: number) => { const value = Number(query.get(name)); return query.has(name) && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : null; };
  const sent = read('price', 50_000, 5_000_000);
  if (sent) { price.value = sent; own.value = Math.round(sent * 0.2 / 1000) * 1000; }
  setTimeout(() => {
    own.value = read('own', 0, price.value) ?? own.value;
    years.value = read('years', 1, 35) ?? years.value;
    rate.value = read('rate', 0, 30) ?? rate.value;
    extra.value = read('extra', 0, 50_000) ?? 0;
    if (query.get('kind') === 'falling') kind.value = 'falling';
    setTimeout(() => watch([price, own, years, rate, kind, extra], remember));
  });
});
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.nav.loan" />
    <h1>{{ t.loan.title }}</h1>
    <p class="lead">{{ t.loan.lead }}</p>
    <div class="loangrid">
      <form class="loanform" @submit.prevent>
        <SliderField v-model="price" :label="t.loan.price" :min="100000" :max="1500000" :top="5000000" :step="5000" :unit="t.currency" />
        <SliderField v-model="own" :label="t.loan.own" :min="0" :max="price" :step="5000" :unit="t.currency" :note="t.loan.share(number(price ? (own / price) * 100 : 0))" />
        <SliderField v-model="rate" :label="t.loan.rate" :min="0" :max="15" :top="30" :step="0.05" :digits="2" unit="%" :note="t.loan.rateNote" />
        <SliderField v-model="years" :label="t.loan.years" :min="1" :max="35" :step="1" />
        <SegmentedChoice v-model="kind" :label="t.loan.kind" :options="(['equal', 'falling'] as const).map((value) => ({ value, label: t.loan.kinds[value] }))" />
        <SliderField v-model="extra" :label="t.loan.extra" :min="0" :max="5000" :top="50000" :step="50" :unit="t.currency" />
      </form>
      <section class="loanresult" aria-labelledby="result">
        <h2 id="result" class="sr">{{ t.loan.result }}</h2>
        <p class="bigresult"><span>{{ kind === 'equal' ? t.loan.instalment : t.loan.firstInstalment }}</span><strong>{{ money(plain.first, 2) }}</strong><small v-if="kind === 'falling'">{{ t.loan.lastInstalment(money(plain.last, 2)) }}</small></p>
        <dl class="pairs"><div><dt>{{ t.loan.amount }}</dt><dd>{{ money(amount) }}</dd></div><div><dt>{{ t.loan.interest }}</dt><dd>{{ money(result.interest) }}</dd></div><div><dt>{{ t.loan.total }}</dt><dd>{{ money(result.total) }}</dd></div><div><dt>{{ t.loan.time }}</dt><dd>{{ time(result.months) }}</dd></div></dl>
        <p v-if="extra && result.months < plain.months" class="saves">{{ t.loan.saves(money(plain.interest - result.interest), time(locale === 'pl' ? result.months : plain.months - result.months)) }}</p>
        <LoanChart v-if="amount" :years="result.years" />
        <AppButton :aria-expanded="table" :size="36" @click="table = !table">{{ table ? t.loan.hideTable : t.loan.showTable }}</AppButton>
        <div v-if="table" class="tablebox" tabindex="0" role="region" :aria-label="t.loan.table"><table><thead><tr><th scope="col">{{ t.loan.year }}</th><th scope="col">{{ t.loan.chartCapital }}</th><th scope="col">{{ t.loan.chartInterest }}</th><th scope="col">{{ t.loan.left }}</th></tr></thead><tbody><tr v-for="item in result.years" :key="item.year"><th scope="row">{{ item.year }}</th><td>{{ money(item.capital) }}</td><td>{{ money(item.interest) }}</td><td>{{ money(item.left) }}</td></tr></tbody></table></div>
      </section>
    </div>
    <div class="flatpair">
      <section aria-labelledby="formula"><h2 id="formula">{{ t.loan.formula }}</h2>
        <template v-if="kind === 'equal'"><h3>{{ t.loan.formulaEqual }}</h3>
          <p class="formula" role="img" aria-label="R = K · r / (1 − (1 + r)^−n)"><i>R</i> = <span class="fraction"><span><i>K</i> · <i>r</i></span><span>1 − (1 + <i>r</i>)<sup>−<i>n</i></sup></span></span></p><p>{{ t.loan.formulaText }}</p>
          <p v-if="rate" class="yours"><b>{{ t.loan.yours }}</b> {{ number(amount) }} · {{ number(month, 6) }} / (1 − (1 + {{ number(month, 6) }})<sup>−{{ years * 12 }}</sup>) = {{ money(plain.first, 2) }}</p></template>
        <template v-else><h3>{{ t.loan.formulaFalling }}</h3><p class="formula"><i>R</i> = <span class="fraction"><span><i>K</i></span><span><i>n</i></span></span> + <i>K</i><sub>{{ locale === 'pl' ? 'zostało' : 'left' }}</sub> · <i>r</i></p><p>{{ t.loan.formulaText }} {{ t.loan.formulaFallingText }}</p>
          <p class="yours"><b>{{ t.loan.yours }}</b> {{ number(amount) }} / {{ years * 12 }} + {{ number(amount) }} · {{ number(month, 6) }} = {{ money(plain.first, 2) }}</p></template>
        <h3>{{ t.loan.not }}</h3><p>{{ t.loan.notText }}</p>
      </section>
      <section aria-labelledby="test"><h2 id="test">{{ t.loan.test }}</h2><p>{{ t.loan.testText }}</p>
        <table class="sums tests"><thead><tr><th scope="col">{{ t.loan.testRate }}</th><th scope="col">{{ kind === 'equal' ? t.loan.instalment : t.loan.firstInstalment }}</th><th scope="col">{{ t.loan.testDiff }}</th></tr></thead><tbody><tr v-for="item in tests" :key="item.rate"><th scope="row">{{ percent(item.rate) }}</th><td>{{ money(item.first) }}</td><td>{{ item.diff ? `+${money(item.diff)}` : '' }}</td></tr></tbody></table>
      </section>
    </div>
    <section class="costsection" aria-labelledby="costs"><div><h2 id="costs">{{ t.loan.costs }}</h2><p>{{ t.loan.costsText }}</p><p><a :href="to({ page: 'guide', id: 'costs' })">{{ t.loan.costGuide }}</a></p></div><BuyingCosts v-model:price="price" /></section>
    <section class="questions" aria-labelledby="questions"><h2 id="questions">{{ t.loan.questionsTitle }}</h2><details v-for="[question, answer] in t.loan.questions" :key="question"><summary>{{ question }}</summary><p>{{ answer }}</p></details></section>
  </div>
</template>

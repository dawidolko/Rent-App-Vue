<!-- One-time costs of buying a flat in Poland, counted from the price and three answers. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { buyingCosts, type Seller } from '../lib/loan.ts';
import { usePage } from '../lib/page.ts';
import SegmentedChoice from './ui/SegmentedChoice.vue';
import SliderField from './ui/SliderField.vue';
import SwitchBox from './ui/SwitchBox.vue';
defineProps<{ own?: boolean }>();
const price = defineModel<number>('price', { default: 650_000 });
const { t, money } = usePage();
const seller = ref<Seller>('person');
const first = ref(true);
const loan = ref(true);
const cost = computed(() => buyingCosts({ price: price.value, seller: seller.value, first: first.value, loan: loan.value }));
const rows = computed(() => (['tax', 'notary', 'application', 'entry', 'register', 'mortgage', 'mortgageTax'] as const).map((id) => ({ id, value: cost.value[id] })).filter((row) => row.value || row.id === 'tax'));
</script>
<template>
  <div class="costs">
    <div class="costform">
      <SliderField v-if="own" v-model="price" :label="t.loan.price" :min="100000" :max="1500000" :top="5000000" :step="10000" :unit="t.currency" />
      <SegmentedChoice v-model="seller" :label="t.loan.seller" :options="(['person', 'developer'] as const).map((value) => ({ value, label: t.loan.sellers[value] }))" />
      <SwitchBox v-if="seller === 'person'" v-model="first" :label="t.loan.first" />
      <SwitchBox v-model="loan" :label="t.loan.withLoan" />
    </div>
    <table class="sums"><tbody>
      <tr v-for="row in rows" :key="row.id"><th scope="row">{{ t.loan.costRows[row.id] }}</th><td>{{ money(row.value) }}</td></tr>
    </tbody><tfoot><tr><th scope="row">{{ t.detail.total }}</th><td>{{ money(cost.total) }}</td></tr></tfoot></table>
    <p class="fieldnote">{{ t.loan.costNote }}</p>
  </div>
</template>

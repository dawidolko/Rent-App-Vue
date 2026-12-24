<!-- Small pictures for the menu and the guides. They are the tools themselves with example data, not drawings of them. -->
<script setup lang="ts">
import { flatById } from '../lib/building.ts';
import { buyingCosts, repay } from '../lib/loan.ts';
import type { GuideId } from '../lib/routes.ts';
import BuildingView from './BuildingView.vue';
import FlatPlan from './FlatPlan.vue';
import LoanChart from './LoanChart.vue';
import SunTable from './SunTable.vue';
defineProps<{ of: GuideId | 'loan' | 'compare' }>();
const loan = repay({ amount: 500_000, years: 14, rate: 7, kind: 'equal', extra: 0 }).years;
const cost = buyingCosts({ price: 600_000, seller: 'person', first: false, loan: true });
const parts = [cost.tax, cost.notary, cost.application, cost.entry + cost.mortgage + cost.mortgageTax];
</script>
<template>
  <span class="toolpicture" :class="of" aria-hidden="true">
    <LoanChart v-if="of === 'loan'" :years="loan" bare />
    <template v-else-if="of === 'compare'"><FlatPlan :flat="flatById('3-02')!" :scale="11.6" bare /><FlatPlan :flat="flatById('3-01')!" :scale="11.6" bare /></template>
    <FlatPlan v-else-if="of === 'plan'" :flat="flatById('3-02')!" bare />
    <SunTable v-else-if="of === 'sun'" :sides="['south', 'east']" bare />
    <span v-else-if="of === 'costs'" class="costbars"><i v-for="(part, index) in parts" :key="index" :style="{ width: `${Math.max(4, (part / parts[0]) * 100)}%` }" /></span>
    <BuildingView v-else label="" :floor="2" flat="2-03" still />
  </span>
</template>

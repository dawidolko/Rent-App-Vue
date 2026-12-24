<!-- One flat: the plan with sizes, the facts, its place in the building, sunlight and costs. -->
<script setup lang="ts">
import { computed } from 'vue';
import BuildingView from '../components/BuildingView.vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import FlatActions from '../components/FlatActions.vue';
import FlatCard from '../components/FlatCard.vue';
import FlatPlan from '../components/FlatPlan.vue';
import PriceTag from '../components/PriceTag.vue';
import StateMark from '../components/StateMark.vue';
import SunTable from '../components/SunTable.vue';
import AppButton from '../components/ui/AppButton.vue';
import { flatById, flats, monthly, priceForMetre, roomsOf, type Flat } from '../lib/building.ts';
import { buyingCosts } from '../lib/loan.ts';
import { usePage } from '../lib/page.ts';

const props = defineProps<{ id: string }>();
const { t, to, money, area } = usePage();
const flat = flatById(props.id) as Flat;
const sides = t.sides(flat.sides.map((side) => t.side[side]));
const rooms = roomsOf(flat);
const order = flats.indexOf(flat);
const [before, after] = [flats[order - 1], flats[order + 1]];
const similar = computed(() => flats.filter((item) => item.id !== flat.id && item.state === 'free' && item.offer === flat.offer)
  .sort((a, b) => Math.abs(a.area - flat.area) * 20 + Math.abs(a.floor - flat.floor) - Math.abs(b.area - flat.area) * 20 - Math.abs(b.floor - flat.floor)).slice(0, 4));
const extra = buyingCosts({ price: flat.price, seller: 'developer', first: false, loan: true }).total;
const print = () => window.print();
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :items="[{ name: t.nav.flats, href: to({ page: 'flats' }) }]" :here="`${t.flat} ${flat.number}`" />
    <div class="flathead">
      <div><h1>{{ t.detail.title(flat.number, t.type[flat.type], t.offerLow[flat.offer]) }}</h1><p class="flatline"><StateMark :flat="flat" />{{ t.floor(flat.floor) }}, {{ area(flat.area) }}. {{ t.detail.note }}</p></div>
      <PriceTag :flat="flat" fee />
    </div>
    <div class="flatgrid">
      <section class="planbox" aria-labelledby="plan">
        <h2 id="plan" class="sr">{{ t.detail.plan }}</h2>
        <FlatPlan :flat="flat" detail />
        <p class="fieldnote">{{ t.detail.planText }}</p>
      </section>
      <section class="roomlist" aria-labelledby="rooms">
        <h2 id="rooms">{{ t.detail.rooms }}</h2>
        <dl class="pairs"><div v-for="(room, index) in rooms" :key="index"><dt>{{ t.room[room.kind] }}</dt><dd>{{ area(room.area) }}</dd></div><div class="all"><dt>{{ t.detail.total }}</dt><dd>{{ area(flat.area) }}</dd></div></dl>
      </section>
      <aside class="facts">
        <FlatActions :flat="flat"><AppButton icon="print" :only="t.detail.print" @click="print" /></FlatActions>
        <h2>{{ t.detail.facts }}</h2>
        <dl class="pairs">
          <div><dt>{{ t.detail.fact.area }}</dt><dd>{{ area(flat.area) }}</dd></div>
          <div><dt>{{ t.detail.fact.rooms }}</dt><dd>{{ t.type[flat.type] }}</dd></div>
          <div><dt>{{ t.detail.fact.floor }}</dt><dd>{{ t.floor(flat.floor) }}</dd></div>
          <div><dt>{{ t.detail.fact.sides }}</dt><dd>{{ sides }}</dd></div>
          <div><dt>{{ t.detail.fact.metre }}</dt><dd>{{ money(priceForMetre(flat)) }}</dd></div>
          <div><dt>{{ t.outdoor[flat.outdoor] }}</dt><dd>{{ area(flat.outdoorArea) }}</dd></div>
          <div><dt>{{ t.detail.fact.finish }}</dt><dd>{{ t.finish[flat.offer][flat.finished ? 'yes' : 'no'] }}</dd></div>
          <div><dt>{{ t.detail.fact.keys }}</dt><dd>{{ t.weeks(flat.weeks) }}</dd></div>
          <div v-if="flat.offer === 'rent'"><dt>{{ t.detail.fact.deposit }}</dt><dd>{{ t.detail.depositText }}</dd></div>
        </dl>
      </aside>
    </div>
    <div class="flatpair">
      <section aria-labelledby="where"><h2 id="where">{{ t.detail.where }}</h2><p>{{ t.detail.whereText(t.floorLow(flat.floor), sides) }}</p>
        <a class="wherelink" :href="`${to({ page: 'home' })}#${flat.id}`"><BuildingView :label="t.list.view" :floor="flat.floor" :flat="flat.id" :turn="flat.place.side === 'north'" :shown="[flat.id]" still /></a></section>
      <section aria-labelledby="sun"><h2 id="sun">{{ t.detail.sun }}</h2><p>{{ t.detail.sunText }}</p><SunTable :sides="flat.sides" /></section>
    </div>
    <div class="flatpair">
      <section aria-labelledby="cost"><h2 id="cost">{{ t.detail.cost[flat.offer] }}</h2>
        <table v-if="flat.offer === 'sale'" class="sums"><tbody><tr><th scope="row">{{ t.detail.buyRows.price }}</th><td>{{ money(flat.price) }}</td></tr><tr><th scope="row">{{ t.detail.buyRows.extra }}</th><td>{{ money(extra) }}</td></tr></tbody><tfoot><tr><th scope="row">{{ t.detail.total }}</th><td>{{ money(flat.price + extra) }}</td></tr></tfoot></table>
        <table v-else class="sums"><tbody><tr><th scope="row">{{ t.detail.rentRow }}</th><td>{{ money(flat.price) }}</td></tr><tr><th scope="row">{{ t.detail.feeRow }}</th><td>{{ money(flat.fee) }}</td></tr></tbody><tfoot><tr><th scope="row">{{ t.detail.rentSum }}</th><td>{{ money(monthly(flat)) }}</td></tr></tfoot></table>
        <template v-if="flat.offer === 'sale'"><AppButton :href="`${to({ page: 'loan' })}?price=${flat.price}`" icon="calculator">{{ t.detail.loanLink }}</AppButton><p class="under"><a :href="to({ page: 'guide', id: 'costs' })">{{ t.detail.buyLink }}</a></p></template>
        <template v-else><p>{{ t.detail.meters }}</p></template>
      </section>
      <section aria-labelledby="visit"><h2 id="visit">{{ t.detail.visit }}</h2><ul class="ticks"><li v-for="item in t.detail.visits" :key="item">{{ item }}</li></ul></section>
    </div>
    <section v-if="similar.length" class="block" aria-labelledby="similar"><h2 id="similar">{{ t.detail.similar }}</h2><div class="cards even"><FlatCard v-for="item in similar" :key="item.id" :flat="item" heading="h3" /></div></section>
    <nav class="nextprev" :aria-label="t.nav.flats"><a v-if="before" :href="to({ page: 'flat', id: before.id })" rel="prev"><small>{{ t.detail.prev }}</small>{{ before.number }}</a><a v-if="after" :href="to({ page: 'flat', id: after.id })" rel="next"><small>{{ t.detail.next }}</small>{{ after.number }}</a></nav>
  </div>
</template>

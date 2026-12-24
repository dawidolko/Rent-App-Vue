<!-- Home: the building first, then the cheapest free flats, the loan and the guides. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import BuildingExplorer from '../components/BuildingExplorer.vue';
import FlatCard from '../components/FlatCard.vue';
import ToolPicture from '../components/ToolPicture.vue';
import AppButton from '../components/ui/AppButton.vue';
import SliderField from '../components/ui/SliderField.vue';
import { guideTitles } from '../content/guides.ts';
import { flats, type Flat, type FlatType, type Offer } from '../lib/building.ts';
import { equalInstalment } from '../lib/loan.ts';
import { usePage } from '../lib/page.ts';
import { GUIDES } from '../lib/routes.ts';

const { t, to, money, locale } = usePage();
const free = flats.filter((flat) => flat.state === 'free');
const cheapest = (offer: Offer) => (['studio', 'two', 'three', 'four'] as FlatType[]).map((type) => free.filter((flat) => flat.type === type && flat.offer === offer).sort((a, b) => a.price - b.price)[0]).filter((flat): flat is Flat => Boolean(flat));
const picked = [...cheapest('sale'), ...cheapest('rent')];
const price = ref(636_000);
const rate = ref(7);
const instalment = computed(() => equalInstalment(price.value * 0.8, 300, rate.value));
</script>
<template>
  <div class="stage"><div class="wrap"><BuildingExplorer><h1>{{ t.home.title }}</h1><p class="lead">{{ t.home.lead }}</p></BuildingExplorer></div></div>
  <section class="wrap block" aria-labelledby="free">
    <div class="blockhead"><div><h2 id="free">{{ t.home.freeTitle }}</h2><p>{{ t.home.freeText }}</p></div><AppButton :href="to({ page: 'flats' })" after="arrow">{{ t.home.freeAll(free.length) }}</AppButton></div>
    <div class="cards even"><FlatCard v-for="flat in picked" :key="flat.id" :flat="flat" heading="h3" /></div>
  </section>
  <section class="band" aria-labelledby="loan"><div class="wrap loanteaser">
    <div><h2 id="loan">{{ t.home.loanTitle }}</h2><p>{{ t.home.loanText }}</p><AppButton :href="to({ page: 'loan' })" after="arrow">{{ t.home.loanOpen }}</AppButton></div>
    <div class="teaserform"><SliderField v-model="price" :label="t.loan.price" :min="300000" :max="1000000" :top="5000000" :step="1000" :unit="t.currency" /><SliderField v-model="rate" :label="t.loan.rate" :min="0" :max="15" :step="0.05" :digits="2" unit="%" :note="t.loan.rateNote" /></div>
    <p class="teaserresult"><span>{{ t.loan.instalment }}</span><strong>{{ money(instalment) }}</strong><small>{{ t.home.loanSmall }}</small></p>
  </div></section>
  <section class="wrap block" aria-labelledby="guides">
    <div class="blockhead"><div><h2 id="guides">{{ t.home.guidesTitle }}</h2><p>{{ t.home.guidesText }}</p></div></div>
    <ul class="guidecards"><li v-for="id in GUIDES" :key="id"><a :href="to({ page: 'guide', id })"><ToolPicture :of="id" /><strong>{{ guideTitles[locale][id].title }}</strong><span>{{ guideTitles[locale][id].line }}</span></a></li></ul>
  </section>
  <section class="wrap block truth" aria-labelledby="truth"><h2 id="truth">{{ t.home.aboutTitle }}</h2><div><p v-for="text in t.home.about" :key="text">{{ text }}</p><a :href="to({ page: 'about' })">{{ t.demo.more }}</a></div></section>
</template>

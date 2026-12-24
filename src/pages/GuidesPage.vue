<!-- The list of guides. -->
<script setup lang="ts">
import CrumbTrail from '../components/CrumbTrail.vue';
import ToolPicture from '../components/ToolPicture.vue';
import { guideTitles } from '../content/guides.ts';
import { usePage } from '../lib/page.ts';
import { GUIDES } from '../lib/routes.ts';
const { t, to, locale } = usePage();
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.foot.guides" />
    <h1>{{ t.guides.title }}</h1>
    <p class="lead">{{ t.guides.lead }}</p>
    <ul class="guiderows"><li v-for="id in GUIDES" :key="id"><a :href="to({ page: 'guide', id })"><ToolPicture :of="id" /><span><h2>{{ guideTitles[locale][id].title }}</h2><span>{{ guideTitles[locale][id].lead }}</span></span></a></li></ul>
  </div>
</template>

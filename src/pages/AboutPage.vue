<!-- What is invented, what is real, and what happens with the visitor's data. -->
<script setup lang="ts">
import CrumbTrail from '../components/CrumbTrail.vue';
import AppButton from '../components/ui/AppButton.vue';
import { usePage } from '../lib/page.ts';
import { SITE } from '../lib/routes.ts';
const { t } = usePage();
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.nav.about" />
    <h1>{{ t.about.title }}</h1>
    <p class="lead">{{ t.about.lead }}</p>
    <div class="aboutparts"><section v-for="[name, texts] in t.about.parts" :key="name"><h2>{{ name }}</h2><div><p v-for="text in texts" :key="text">{{ text }}</p></div></section></div>
    <p class="comparebar"><AppButton icon="github" :href="SITE.source">{{ t.about.source }}</AppButton><AppButton icon="flag" look="quiet" :href="`${SITE.source}/issues`">{{ t.about.report }}</AppButton></p>
  </div>
</template>

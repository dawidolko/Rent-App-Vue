<!-- The page for an address that leads nowhere. -->
<script setup lang="ts">
import BuildingView from '../components/BuildingView.vue';
import AppButton from '../components/ui/AppButton.vue';
import { usePage } from '../lib/page.ts';
const { t, to } = usePage();
</script>
<template>
  <div class="wrap page missing"><div><h1>{{ t.missing.title }}</h1><p class="lead">{{ t.missing.text }}</p><p class="comparebar"><AppButton look="main" :href="to({ page: 'home' })">{{ t.missing.home }}</AppButton><AppButton :href="to({ page: 'flats' })">{{ t.missing.flats }}</AppButton></p></div><BuildingView label="" :shown="[]" still aria-hidden="true" /></div>
</template>

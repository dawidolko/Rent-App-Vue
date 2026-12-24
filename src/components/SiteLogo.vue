<!-- The name with the red corner of the first version. The same corner marks the chosen flat. -->
<script setup lang="ts">
import { usePage } from '../lib/page.ts';
const { t, to } = usePage();
</script>
<template>
  <a class="logo" :href="to({ page: 'home' })" :aria-label="`Rent App, ${t.nav.home.toLowerCase()}`">Rent App<svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M0 1.75H11.25V13" fill="none" stroke="currentColor" stroke-width="3.5" /></svg></a>
</template>

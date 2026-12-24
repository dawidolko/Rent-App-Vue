<!-- One outline icon. It is always decoration: the control around it carries the name. -->
<script setup lang="ts">
import { ICONS, type IconName } from './icons.ts';
defineProps<{ name: IconName; size?: number }>();
</script>
<template>
  <!-- eslint-disable-next-line vue/no-v-html -- shapes from our own file -->
  <svg class="icon" :width="size ?? 20" :height="size ?? 20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="ICONS[name]" />
</template>

<!-- The way from the home page to this one. -->
<script setup lang="ts">
import { usePage } from '../lib/page.ts';
import AppIcon from './ui/AppIcon.vue';
defineProps<{ items?: { name: string; href: string }[]; here: string }>();
const { t, to } = usePage();
</script>
<template>
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a :href="to({ page: 'home' })">{{ t.nav.home }}</a></li><li v-for="item in items ?? []" :key="item.href"><AppIcon name="right" :size="14" /><a :href="item.href">{{ item.name }}</a></li><li><AppIcon name="right" :size="14" /><span aria-current="page">{{ here }}</span></li></ol></nav>
</template>

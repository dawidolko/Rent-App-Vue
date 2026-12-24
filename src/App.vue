<!-- The frame of every page: header, the note about the demonstration, the page itself, footer. -->
<script setup lang="ts">
import { provide, type Component } from 'vue';
import NoticeBar from './components/NoticeBar.vue';
import SiteFooter from './components/SiteFooter.vue';
import SiteHeader from './components/SiteHeader.vue';
import { PAGE, type Page } from './lib/page.ts';
import { pathOf } from './lib/routes.ts';
const props = defineProps<{ page: Page; content: Component; body: string }>();
provide(PAGE, props.page);
const { text, locale, view } = props.page;
</script>
<template>
  <a class="skip" href="#main-content">{{ text.skip }}</a>
  <SiteHeader />
  <aside class="demo" :aria-label="text.demo.short"><p class="wrap"><b>{{ text.demo.short }}</b> {{ text.demo.line }} <a :href="pathOf(locale, { page: 'about' })">{{ text.demo.more }}</a></p></aside>
  <main id="main-content" tabindex="-1">
    <component :is="content" v-bind="'id' in view ? (view.page === 'guide' ? { id: view.id, body } : { id: view.id }) : {}" />
  </main>
  <SiteFooter />
  <NoticeBar />
</template>

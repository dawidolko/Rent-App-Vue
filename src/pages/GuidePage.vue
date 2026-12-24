<!-- One guide: a tool to try, the text with its contents, and the sources. The text comes from the page itself, see src/client.ts. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import BuyingCosts from '../components/BuyingCosts.vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import FlatPlan from '../components/FlatPlan.vue';
import SunTable from '../components/SunTable.vue';
import ToolPicture from '../components/ToolPicture.vue';
import { guideTitles } from '../content/guides.ts';
import { flatById, type Side } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';
import { GUIDES, type GuideId } from '../lib/routes.ts';
const props = defineProps<{ id: GuideId; body: string }>();
const { t, to, locale } = usePage();
const info = guideTitles[locale][props.id];
const contents = computed(() => [...props.body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(([, id, name]) => ({ id, name })));
const price = ref(650_000);
const SIDES: Side[] = ['south', 'west', 'east', 'north'];
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :items="[{ name: t.foot.guides, href: to({ page: 'guides' }) }]" :here="info.short" />
    <h1>{{ info.title }}</h1>
    <p class="lead">{{ info.lead }}</p>
    <div class="guidegrid">
      <nav class="contents" :aria-label="t.guides.contents"><h2>{{ t.guides.contents }}</h2><ol><li v-for="item in contents" :key="item.id"><a :href="`#${item.id}`">{{ item.name }}</a></li></ol></nav>
      <div>
        <div class="guidetool" :class="id">
          <FlatPlan v-if="id === 'plan'" :flat="flatById('4-01')!" detail />
          <SunTable v-else-if="id === 'sun'" :sides="SIDES" />
          <BuyingCosts v-else-if="id === 'costs'" v-model:price="price" own />
          <ToolPicture v-else of="renting" />
        </div>
        <!-- eslint-disable-next-line vue/no-v-html -- our own Markdown, turned into HTML during the build -->
        <div id="guide-body" class="prose" v-html="body" />
        <section v-if="info.sources.length" class="sources"><h2>{{ t.guides.sources }}</h2><ul><li v-for="[name, address] in info.sources" :key="address"><a :href="address">{{ name }}</a></li></ul><p>{{ t.guides.checked }}. <template v-if="id !== 'sun'">{{ t.guides.law }}</template></p></section>
      </div>
    </div>
    <section class="block" aria-labelledby="more"><h2 id="more">{{ t.guides.more }}</h2><ul class="guidecards three"><li v-for="other in GUIDES.filter((item) => item !== id)" :key="other"><a :href="to({ page: 'guide', id: other })"><ToolPicture :of="other" /><strong>{{ guideTitles[locale][other].title }}</strong><span>{{ guideTitles[locale][other].line }}</span></a></li></ul></section>
  </div>
</template>

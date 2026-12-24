<!-- The footer: every page of the site, the languages, the project and ways to support its author. -->
<script setup lang="ts">
import { usePage } from '../lib/page.ts';
import { GUIDES, LOCALES, pathOf, SITE } from '../lib/routes.ts';
import { guideTitles } from '../content/guides.ts';
import SiteLogo from './SiteLogo.vue';
import AppIcon from './ui/AppIcon.vue';
const { t, to, view, locale } = usePage();
const other = LOCALES.find((item) => item !== locale)!;
</script>
<template>
  <footer class="foot">
    <div class="wrap footgrid">
      <div class="footlead"><SiteLogo /><p>{{ t.foot.lead }}</p><p class="footdemo">{{ t.demo.line }}</p></div>
      <nav :aria-label="t.foot.building"><h2>{{ t.foot.building }}</h2><ul>
        <li><a :href="to({ page: 'home' })">{{ t.nav.cta }}</a></li><li><a :href="to({ page: 'flats' })">{{ t.nav.flats }}</a></li><li><a :href="to({ page: 'saved' })">{{ t.nav.saved }}</a></li><li><a :href="to({ page: 'compare' })">{{ t.nav.compare }}</a></li><li><a :href="to({ page: 'loan' })">{{ t.nav.loan }}</a></li>
      </ul></nav>
      <nav :aria-label="t.foot.guides"><h2>{{ t.foot.guides }}</h2><ul><li v-for="id in GUIDES" :key="id"><a :href="to({ page: 'guide', id })">{{ guideTitles[locale][id].short }}</a></li><li><a :href="to({ page: 'guides' })">{{ t.nav.guides }}</a></li></ul></nav>
      <nav :aria-label="t.foot.project"><h2>{{ t.foot.project }}</h2><ul>
        <li><a :href="to({ page: 'about' })">{{ t.nav.about }}</a></li><li><a :href="pathOf(other, view)" :hreflang="other" :lang="other">{{ t.otherLang }}</a></li>
        <li><a :href="SITE.source" target="_blank" rel="noopener"><AppIcon name="github" :size="18" />{{ t.foot.source }}<span class="sr"> ({{ t.nav.newTab }})</span></a></li>
        <li><a :href="SITE.sponsors" target="_blank" rel="noopener"><AppIcon name="heart" :size="18" />GitHub Sponsors<span class="sr"> ({{ t.nav.newTab }})</span></a></li>
        <li><a :href="SITE.coffee" target="_blank" rel="noopener"><AppIcon name="coffee" :size="18" />Buy Coffee<span class="sr"> ({{ t.nav.newTab }})</span></a></li>
      </ul></nav>
    </div>
    <div class="wrap footend"><p>{{ t.foot.made }} <a :href="SITE.maker.url">{{ SITE.maker.name }}</a>. {{ t.foot.licence }}</p><div class="install"><button type="button" class="btn line s40" data-pwa-install aria-expanded="false"><AppIcon name="download" :size="18" />{{ t.nav.install }}</button><p hidden data-pwa-hint>{{ t.nav.installHint }}</p></div></div>
  </footer>
</template>

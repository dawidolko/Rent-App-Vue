<!-- The header: menu with pictures of the tools, saved flats, language, theme, and a full sheet instead of the menu on a phone. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { usePage } from '../lib/page.ts';
import { GUIDES, LOCALES, pathOf, sameView, SITE, type View } from '../lib/routes.ts';
import { dark, store, toggleTheme } from '../lib/store.ts';
import { guideTitles } from '../content/guides.ts';
import SiteLogo from './SiteLogo.vue';
import ToolPicture from './ToolPicture.vue';
import AppButton from './ui/AppButton.vue';
import AppIcon from './ui/AppIcon.vue';
import ModalBox from './ui/ModalBox.vue';
import { openAccessibility } from './widgets.ts';

const { t, to, view, locale } = usePage();
const other = LOCALES.find((item) => item !== locale)!;
const wide = ref(false);
const sheet = ref(false);
const edge = ref(false);
const root = ref<HTMLElement>();
const opener = ref<HTMLButtonElement>();
const here = (target: View) => (sameView(view, target) ? 'page' : undefined);
const inTools = ['loan', 'guides', 'guide'].includes(view.page);
const tools = [
  { view: { page: 'loan' } as View, picture: 'loan' as const, name: t.nav.loan, line: t.nav.loanLine },
  { view: { page: 'compare' } as View, picture: 'compare' as const, name: t.nav.compare, line: t.nav.compareLine },
];
const guides = GUIDES.map((id) => ({ view: { page: 'guide', id } as View, picture: id, name: guideTitles[locale][id].short, line: guideTitles[locale][id].line }));

const scroll = () => { edge.value = scrollY > 4; };
const outside = (event: Event) => { if (!root.value?.contains(event.target as Node)) wide.value = false; };
const key = (event: KeyboardEvent) => { if (event.key === 'Escape' && wide.value) { wide.value = false; opener.value?.focus(); } };
watch(wide, (on) => { const act = on ? addEventListener : removeEventListener; act('pointerdown', outside); act('focusin', outside); });
onMounted(() => { scroll(); addEventListener('scroll', scroll, { passive: true }); addEventListener('keydown', key); });
onBeforeUnmount(() => { removeEventListener('scroll', scroll); removeEventListener('keydown', key); });
const settings = () => { sheet.value = false; setTimeout(openAccessibility, 60); };
</script>
<template>
  <header ref="root" class="head" :class="{ edge: edge || wide }">
    <div class="wrap headrow">
      <SiteLogo />
      <nav class="headnav" :aria-label="t.nav.main">
        <a :href="to({ page: 'flats' })" :aria-current="here({ page: 'flats' }) ?? (view.page === 'flat' ? 'true' : undefined)">{{ t.nav.flats }}</a>
        <a :href="to({ page: 'compare' })" :aria-current="here({ page: 'compare' })">{{ t.nav.compare }}<span v-if="store.compared.length" class="count">{{ store.compared.length }}</span></a>
        <button ref="opener" type="button" :aria-expanded="wide" aria-controls="tools" :class="{ here: inTools }" @click="wide = !wide">{{ t.nav.tools }}<AppIcon name="down" :size="16" /></button>
        <a :href="to({ page: 'about' })" :aria-current="here({ page: 'about' })">{{ t.nav.about }}</a>
      </nav>
      <div class="headend">
        <a class="btn quiet s40 langlink wideonly" :href="pathOf(other, view)" :hreflang="other" :lang="other"><AppIcon name="language" />{{ t.otherLang }}</a>
        <AppButton look="quiet" :icon="dark ? 'sun' : 'moon'" :only="t.nav.theme(dark)" class="wideonly" @click="toggleTheme" />
        <AppButton look="quiet" icon="accessible" :only="t.nav.accessibility" data-a11y-open @click="openAccessibility" />
        <AppButton look="quiet" :icon="store.saved.length ? 'heartFull' : 'heart'" :only="`${t.nav.saved}${store.saved.length ? `, ${store.saved.length}` : ''}`" :href="to({ page: 'saved' })" class="heart" :class="{ some: store.saved.length }" />
        <AppButton v-if="view.page === 'home'" look="main" :href="to({ page: 'flats' })" class="headmain">{{ t.nav.ctaHome }}</AppButton>
        <AppButton v-else look="main" :href="to({ page: 'home' })" class="headmain">{{ t.nav.cta }}</AppButton>
        <AppButton look="quiet" icon="menu" :only="t.nav.menu" :tip="false" class="phoneonly" @click="sheet = true" />
      </div>
    </div>
    <div v-if="wide" id="tools" class="mega">
      <div class="wrap megagrid">
        <ul class="megatools"><li v-for="item in tools" :key="item.name"><a :href="to(item.view)" :aria-current="here(item.view)"><ToolPicture :of="item.picture" /><strong>{{ item.name }}</strong><span>{{ item.line }}</span></a></li></ul>
        <ul class="megaguides"><li v-for="item in guides" :key="item.name"><a :href="to(item.view)" :aria-current="here(item.view)"><ToolPicture :of="item.picture" /><span><strong>{{ item.name }}</strong><span>{{ item.line }}</span></span></a></li></ul>
        <p class="megaend"><a :href="to({ page: 'guides' })">{{ t.nav.guides }}</a><a :href="SITE.sponsors" target="_blank" rel="noopener"><AppIcon name="heart" :size="18" />GitHub Sponsors<span class="sr"> ({{ t.nav.newTab }})</span></a><a :href="SITE.coffee" target="_blank" rel="noopener"><AppIcon name="coffee" :size="18" />Buy Coffee<span class="sr"> ({{ t.nav.newTab }})</span></a></p>
      </div>
    </div>
    <ModalBox v-model="sheet" :label="t.nav.menu">
      <div class="sheethead"><SiteLogo /><AppButton look="quiet" :size="44" icon="x" :only="t.nav.close" :tip="false" @click="sheet = false" /></div>
      <nav class="sheetnav" tabindex="-1" autofocus :aria-label="t.nav.menu">
        <AppButton look="main" :size="44" after="arrow" :href="to({ page: 'home' })" @click="sheet = false">{{ t.nav.cta }}</AppButton>
        <a :href="to({ page: 'flats' })" :aria-current="here({ page: 'flats' })"><AppIcon name="list" />{{ t.nav.flats }}</a>
        <a :href="to({ page: 'saved' })" :aria-current="here({ page: 'saved' })"><AppIcon name="heart" />{{ t.nav.saved }}<span v-if="store.saved.length" class="count">{{ store.saved.length }}</span></a>
        <a :href="to({ page: 'compare' })" :aria-current="here({ page: 'compare' })"><AppIcon name="compare" />{{ t.nav.compare }}<span v-if="store.compared.length" class="count">{{ store.compared.length }}</span></a>
        <a :href="to({ page: 'loan' })" :aria-current="here({ page: 'loan' })"><AppIcon name="calculator" />{{ t.nav.loan }}</a>
        <h2>{{ t.foot.guides }}</h2>
        <a v-for="item in guides" :key="item.name" :href="to(item.view)" :aria-current="here(item.view)"><AppIcon :name="({ plan: 'ruler', sun: 'compass', costs: 'receipt', renting: 'key' } as const)[item.picture]" />{{ item.name }}</a>
        <h2>{{ t.nav.settings }}</h2>
        <a :href="pathOf(other, view)" :hreflang="other" :lang="other"><AppIcon name="language" />{{ t.otherLang }}</a>
        <button type="button" @click="toggleTheme"><AppIcon :name="dark ? 'sun' : 'moon'" />{{ t.nav.theme(dark) }}</button>
        <button type="button" @click="settings"><AppIcon name="accessible" />{{ t.nav.accessibility }}</button>
        <a :href="to({ page: 'about' })" :aria-current="here({ page: 'about' })"><AppIcon name="info" />{{ t.nav.about }}</a>
        <h2>{{ t.nav.support }}</h2>
        <a :href="SITE.sponsors" target="_blank" rel="noopener"><AppIcon name="heart" />GitHub Sponsors<span class="sr"> ({{ t.nav.newTab }})</span></a>
        <a :href="SITE.coffee" target="_blank" rel="noopener"><AppIcon name="coffee" />Buy Coffee<span class="sr"> ({{ t.nav.newTab }})</span></a>
      </nav>
    </ModalBox>
  </header>
</template>

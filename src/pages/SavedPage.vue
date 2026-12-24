<!-- Saved flats, or a list that somebody sent in the address. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import CrumbTrail from '../components/CrumbTrail.vue';
import FlatCard from '../components/FlatCard.vue';
import AppButton from '../components/ui/AppButton.vue';
import { flatById, type Flat } from '../lib/building.ts';
import { notify, usePage } from '../lib/page.ts';
import { setCompared, store, toggleSaved } from '../lib/store.ts';

const { t, to } = usePage();
const sent = ref<string[]>([]);
const list = (ids: string[]) => ids.map((id) => flatById(id)).filter((flat): flat is Flat => Boolean(flat));
const saved = computed(() => list(store.saved));
const received = computed(() => list(sent.value));
async function share() { await navigator.clipboard.writeText(`${location.origin}${location.pathname}?flats=${store.saved.join('.')}`); notify(t.comparison.copied); }
function take() {
  for (const flat of received.value) if (!store.saved.includes(flat.id)) toggleSaved(flat.id);
  sent.value = [];
  history.replaceState(null, '', location.pathname);
}
function compare() { setCompared(store.saved.slice(0, 3)); location.assign(to({ page: 'compare' })); }
const clear = () => { for (const id of [...store.saved]) toggleSaved(id); };
onMounted(() => { sent.value = (new URLSearchParams(location.search).get('flats') ?? '').split('.').filter((id) => flatById(id)); });
</script>
<template>
  <div class="wrap page">
    <CrumbTrail :here="t.nav.saved" />
    <h1>{{ t.savedPage.title }}</h1>
    <p class="lead">{{ t.savedPage.lead }}</p>
    <section v-if="received.length" class="received"><div class="blockhead"><h2>{{ t.savedPage.shared }}</h2><AppButton look="main" icon="heart" @click="take">{{ t.savedPage.take }}</AppButton></div><div class="cards"><FlatCard v-for="flat in received" :key="flat.id" :flat="flat" heading="h3" /></div></section>
    <template v-if="saved.length">
      <div class="comparebar"><AppButton icon="link" @click="share">{{ t.savedPage.share }}</AppButton><AppButton v-if="saved.length > 1" icon="compare" @click="compare">{{ saved.length > 3 ? t.savedPage.compare : t.nav.compare }}</AppButton><AppButton look="quiet" icon="trash" @click="clear">{{ t.savedPage.clear }}</AppButton></div>
      <div class="cards"><FlatCard v-for="flat in saved" :key="flat.id" :flat="flat" /></div>
    </template>
    <div v-else-if="!received.length" class="empty"><h2>{{ t.savedPage.empty }}</h2><p>{{ t.savedPage.emptyText }}</p><AppButton look="main" :href="to({ page: 'flats' })">{{ t.savedPage.browse }}</AppButton></div>
  </div>
</template>

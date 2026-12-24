<!-- Save and compare, the same two buttons everywhere a flat is shown. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { Flat } from '../lib/building.ts';
import { notify, usePage } from '../lib/page.ts';
import { store, toggleCompared, toggleSaved } from '../lib/store.ts';
import AppButton from './ui/AppButton.vue';
const props = defineProps<{ flat: Flat; small?: boolean }>();
const { t, to } = usePage();
const saved = computed(() => store.saved.includes(props.flat.id));
const compared = computed(() => store.compared.includes(props.flat.id));
const save = () => notify(toggleSaved(props.flat.id) ? t.save.added : t.save.removed);
const compare = () => notify(t.compare[toggleCompared(props.flat.id)], { text: t.compare.open, href: to({ page: 'compare' }) });
</script>
<template>
  <div class="actions">
    <template v-if="small">
      <AppButton look="quiet" :size="36" :icon="saved ? 'heartFull' : 'heart'" :only="`${t.save.add}: ${flat.number}`" :pressed="saved" :tip="false" class="heart" @click="save" />
      <AppButton look="quiet" :size="36" icon="compare" :only="`${t.compare.add}: ${flat.number}`" :pressed="compared" :tip="false" @click="compare" />
    </template>
    <template v-else>
      <AppButton :icon="saved ? 'heartFull' : 'heart'" :pressed="saved" class="heart" @click="save">{{ saved ? t.save.on : t.save.add }}</AppButton>
      <AppButton icon="compare" :pressed="compared" @click="compare">{{ compared ? t.compare.on : t.compare.add }}</AppButton>
      <slot />
    </template>
  </div>
</template>

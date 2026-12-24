<!-- Short messages at the bottom of the screen, and the notice that a new version of the site is ready. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { usePage } from '../lib/page.ts';
import AppButton from './ui/AppButton.vue';
import AppIcon from './ui/AppIcon.vue';
const { t } = usePage();
const notice = ref<{ text: string; link?: { text: string; href: string } } | null>(null);
const update = ref(false);
const reload = () => location.reload();
onMounted(() => {
  let timer = 0;
  addEventListener('rentapp:notice', (event) => { notice.value = (event as CustomEvent).detail; clearTimeout(timer); timer = window.setTimeout(() => { notice.value = null; }, notice.value?.link ? 6000 : 3000); });
  addEventListener('rentapp:update', () => { update.value = true; });
});
</script>
<template>
  <div class="notices" role="status">
    <p v-if="notice" class="notice"><AppIcon name="check" :size="18" />{{ notice.text }}<a v-if="notice.link" :href="notice.link.href">{{ notice.link.text }}</a></p>
    <div v-if="update" class="notice"><span>{{ t.update.text }}</span><AppButton :size="32" icon="refresh" @click="reload">{{ t.update.button }}</AppButton><AppButton look="quiet" :size="32" icon="x" :only="t.nav.close" :tip="false" @click="update = false" /></div>
  </div>
</template>

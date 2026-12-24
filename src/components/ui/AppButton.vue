<!-- The button of the site, or a link that looks like one when it gets an address. With `only` the text becomes the name of an icon button and its tooltip. -->
<script setup lang="ts">
import AppIcon from './AppIcon.vue';
import type { IconName } from './icons.ts';
withDefaults(defineProps<{ look?: 'main' | 'line' | 'quiet'; size?: 32 | 36 | 40 | 44; icon?: IconName; after?: IconName; only?: string; href?: string; pressed?: boolean; tip?: boolean }>(), { look: 'line', size: 40, icon: undefined, after: undefined, only: undefined, href: undefined, pressed: undefined, tip: true });
</script>
<template>
  <component :is="href ? 'a' : 'button'" :href="href" :type="href ? undefined : 'button'" class="btn" :class="[look, `s${size}`, { only }]" :aria-label="only" :data-tip="only && tip ? only : undefined" :aria-pressed="pressed">
    <AppIcon v-if="icon" :name="icon" :size="size > 36 ? 20 : 18" />
    <slot />
    <AppIcon v-if="after" :name="after" :size="18" />
  </component>
</template>

<!-- The state of a flat in words, with a small window that is lit when the flat is free. Colour is never the only sign. -->
<script setup lang="ts">
import type { Flat } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';
defineProps<{ flat: Flat; offer?: boolean; brief?: boolean }>();
const { t } = usePage();
</script>
<template>
  <span class="state" :class="flat.state === 'free' ? flat.offer : 'other'"><span class="pane" aria-hidden="true" />{{ brief && flat.state === 'free' ? t.offer[flat.offer] : t.state[flat.offer][flat.state] }}<template v-if="offer">, {{ t.offerLow[flat.offer] }}</template></span>
</template>

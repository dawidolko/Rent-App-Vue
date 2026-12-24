<!-- The price of a flat, or its rent with the note that it is monthly and what comes on top. -->
<script setup lang="ts">
import type { Flat } from '../lib/building.ts';
import { usePage } from '../lib/page.ts';
defineProps<{ flat: Flat; fee?: boolean }>();
const { t, money } = usePage();
</script>
<template>
  <span class="price"><strong>{{ money(flat.price) }}</strong><template v-if="flat.offer === 'rent'">{{ ' ' + t.month }}</template><small v-if="fee">{{ t.card.fee(money(flat.fee)) }}</small></span>
</template>

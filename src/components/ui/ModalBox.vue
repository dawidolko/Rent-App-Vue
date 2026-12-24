<!-- A window over the page: a side sheet for the menu, a bottom sheet on a phone. The browser keeps the focus inside and returns it. -->
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
const props = defineProps<{ label: string; kind?: 'side' | 'sheet' }>();
const open = defineModel<boolean>({ required: true });
const box = ref<HTMLDialogElement>();
const apply = () => {
  if (open.value && !box.value?.open) { box.value?.showModal(); box.value?.scrollTo(0, 0); }
  if (!open.value && box.value?.open) box.value.close();
};
onMounted(apply);
watch(open, apply, { flush: 'post' });
</script>
<template>
  <dialog ref="box" class="modal" :class="props.kind ?? 'side'" :aria-label="label" @close="open = false" @click.self="open = false"><div v-if="open" class="modalbody"><slot /></div></dialog>
</template>

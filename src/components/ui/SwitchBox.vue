<!-- A switch for one setting that is on or off. -->
<script setup lang="ts">
defineProps<{ label: string }>();
const model = defineModel<boolean>({ required: true });
</script>
<template>
  <label class="switch"><input v-model="model" type="checkbox" role="switch"><span class="track" aria-hidden="true" />{{ label }}</label>
</template>

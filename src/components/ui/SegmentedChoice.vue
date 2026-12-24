<!-- A choice of one from a few, all visible: radio buttons drawn as one bar. The arrows move between them. -->
<script setup lang="ts" generic="T extends string | number">
import { useId } from 'vue';
defineProps<{ label: string; options: { value: T; label: string }[]; hideLabel?: boolean }>();
const model = defineModel<T>({ required: true });
const name = useId();
</script>
<template>
  <fieldset class="segmented">
    <legend :class="{ sr: hideLabel }">{{ label }}</legend>
    <div class="bar">
      <label v-for="option in options" :key="option.value"><input v-model="model" type="radio" :name="name" :value="option.value"><span>{{ option.label }}</span></label>
    </div>
  </fieldset>
</template>

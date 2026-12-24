<!-- Several values can be on at once: check boxes drawn as chips. -->
<script setup lang="ts" generic="T extends string | number">
defineProps<{ label: string; options: { value: T; label: string }[] }>();
const model = defineModel<T[]>({ required: true });
const toggle = (value: T) => { model.value = model.value.includes(value) ? model.value.filter((item) => item !== value) : [...model.value, value]; };
</script>
<template>
  <fieldset class="chipset">
    <legend>{{ label }}</legend>
    <div class="chips"><label v-for="option in options" :key="option.value" class="chip"><input type="checkbox" :checked="model.includes(option.value)" @change="toggle(option.value)"><span>{{ option.label }}</span></label></div>
  </fieldset>
</template>

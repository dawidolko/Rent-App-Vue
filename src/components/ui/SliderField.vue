<!-- A slider with a field for the exact value above it. -->
<script setup lang="ts">
import { computed } from 'vue';
import NumberField from './NumberField.vue';
const props = withDefaults(defineProps<{ label: string; min: number; max: number; step: number; unit?: string; digits?: number; note?: string; top?: number }>(), { unit: '', digits: 0, note: '', top: undefined });
const model = defineModel<number>({ required: true });
const done = computed(() => `${Math.min(100, Math.max(0, ((model.value - props.min) / (props.max - props.min)) * 100))}%`);
</script>
<template>
  <div class="sliderfield">
    <NumberField v-model="model" :label="label" :min="min" :max="top ?? max" :unit="unit" :digits="digits" :note="note" />
    <input class="slider" type="range" :min="min" :max="max" :step="step" :value="model" :aria-label="label" :aria-valuetext="`${model} ${unit}`" :style="{ '--done': done }" @input="model = Number(($event.target as HTMLInputElement).value)">
  </div>
</template>

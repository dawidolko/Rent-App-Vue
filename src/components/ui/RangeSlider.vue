<!-- A range with two handles. Both are real sliders laid over one track, so each works from the keyboard. -->
<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ label: string; min: number; max: number; step: number; names: [string, string]; show: (value: number) => string }>();
const model = defineModel<[number, number]>({ required: true });
const part = (value: number) => ((value - props.min) / (props.max - props.min)) * 100;
const style = computed(() => ({ '--from': `${part(model.value[0])}%`, '--to': `${part(model.value[1])}%` }));
function move(end: 0 | 1, event: Event) {
  const input = event.target as HTMLInputElement;
  const value = Number(input.value);
  const next: [number, number] = end === 0 ? [Math.min(value, model.value[1]), model.value[1]] : [model.value[0], Math.max(value, model.value[0])];
  model.value = next;
  input.value = String(next[end]);
}
</script>
<template>
  <fieldset class="range">
    <legend>{{ label }}</legend>
    <output>{{ show(model[0]) }} – {{ show(model[1]) }}</output>
    <div class="rangetrack" :style="style">
      <input type="range" :min="min" :max="max" :step="step" :value="model[0]" :aria-label="`${label}, ${names[0]}`" :aria-valuetext="show(model[0])" :class="{ front: model[0] > (min + max) / 2 }" @input="move(0, $event)">
      <input type="range" :min="min" :max="max" :step="step" :value="model[1]" :aria-label="`${label}, ${names[1]}`" :aria-valuetext="show(model[1])" @input="move(1, $event)">
    </div>
  </fieldset>
</template>

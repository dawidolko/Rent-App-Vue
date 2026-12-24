<!-- A field for a number with its unit. It accepts spaces and a comma, and puts the value in order when it is left. -->
<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { readNumber } from '../../lib/format.ts';
import { usePage } from '../../lib/page.ts';
const props = withDefaults(defineProps<{ label: string; min: number; max: number; unit?: string; digits?: number; hideLabel?: boolean; note?: string }>(), { unit: '', digits: 0, note: '' });
const model = defineModel<number>({ required: true });
const { number } = usePage();
const id = useId();
const shown = (value: number) => number(value, props.digits && value % 1 ? props.digits : 0);
const text = ref(shown(model.value));
let typing = false;
watch(model, (value) => { if (!typing) text.value = shown(value); });
function type(event: Event) {
  text.value = (event.target as HTMLInputElement).value;
  const value = readNumber(text.value);
  if (value !== null && value >= props.min && value <= props.max) model.value = value;
}
function leave() {
  typing = false;
  const value = readNumber(text.value);
  if (value !== null) model.value = Math.min(props.max, Math.max(props.min, value));
  text.value = shown(model.value);
}
</script>
<template>
  <div class="numberfield">
    <label :for="id" :class="{ sr: hideLabel, fieldlabel: !hideLabel }">{{ label }}</label>
    <span class="numberbox"><input :id="id" type="text" inputmode="decimal" autocomplete="off" :value="text" :aria-describedby="note ? `${id}-note` : undefined" @focus="typing = true" @input="type" @blur="leave" @keydown.enter="leave"><span v-if="unit" aria-hidden="true">{{ unit }}</span></span>
    <p v-if="note" :id="`${id}-note`" class="fieldnote">{{ note }}</p>
  </div>
</template>

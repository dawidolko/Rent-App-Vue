<!-- A select with its own list: a button that names the choice and a popup used with the arrows, Home, End and letters.
     Lined up with the start of the button, or with its end where the list would leave the screen. -->
<script setup lang="ts" generic="T extends string">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import AppIcon from './AppIcon.vue';
const props = defineProps<{ label: string; options: { value: T; label: string; note?: string }[]; wide?: boolean; placeholder?: string }>();
const model = defineModel<T>({ required: true });
const id = useId();
const button = ref<HTMLButtonElement>();
const popup = ref<HTMLUListElement>();
const open = ref(false);
const active = ref(0);
const current = computed(() => props.options.findIndex((option) => option.value === model.value));

function place() {
  if (!button.value || !popup.value) return;
  const box = button.value.getBoundingClientRect();
  const list = popup.value;
  list.style.minWidth = `${box.width}px`;
  const below = innerHeight - box.bottom - 16;
  const up = list.scrollHeight > below && box.top > below;
  list.style.maxHeight = `${Math.max(160, Math.min(up ? box.top - 16 : below, 400))}px`;
  const width = list.offsetWidth;
  list.style.left = `${Math.max(8, box.left + width > innerWidth - 8 ? box.right - width : box.left)}px`;
  list.style.top = up ? 'auto' : `${box.bottom + 4}px`;
  list.style.bottom = up ? `${innerHeight - box.top + 4}px` : 'auto';
}
const outside = (event: Event) => { const target = event.target as Node; if (!popup.value?.contains(target) && !button.value?.contains(target)) open.value = false; };
function listen(on: boolean) {
  const act = on ? addEventListener : removeEventListener;
  act('pointerdown', outside, true);
  act('resize', place);
  act('scroll', place, true);
}
watch(open, async (on) => {
  listen(on);
  if (!on) { popup.value?.hidePopover?.(); return; }
  active.value = Math.max(0, current.value);
  popup.value?.showPopover?.();
  place();
  await nextTick();
  popup.value?.focus({ preventScroll: true });
  popup.value?.children[active.value]?.scrollIntoView({ block: 'nearest' });
});
onBeforeUnmount(() => listen(false));
function choose(index: number) {
  model.value = props.options[index].value;
  open.value = false;
  button.value?.focus();
}
function onKey(event: KeyboardEvent) {
  const last = props.options.length - 1;
  const next = { ArrowDown: Math.min(last, active.value + 1), ArrowUp: Math.max(0, active.value - 1), Home: 0, End: last }[event.key];
  if (event.key === 'Tab') { open.value = false; return; }
  event.stopPropagation();
  if (next !== undefined) { event.preventDefault(); active.value = next; popup.value?.children[next]?.scrollIntoView({ block: 'nearest' }); return; }
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(active.value); return; }
  if (event.key === 'Escape') { event.preventDefault(); open.value = false; button.value?.focus(); return; }
  const letter = props.options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
  if (letter >= 0) active.value = letter;
}
</script>
<template>
  <div class="select" :class="{ wide }">
    <span :id="`${id}-label`" class="fieldlabel">{{ label }}</span>
    <button ref="button" type="button" class="btn line s40 selectbutton" aria-haspopup="listbox" :aria-expanded="open" :aria-labelledby="`${id}-label ${id}-value`" @click="open = !open" @keydown.down.prevent="open = true" @keydown.up.prevent="open = true">
      <span :id="`${id}-value`">{{ options[current]?.label ?? placeholder }}</span><AppIcon name="down" :size="16" />
    </button>
    <ul ref="popup" popover="manual" class="pop" role="listbox" tabindex="-1" :aria-labelledby="`${id}-label`" :aria-activedescendant="open ? `${id}-${active}` : undefined" @keydown="onKey">
      <li v-for="(option, index) in options" :id="`${id}-${index}`" :key="option.value" role="option" :aria-selected="index === current" class="opt" :class="{ active: index === active }" @pointermove="active = index" @click="choose(index)">
        <span>{{ option.label }}<small v-if="option.note">{{ option.note }}</small></span><AppIcon v-if="index === current" name="check" :size="18" />
      </li>
    </ul>
  </div>
</template>

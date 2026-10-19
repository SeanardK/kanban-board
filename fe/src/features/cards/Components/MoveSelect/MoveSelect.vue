<script setup lang="ts">
import type { MoveOption } from '../../move';

const props = defineProps<{ title: string; options: MoveOption[] }>();
const emit = defineEmits<{ move: [option: MoveOption] }>();

function choose(event: Event) {
  const select = event.target as HTMLSelectElement;
  const option = props.options.find((item) => item.value === select.value);
  select.value = '';
  if (option) emit('move', option);
}
</script>

<template>
  <select
    :aria-label="`Move ${title}`"
    class="relative z-10 min-h-6 rounded-md border border-line-strong bg-surface px-1 text-xs text-muted"
    value=""
    @change="choose"
  >
    <option value="" disabled>Move</option>
    <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
  </select>
</template>

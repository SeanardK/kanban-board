<script setup lang="ts">
const props = defineProps<{ name: string; isFirst: boolean; isLast: boolean }>();
const emit = defineEmits<{ rename: []; left: []; right: []; remove: [] }>();

function choose(event: Event) {
  const select = event.target as HTMLSelectElement;
  const value = select.value;
  select.value = '';
  if (value === 'rename') emit('rename');
  if (value === 'left') emit('left');
  if (value === 'right') emit('right');
  if (value === 'remove') emit('remove');
}
</script>

<template>
  <select
    :aria-label="`Actions for column ${props.name}`"
    class="min-h-6 w-9 rounded-md border border-line-strong bg-surface text-center text-xs text-muted"
    value=""
    @change="choose"
  >
    <option value="" disabled>...</option>
    <option value="rename">Rename</option>
    <option value="left" :disabled="isFirst">Move left</option>
    <option value="right" :disabled="isLast">Move right</option>
    <option value="remove">Delete</option>
  </select>
</template>

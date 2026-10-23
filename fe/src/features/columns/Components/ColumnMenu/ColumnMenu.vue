<script setup lang="ts">
import { computed } from 'vue';
import { IconSelect } from '@/components/IconSelect';

const props = defineProps<{ name: string; isFirst: boolean; isLast: boolean }>();
const emit = defineEmits<{ rename: []; left: []; right: []; remove: [] }>();

const options = computed(() => [
  { value: 'rename', label: 'Rename' },
  { value: 'left', label: 'Move left', disabled: props.isFirst },
  { value: 'right', label: 'Move right', disabled: props.isLast },
  { value: 'remove', label: 'Delete' },
]);

function choose(value: string) {
  if (value === 'rename') emit('rename');
  if (value === 'left') emit('left');
  if (value === 'right') emit('right');
  if (value === 'remove') emit('remove');
}
</script>

<template>
  <IconSelect :label="`Actions for column ${name}`" icon="more" :options="options" @choose="choose" />
</template>

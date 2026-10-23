<script setup lang="ts">
import { IconSelect } from '@/components/IconSelect';
import type { MoveOption } from '../../move';

const props = defineProps<{ title: string; options: MoveOption[] }>();
const emit = defineEmits<{ move: [option: MoveOption] }>();

function choose(value: string) {
  const option = props.options.find((item) => item.value === value);
  if (option) emit('move', option);
}
</script>

<template>
  <IconSelect :label="`Move ${title}`" icon="arrow" :options="options" @choose="choose" />
</template>

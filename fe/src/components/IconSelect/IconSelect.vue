<script setup lang="ts">
import { BaseIcon, type IconName } from '@/components/BaseIcon';

const props = defineProps<{
  label: string;
  icon: IconName;
  options: { value: string; label: string; disabled?: boolean }[];
}>();
const emit = defineEmits<{ choose: [value: string] }>();

function choose(event: Event) {
  const select = event.target as HTMLSelectElement;
  const option = props.options.find((item) => item.value === select.value);
  select.value = '';
  if (option) emit('choose', option.value);
}
</script>

<template>
  <span
    class="relative z-10 grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-hover hover:text-fg focus-within:outline-2 focus-within:outline-brand"
    :title="label"
  >
    <BaseIcon :name="icon" />
    <select
      :aria-label="label"
      class="absolute inset-0 size-full cursor-pointer appearance-none bg-surface text-sm text-fg opacity-0"
      value=""
      @change="choose"
    >
      <option value="" disabled>{{ label }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">
        {{ option.label }}
      </option>
    </select>
  </span>
</template>

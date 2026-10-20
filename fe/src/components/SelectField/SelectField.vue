<script setup lang="ts">
import { useId } from 'vue';

defineProps<{
  label: string;
  value: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
  hideLabel?: boolean;
}>();
const emit = defineEmits<{ choose: [value: string] }>();

const id = useId();
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-xs font-bold text-muted" :class="{ 'sr-only': hideLabel }">{{ label }}</label>
    <select
      :id="id"
      :value="value"
      :disabled="disabled"
      class="min-h-10 w-full min-w-0 rounded-control border border-line-strong bg-bg px-2.5 text-sm text-fg disabled:opacity-60"
      @change="emit('choose', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
  </div>
</template>

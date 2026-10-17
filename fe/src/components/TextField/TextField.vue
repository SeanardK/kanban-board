<script setup lang="ts">
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    error?: string;
    multiline?: boolean;
    hideLabel?: boolean;
    type?: string;
    placeholder?: string;
    maxlength?: number;
    disabled?: boolean;
    autofocus?: boolean;
  }>(),
  { error: undefined, type: 'text', placeholder: undefined, maxlength: 255 },
);

const model = defineModel<string>({ required: true });
const id = useId();

const attributes = computed(() => ({
  id,
  placeholder: props.placeholder,
  maxlength: props.maxlength,
  disabled: props.disabled,
  autofocus: props.autofocus,
  'aria-invalid': props.error ? ('true' as const) : undefined,
  'aria-describedby': props.error ? `${id}-error` : undefined,
  class: [
    'w-full min-w-0 rounded-control border bg-bg px-3 py-2 text-sm text-fg placeholder:text-muted disabled:opacity-60',
    props.error ? 'border-bad' : 'border-line-strong',
  ],
}));
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-xs font-bold text-muted" :class="{ 'sr-only': hideLabel }">{{ label }}</label>
    <textarea v-if="multiline" v-model="model" rows="4" v-bind="attributes"></textarea>
    <input v-else v-model="model" :type="type" v-bind="attributes" />
    <p v-if="error" :id="`${id}-error`" role="alert" class="text-xs text-bad">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { BaseIcon, type IconName } from '@/components/BaseIcon';

const variants = {
  default: 'border-line bg-surface text-fg hover:bg-hover',
  primary: 'border-brand bg-brand text-on-brand hover:bg-brand-hover',
  flat: 'border-transparent bg-transparent text-muted hover:text-fg',
  danger: 'border-bad/50 bg-transparent text-bad hover:bg-bad/10',
};

withDefaults(
  defineProps<{
    variant?: keyof typeof variants;
    icon?: IconName;
    label?: string;
    iconOnly?: boolean;
    type?: 'button' | 'submit';
    disabled?: boolean;
  }>(),
  { variant: 'default', type: 'button', icon: undefined, label: undefined },
);
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-label="iconOnly ? label : undefined"
    :title="iconOnly ? label : undefined"
    class="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border font-bold transition-colors disabled:opacity-50"
    :class="[variants[variant], iconOnly ? 'w-9' : 'px-3.5']"
  >
    <BaseIcon v-if="icon" :name="icon" />
    <slot v-if="!iconOnly">{{ label }}</slot>
  </button>
</template>

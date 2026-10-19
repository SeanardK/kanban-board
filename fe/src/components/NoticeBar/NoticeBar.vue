<script setup lang="ts">
import { BaseButton } from '@/components/BaseButton';
import { BaseIcon } from '@/components/BaseIcon';

defineProps<{ message: string }>();
defineEmits<{ dismiss: [] }>();
</script>

<template>
  <div
    role="alert"
    class="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-md items-center gap-3 rounded-card border border-bad/50 bg-surface py-1.5 pr-1.5 pl-4 shadow-lift"
  >
    <BaseIcon name="alert" class="text-bad" />
    <p class="grow">{{ message }}</p>
    <BaseButton variant="flat" icon="close" label="Dismiss" icon-only @click="$emit('dismiss')" />
  </div>
</template>

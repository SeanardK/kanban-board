<script setup lang="ts">
import { BaseButton } from '@/components/BaseButton';

defineProps<{ loading?: boolean; title?: string; text?: string; retryable?: boolean }>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <div v-if="loading" class="grid place-items-center p-10" role="status">
    <span class="size-6 animate-spin rounded-full border-2 border-line border-t-brand"></span>
    <span class="sr-only">Loading</span>
  </div>
  <div v-else class="grid justify-items-center gap-1 p-10 text-center" :role="retryable ? 'alert' : undefined">
    <p v-if="title" class="font-extrabold">{{ title }}</p>
    <p v-if="text" class="text-muted">{{ text }}</p>
    <BaseButton v-if="retryable" label="Try again" class="mt-3" @click="$emit('retry')" />
  </div>
</template>

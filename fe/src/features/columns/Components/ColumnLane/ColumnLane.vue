<script setup lang="ts">
import { useId } from 'vue';
import { columnColor } from '@/utils/column-color';

defineProps<{ name: string; count: number; index: number }>();

const titleId = useId();
</script>

<template>
  <section
    :aria-labelledby="titleId"
    class="flex min-w-0 flex-col gap-2 rounded-card border border-line bg-surface p-2.5"
  >
    <header class="flex items-center gap-2 px-1 pt-1 pb-1.5">
      <span class="size-2 shrink-0 rounded-sm" :class="columnColor(index)"></span>
      <h2 :id="titleId" class="truncate font-extrabold">{{ name }}</h2>
      <span class="rounded-md bg-hover px-1.5 text-xs text-muted">{{ count }}</span>
      <span class="grow"></span>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>

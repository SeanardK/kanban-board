<script setup lang="ts">
import { initials, personColor } from '@/utils/person';

defineProps<{ userId: string; name: string; small?: boolean }>();
</script>

<template>
  <span
    role="img"
    :aria-label="name"
    :title="name"
    class="grid shrink-0 place-items-center rounded-full font-extrabold text-white"
    :class="[personColor(userId), small ? 'size-6 text-[10px]' : 'size-8 text-[11px]']"
  >
    {{ initials(name) }}
  </span>
</template>

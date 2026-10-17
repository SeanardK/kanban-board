<script setup lang="ts">
import { computed } from 'vue';
import { columnColor } from '@/utils/column-color';

const props = defineProps<{ columns: { id: number; name: string; cards: number }[] }>();

const label = computed(() => props.columns.map((column) => `${column.cards} in ${column.name}`).join(', '));
const total = computed(() => props.columns.reduce((sum, column) => sum + column.cards, 0));
</script>

<template>
  <div role="img" :aria-label="total ? label : 'No cards yet'" class="flex h-1.5 gap-[3px]">
    <template v-if="total">
      <span
        v-for="(column, index) in columns"
        v-show="column.cards"
        :key="column.id"
        class="rounded-sm"
        :class="columnColor(index)"
        :style="{ flex: column.cards }"
      ></span>
    </template>
    <span v-else class="grow rounded-sm bg-line"></span>
  </div>
</template>

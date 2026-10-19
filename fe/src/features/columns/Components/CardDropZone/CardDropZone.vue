<script setup lang="ts" generic="Item extends { id: number }">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus';

const items = defineModel<Item[]>({ required: true });
defineProps<{ columnId: number; isLocked: (item: Item) => boolean }>();
const emit = defineEmits<{ moved: [cardId: number, columnId: number, position: number] }>();

function finish(event: SortableEvent) {
  const cardId = Number(event.item.dataset.cardId);
  const columnId = Number((event.to as HTMLElement).dataset.columnId);
  const from = Number((event.from as HTMLElement).dataset.columnId);
  if (event.newIndex === undefined || (from === columnId && event.oldIndex === event.newIndex)) return;
  emit('moved', cardId, columnId, event.newIndex);
}
</script>

<template>
  <VueDraggable
    v-model="items"
    tag="ul"
    group="cards"
    :animation="150"
    filter=".locked"
    :prevent-on-filter="false"
    ghost-class="drag-ghost"
    drag-class="drag-lifted"
    :data-column-id="columnId"
    class="flex min-h-10 flex-col gap-2"
    @end="finish"
  >
    <li v-for="item in items" :key="item.id" :data-card-id="item.id" :class="{ locked: isLocked(item) }">
      <slot :item="item" />
    </li>
  </VueDraggable>
</template>

<style>
.drag-ghost > * {
  visibility: hidden;
}

.drag-ghost {
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-control);
}

.drag-lifted > article {
  transform: rotate(-2.2deg);
  box-shadow: var(--shadow-lift);
  border-color: var(--brand);
}
</style>

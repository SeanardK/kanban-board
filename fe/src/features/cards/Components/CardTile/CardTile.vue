<script setup lang="ts">
import { computed } from 'vue';
import { BaseIcon } from '@/components/BaseIcon';
import { UserAvatar } from '@/components/UserAvatar';
import type { Card } from '../../types';

const props = defineProps<{
  card: Card;
  mine: boolean;
  locked: boolean;
  assigneeName?: string;
}>();
defineEmits<{ open: [] }>();

const comments = computed(() =>
  props.card.commentCount === 1 ? '1 comment' : `${props.card.commentCount} comments`,
);
</script>

<template>
  <article
    class="relative grid gap-2.5 rounded-control border p-3"
    :class="[
      locked ? 'border-line bg-card' : 'cursor-grab border-line bg-card shadow-card',
      mine ? '!border-brand/55 ring-1 ring-brand/20' : '',
    ]"
  >
    <h3 class="text-sm leading-snug font-semibold break-words">
      <button type="button" class="text-left after:absolute after:inset-0" @click="$emit('open')">
        {{ card.title }}
      </button>
    </h3>
    <div class="flex min-h-6 items-center gap-3 text-xs text-muted">
      <span v-if="mine" class="rounded-md bg-brand/15 px-2 py-0.5 font-bold text-brand">Yours</span>
      <span v-if="locked" class="flex items-center gap-1.5">
        <BaseIcon name="lock" /><span class="sr-only">You cannot move this card</span>
      </span>
      <span v-if="card.description" class="flex items-center">
        <BaseIcon name="text" /><span class="sr-only">Has a description</span>
      </span>
      <span v-if="card.commentCount" class="flex items-center gap-1.5">
        <BaseIcon name="message" /><span aria-hidden="true">{{ card.commentCount }}</span>
        <span class="sr-only">{{ comments }}</span>
      </span>
      <span class="grow"></span>
      <slot name="move" />
      <UserAvatar
        v-if="card.assigneeId && assigneeName"
        :user-id="card.assigneeId"
        :name="assigneeName"
        small
      />
    </div>
  </article>
</template>

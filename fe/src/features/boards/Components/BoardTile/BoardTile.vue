<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ColumnMix } from '@/components/ColumnMix';
import { UserAvatar } from '@/components/UserAvatar';
import type { BoardListItem } from '../../types';

defineProps<{ board: BoardListItem }>();
</script>

<template>
  <RouterLink
    :to="`/boards/${board.id}`"
    class="grid content-between gap-3 rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong"
  >
    <div class="min-w-0">
      <h2 class="truncate text-base font-extrabold">{{ board.name }}</h2>
      <p class="line-clamp-2 text-muted">{{ board.description }}</p>
    </div>
    <ColumnMix :columns="board.columns" />
    <div class="flex items-center justify-between">
      <div class="flex">
        <UserAvatar
          v-for="member in board.members.slice(0, 5)"
          :key="member.userId"
          :user-id="member.userId"
          :name="member.name"
          class="-ml-2 border-2 border-surface first:ml-0"
        />
      </div>
      <span class="rounded-md border border-line px-2 py-0.5 text-xs font-bold text-muted">{{ board.role }}</span>
    </div>
  </RouterLink>
</template>

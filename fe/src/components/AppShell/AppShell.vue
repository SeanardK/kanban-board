<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { BaseButton } from '@/components/BaseButton';
import { BaseIcon } from '@/components/BaseIcon';
import { BrandMark } from '@/components/BrandMark';
import { UserAvatar } from '@/components/UserAvatar';
import type { Account } from '@/lib/session';

defineProps<{ account: Account; boards: { id: number; name: string }[] }>();
defineEmits<{ signOut: [] }>();

const swatches = ['bg-brand', 'bg-warn', 'bg-ok', 'bg-idle'];
</script>

<template>
  <a
    href="#content"
    class="sr-only z-20 rounded-control bg-surface p-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
  >
    Skip to content
  </a>
  <div class="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
    <header class="flex items-center gap-3 border-b border-line bg-side px-4 py-2.5 lg:hidden">
      <RouterLink to="/" class="grow" aria-label="Kanban, all boards"><BrandMark /></RouterLink>
      <UserAvatar :user-id="account.id" :name="account.name" />
      <BaseButton variant="flat" icon="logout" label="Sign out" icon-only @click="$emit('signOut')" />
    </header>

    <nav
      aria-label="Boards"
      class="sticky top-0 hidden h-screen flex-col gap-1 border-r border-line bg-side px-3 py-4 lg:flex"
    >
      <BrandMark class="px-2 pb-4" />
      <RouterLink
        to="/"
        class="flex items-center gap-2.5 rounded-control border border-transparent p-2 text-muted"
        exact-active-class="!border-line bg-surface !text-fg"
      >
        <BaseIcon name="grid" />All boards
      </RouterLink>
      <p class="px-2 pt-3.5 pb-1.5 text-[11px] font-bold tracking-widest text-muted uppercase">Your boards</p>
      <ul class="min-h-0 overflow-y-auto">
        <li v-for="(board, index) in boards" :key="board.id">
          <RouterLink
            :to="`/boards/${board.id}`"
            class="flex items-center gap-2.5 rounded-control border border-transparent p-2 text-muted"
            active-class="!border-line bg-surface !text-fg"
          >
            <span class="size-2 shrink-0 rounded-sm" :class="swatches[index % swatches.length]"></span>
            <span class="truncate">{{ board.name }}</span>
          </RouterLink>
        </li>
      </ul>
      <div class="mt-auto flex items-center gap-2.5 border-t border-line px-2 pt-3">
        <UserAvatar :user-id="account.id" :name="account.name" />
        <div class="min-w-0 grow">
          <p class="truncate">{{ account.name }}</p>
          <p class="truncate text-xs text-muted">{{ account.email }}</p>
        </div>
        <BaseButton variant="flat" icon="logout" label="Sign out" icon-only @click="$emit('signOut')" />
      </div>
    </nav>

    <main id="content" class="min-w-0 bg-[radial-gradient(900px_320px_at_12%_-80px,rgb(110_168_254/0.11),transparent_70%)]">
      <slot />
    </main>
  </div>
</template>

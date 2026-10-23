<script setup lang="ts">
import { BaseButton } from '@/components/BaseButton';
import { UserAvatar } from '@/components/UserAvatar';
import { shortTime } from '@/utils/time';

defineProps<{
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  removable?: boolean;
}>();
defineEmits<{ remove: [] }>();
</script>

<template>
  <li class="flex items-start gap-2.5">
    <UserAvatar :user-id="authorId" :name="authorName" small />
    <div class="grid min-w-0 flex-1 gap-0.5 rounded-control border border-line bg-card px-3 py-2">
      <p class="flex flex-wrap items-baseline gap-x-2">
        <span class="text-[13px] font-extrabold">{{ authorName }}</span>
        <time :datetime="createdAt" class="text-xs text-muted">{{ shortTime(createdAt) }}</time>
      </p>
      <p class="text-sm break-words whitespace-pre-wrap">{{ text }}</p>
    </div>
    <BaseButton
      v-if="removable"
      variant="flat"
      icon="trash"
      icon-only
      :label="`Delete comment by ${authorName}`"
      @click="$emit('remove')"
    />
  </li>
</template>

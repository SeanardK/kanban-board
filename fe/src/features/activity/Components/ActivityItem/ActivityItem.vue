<script setup lang="ts">
import { UserAvatar } from '@/components/UserAvatar';
import { timeAgo } from '@/utils/time';
import type { Sentence } from '../../describe';

defineProps<{ actorId: string; actorName: string; sentence: Sentence; createdAt: string }>();
</script>

<template>
  <li class="flex items-start gap-2.5">
    <UserAvatar :user-id="actorId" :name="actorName" small />
    <div class="grid min-w-0 gap-0.5">
      <p class="text-[13px] break-words text-muted">
        <span class="font-extrabold text-fg">{{ actorName }}</span>
        {{ sentence.before }}
        <span v-if="sentence.subject" class="font-bold text-fg">{{ sentence.subject }}</span>
        {{ sentence.after }}
      </p>
      <time :datetime="createdAt" class="text-xs text-muted">{{ timeAgo(createdAt) }}</time>
    </div>
  </li>
</template>

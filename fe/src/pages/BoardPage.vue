<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BaseButton } from '@/components/BaseButton';
import { ActivityFeed } from '@/features/activity';
import { useAccountStore } from '@/features/auth';
import { BoardView, useBoardStore, useBoardsStore } from '@/features/boards';
import { MembersDialog } from '@/features/members';

const route = useRoute();
const router = useRouter();
const store = useBoardStore();
const account = useAccountStore();
const boards = useBoardsStore();
const boardId = computed(() => Number(route.params.id));
const showMembers = ref(false);

watch(boardId, () => (showMembers.value = false));

async function leave() {
  showMembers.value = false;
  await router.push('/');
  await boards.load();
}
</script>

<template>
  <BoardView :board-id="boardId">
    <template #actions>
      <BaseButton icon="users" label="Members" @click="showMembers = true" />
    </template>
    <template #aside>
      <ActivityFeed v-if="store.board" :board-id="store.board.id" :revision="store.board" />
    </template>
  </BoardView>
  <MembersDialog
    v-if="showMembers && store.board"
    :board-id="store.board.id"
    :board-name="store.board.name"
    :role="store.board.role"
    :user-id="account.account!.id"
    :changed="store.reload"
    @close="showMembers = false"
    @left="leave"
  />
</template>

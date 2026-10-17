<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { RouterView } from 'vue-router';
import { AppShell } from '@/components/AppShell';
import { BaseButton } from '@/components/BaseButton';
import { StatusMessage } from '@/components/StatusMessage';
import { useAccountStore } from '@/features/auth';
import { useBoardsStore } from '@/features/boards';

const store = useAccountStore();
const boards = useBoardsStore();
onMounted(store.load);
watch(
  () => store.account,
  (account) => account && boards.load(),
);
</script>

<template>
  <main v-if="store.problem" class="grid min-h-screen place-content-center">
    <StatusMessage
      :title="store.problem.title"
      :text="store.problem.text"
      :retryable="store.problem.canRetry"
      @retry="store.load"
    />
    <BaseButton variant="flat" icon="logout" label="Sign out" @click="store.signOut" />
  </main>
  <StatusMessage v-else-if="!store.account" loading />
  <AppShell v-else :account="store.account" :boards="boards.boards ?? []" @sign-out="store.signOut">
    <RouterView />
  </AppShell>
</template>

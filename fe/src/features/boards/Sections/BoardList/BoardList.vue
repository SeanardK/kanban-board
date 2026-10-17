<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { BaseButton } from '@/components/BaseButton';
import { BaseDialog } from '@/components/BaseDialog';
import { BaseIcon } from '@/components/BaseIcon';
import { StatusMessage } from '@/components/StatusMessage';
import { useSubmit } from '@/composables/useSubmit';
import { BoardForm } from '../../Components/BoardForm';
import { BoardTile } from '../../Components/BoardTile';
import { useBoardsStore } from '../../store';

const store = useBoardsStore();
const router = useRouter();
const creating = ref(false);
const { pending, fields, failure, submit } = useSubmit();

onMounted(store.load);

async function create(input: { name: string; description: string }) {
  await submit(async () => {
    const board = await store.create(input);
    creating.value = false;
    await router.push(`/boards/${board.id}`);
  });
}
</script>

<template>
  <div class="flex items-start gap-4 px-4 py-5 lg:px-6">
    <div class="grow">
      <h1 class="text-[22px] font-extrabold tracking-tight">Your boards</h1>
      <p v-if="store.boards" class="text-muted">
        {{ store.boards.length === 1 ? '1 board' : `${store.boards.length} boards` }}
      </p>
    </div>
    <BaseButton variant="primary" icon="plus" label="New board" @click="creating = true" />
  </div>

  <StatusMessage
    v-if="!store.boards && store.failure"
    title="Could not load your boards"
    :text="store.failure"
    retryable
    @retry="store.load"
  />
  <StatusMessage v-else-if="!store.boards" loading />
  <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3.5 px-4 pb-6 lg:px-6">
    <BoardTile v-for="board in store.boards" :key="board.id" :board="board" />
    <button
      type="button"
      class="grid min-h-40 place-content-center justify-items-center gap-1 rounded-card border border-dashed border-line-strong/60 text-muted hover:text-fg"
      @click="creating = true"
    >
      <BaseIcon name="plus" />
      {{ store.boards.length ? 'Another board' : 'Create your first board' }}
    </button>
  </div>

  <BaseDialog v-if="creating" title="New board" @close="creating = false">
    <BoardForm action="Create board" :pending="pending" :fields="fields" :failure="failure" @save="create" />
  </BaseDialog>
</template>

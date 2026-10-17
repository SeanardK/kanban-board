import { defineStore } from 'pinia';
import { ref } from 'vue';
import { messageOf, request } from '@/shared/api/client';
import type { BoardListItem, BoardSummary } from './types';

export const useBoardsStore = defineStore('boards', () => {
  const boards = ref<BoardListItem[] | null>(null);
  const failure = ref('');

  let loading: Promise<void> | null = null;

  async function fetchBoards() {
    failure.value = '';
    try {
      boards.value = (await request<BoardListItem[]>('/boards')).data;
    } catch (error) {
      failure.value = messageOf(error);
    }
  }

  function load() {
    loading ??= fetchBoards().finally(() => {
      loading = null;
    });
    return loading;
  }

  async function create(input: { name: string; description: string }) {
    const { data } = await request<BoardSummary>('/boards', { method: 'POST', body: input });
    await load();
    return data;
  }

  return { boards, failure, load, create };
});

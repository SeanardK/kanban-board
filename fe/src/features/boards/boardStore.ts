import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Card } from '@/features/cards';
import { ApiError, messageOf, request } from '@/shared/api/client';
import type { Role } from './types';

export interface Member {
  userId: string;
  name: string;
  email: string;
  role: Role;
}

export interface Column {
  id: number;
  name: string;
  position: number;
  cards: Card[];
}

export interface Board {
  id: number;
  name: string;
  description: string | null;
  role: Role;
  columns: Column[];
  members: Member[];
}

export const useBoardStore = defineStore('board', () => {
  const board = ref<Board | null>(null);
  const missing = ref(false);
  const failure = ref('');
  const notice = ref('');
  let wanted = 0;

  const cards = computed(() => board.value?.columns.flatMap((column) => column.cards) ?? []);

  async function load(id: number) {
    wanted = id;
    if (board.value?.id !== id) board.value = null;
    missing.value = false;
    failure.value = '';
    try {
      const { data } = await request<Board>(`/boards/${id}`);
      if (wanted === id) board.value = data;
    } catch (error) {
      if (wanted !== id) return;
      if (error instanceof ApiError && error.status === 404) {
        board.value = null;
        missing.value = true;
      } else failure.value = messageOf(error);
    }
  }

  const reload = () => (wanted ? load(wanted) : Promise.resolve());

  const memberName = (userId: string | null) =>
    board.value?.members.find((member) => member.userId === userId)?.name;

  async function moveCard(cardId: number, columnId: number, position: number) {
    const id = wanted;
    try {
      await request(`/boards/${id}/cards/${cardId}/position`, {
        method: 'PUT',
        body: { columnId, position },
      });
    } catch (error) {
      notice.value = messageOf(error);
    }
    await load(id);
  }

  return { board, cards, missing, failure, notice, load, reload, memberName, moveCard };
});

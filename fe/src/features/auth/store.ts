import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useSessionClient, type Account } from '@/lib/session';
import { ApiError, messageOf, request } from '@/shared/api/client';

export const useAccountStore = defineStore('account', () => {
  const account = ref<Account | null>(null);
  const problem = ref<{ title: string; text: string; canRetry: boolean } | null>(null);

  async function load() {
    problem.value = null;
    try {
      account.value = (await request<Account>('/me')).data;
    } catch (error) {
      const refused = error instanceof ApiError && error.status === 403;
      problem.value = refused
        ? { title: 'No access', text: messageOf(error), canRetry: false }
        : { title: 'Cannot start', text: messageOf(error), canRetry: true };
    }
  }

  const signOut = () => useSessionClient().logout();

  return { account, problem, load, signOut };
});

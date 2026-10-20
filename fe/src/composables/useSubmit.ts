import { ref } from 'vue';
import { ApiError, messageOf } from '@/shared/api/client';

export function useSubmit() {
  const pending = ref(false);
  const fields = ref<Record<string, string>>({});
  const failure = ref('');

  async function submit(work: () => Promise<unknown>): Promise<boolean> {
    if (pending.value) return false;
    pending.value = true;
    fields.value = {};
    failure.value = '';
    try {
      await work();
      return true;
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) fields.value = error.fields;
      else failure.value = messageOf(error);
      return false;
    } finally {
      pending.value = false;
    }
  }

  return { pending, fields, failure, submit };
}

export async function attempt(work: () => Promise<unknown>): Promise<string | null> {
  try {
    await work();
    return null;
  } catch (error) {
    if (error instanceof ApiError) return Object.values(error.fields)[0] ?? error.message;
    return messageOf(error);
  }
}

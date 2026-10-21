<script setup lang="ts">
import { ref, watch } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatusMessage } from '@/components/StatusMessage';
import { TextField } from '@/components/TextField';
import { useSubmit } from '@/composables/useSubmit';
import { messageOf, request } from '@/shared/api/client';
import { CommentItem } from '../../Components/CommentItem';
import type { Comment } from '../../types';

const props = defineProps<{
  boardId: number;
  cardId: number;
  count: number;
  role: string;
  userId: string;
  changed: () => Promise<unknown>;
}>();

const comments = ref<Comment[] | null>(null);
const loadFailure = ref('');
const draft = ref('');
const doomed = ref<Comment | null>(null);
const { pending, fields, failure, submit } = useSubmit();

async function load() {
  loadFailure.value = '';
  try {
    const path = `/boards/${props.boardId}/cards/${props.cardId}/comments`;
    comments.value = (await request<Comment[]>(path)).data;
  } catch (error) {
    loadFailure.value = messageOf(error);
  }
}

watch(() => props.count, load, { immediate: true });

async function refresh() {
  await load();
  await props.changed();
}

const send = () =>
  submit(async () => {
    await request(`/boards/${props.boardId}/cards/${props.cardId}/comments`, {
      method: 'POST',
      body: { text: draft.value },
    });
    draft.value = '';
    await refresh();
  });

async function destroy(comment: Comment) {
  await submit(async () => {
    await request(`/boards/${props.boardId}/comments/${comment.id}`, { method: 'DELETE' });
    await refresh();
  });
  doomed.value = null;
}
</script>

<template>
  <section class="grid gap-3 border-t border-line pt-4">
    <h3 class="text-sm font-extrabold">Comments</h3>
    <StatusMessage v-if="loadFailure" retryable :text="loadFailure" @retry="load" />
    <StatusMessage v-else-if="!comments" loading />
    <p v-else-if="!comments.length" class="text-sm text-muted">No comments yet.</p>
    <ul v-else class="grid gap-3.5">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :author-id="comment.authorId"
        :author-name="comment.authorName"
        :text="comment.text"
        :created-at="comment.createdAt"
        :removable="role !== 'member' || comment.authorId === userId"
        @remove="doomed = comment"
      />
    </ul>
    <form class="grid gap-2" @submit.prevent="send">
      <TextField
        v-model="draft"
        label="Add a comment"
        hide-label
        multiline
        placeholder="Write a comment"
        :maxlength="2000"
        :error="fields.text"
      />
      <BaseButton
        type="submit"
        variant="primary"
        label="Comment"
        class="justify-self-start"
        :disabled="pending || !draft.trim()"
      />
    </form>
    <p v-if="failure" role="alert" class="text-sm text-bad">{{ failure }}</p>
    <ConfirmDialog
      v-if="doomed"
      title="Delete this comment?"
      message="This cannot be undone."
      action="Delete"
      :pending="pending"
      @close="doomed = null"
      @confirm="destroy(doomed!)"
    />
  </section>
</template>

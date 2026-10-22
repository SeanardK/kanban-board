<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { BaseDialog } from '@/components/BaseDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SelectField } from '@/components/SelectField';
import { TextField } from '@/components/TextField';
import { useSubmit } from '@/composables/useSubmit';
import { assigneeChoices } from '../../assignees';
import { mayChangeCard } from '../../permissions';
import type { Card } from '../../types';

const props = defineProps<{
  card: Card;
  role: string;
  userId: string;
  columns: { id: number; name: string; cards: unknown[] }[];
  members: { userId: string; name: string }[];
  save: (input: { title?: string; description?: string; assigneeId?: string | null }) => Promise<unknown>;
  move: (columnId: number, position: number) => Promise<unknown>;
  remove: () => Promise<unknown>;
}>();
const emit = defineEmits<{ close: [] }>();

const title = ref(props.card.title);
const description = ref(props.card.description ?? '');
const confirming = ref(false);
const { pending, fields, failure, submit } = useSubmit();

watch(
  () => props.card.title,
  (next, previous) => {
    if (title.value === previous) title.value = next;
  },
);
watch(
  () => props.card.description ?? '',
  (next, previous) => {
    if (description.value === previous) description.value = next;
  },
);

const editable = computed(() => mayChangeCard(props.role, props.card, props.userId));
const assignees = computed(() => assigneeChoices(props.role, props.card, props.userId, props.members));
const column = computed(() => props.columns.find((item) => item.id === props.card.columnId));
const changed = computed(
  () => title.value.trim() !== props.card.title || description.value.trim() !== (props.card.description ?? ''),
);
const subtitle = computed(() => {
  const author = props.members.find((member) => member.userId === props.card.createdBy)?.name;
  return author ? `${column.value?.name}, added by ${author}` : column.value?.name;
});

function moveTo(value: string) {
  const target = props.columns.find((item) => item.id === Number(value));
  if (target) void submit(() => props.move(target.id, target.cards.length));
}

async function destroy() {
  if (await submit(props.remove)) emit('close');
  confirming.value = false;
}
</script>

<template>
  <BaseDialog :title="card.title" :subtitle="subtitle" wide @close="emit('close')">
    <div class="grid md:grid-cols-[minmax(0,1fr)_232px]">
      <div class="grid content-start gap-3.5 p-5">
        <form
          class="grid gap-3.5"
          @submit.prevent="submit(() => save({ title, description }))"
        >
          <TextField v-model="title" label="Title" :error="fields.title" :disabled="!editable" />
          <TextField
            v-model="description"
            label="Description"
            multiline
            :maxlength="5000"
            :error="fields.description"
            :disabled="!editable"
          />
          <p v-if="!editable" class="text-xs text-muted">
            Only the person who added this card, its assignee, or a board admin can change it.
          </p>
          <BaseButton
            v-else
            type="submit"
            variant="primary"
            label="Save changes"
            class="justify-self-start"
            :disabled="pending || !changed || !title.trim()"
          />
        </form>
        <p v-if="failure" role="alert" class="text-sm text-bad">{{ failure }}</p>
        <slot />
      </div>
      <div class="grid content-start gap-3.5 border-line bg-side p-5 max-md:border-t md:border-l">
        <SelectField
          label="Column"
          :value="String(card.columnId)"
          :options="columns.map((item) => ({ value: String(item.id), label: item.name }))"
          :disabled="!editable || pending"
          @choose="moveTo"
        />
        <SelectField
          label="Assigned to"
          :value="card.assigneeId ?? ''"
          :options="assignees.options"
          :disabled="assignees.disabled || pending"
          @choose="(value) => submit(() => save({ assigneeId: value || null }))"
        />
        <p v-if="fields.assigneeId" role="alert" class="text-xs text-bad">{{ fields.assigneeId }}</p>
        <BaseButton v-if="editable" variant="danger" icon="trash" label="Delete card" @click="confirming = true" />
      </div>
    </div>
    <ConfirmDialog
      v-if="confirming"
      title="Delete this card?"
      message="Its comments go with it. This cannot be undone."
      action="Delete"
      :pending="pending"
      @close="confirming = false"
      @confirm="destroy"
    />
  </BaseDialog>
</template>

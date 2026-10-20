<script setup lang="ts">
import { ref } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { BaseDialog } from '@/components/BaseDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { TextField } from '@/components/TextField';
import { useSubmit } from '@/composables/useSubmit';
import { ColumnMenu } from '../../Components/ColumnMenu';

const props = defineProps<{
  column: { id: number; name: string; position: number; cards: unknown[] };
  total: number;
  update: (columnId: number, input: { name?: string; position?: number }) => Promise<unknown>;
  remove: (columnId: number) => Promise<unknown>;
}>();

const dialog = ref<'rename' | 'remove' | null>(null);
const name = ref('');
const { pending, fields, failure, submit } = useSubmit();

function open(kind: 'rename' | 'remove') {
  name.value = props.column.name;
  fields.value = {};
  failure.value = '';
  dialog.value = kind;
}

async function finish(work: () => Promise<unknown>) {
  if (await submit(work)) dialog.value = null;
}
</script>

<template>
  <ColumnMenu
    :name="column.name"
    :is-first="column.position === 0"
    :is-last="column.position === total - 1"
    @rename="open('rename')"
    @left="finish(() => update(column.id, { position: column.position - 1 }))"
    @right="finish(() => update(column.id, { position: column.position + 1 }))"
    @remove="open('remove')"
  />
  <BaseDialog v-if="dialog === 'rename'" title="Rename column" @close="dialog = null">
    <form class="grid gap-3.5 p-5" @submit.prevent="finish(() => update(column.id, { name }))">
      <TextField v-model="name" label="Column name" :error="fields.name" autofocus />
      <p v-if="failure" role="alert" class="text-sm text-bad">{{ failure }}</p>
      <BaseButton type="submit" variant="primary" label="Save name" :disabled="pending || !name.trim()" />
    </form>
  </BaseDialog>
  <ConfirmDialog
    v-if="dialog === 'remove'"
    :title="`Delete ${column.name}?`"
    :message="
      column.cards.length
        ? `Its ${column.cards.length} cards and their comments go with it. This cannot be undone.`
        : 'This cannot be undone.'
    "
    action="Delete column"
    :pending="pending"
    @close="dialog = null"
    @confirm="finish(() => remove(column.id))"
  />
</template>

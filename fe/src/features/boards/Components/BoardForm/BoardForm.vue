<script setup lang="ts">
import { ref } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { TextField } from '@/components/TextField';

const props = withDefaults(
  defineProps<{
    initial?: { name: string; description: string | null };
    action: string;
    pending?: boolean;
    fields?: Record<string, string>;
    failure?: string;
  }>(),
  { initial: undefined, fields: () => ({}), failure: '' },
);
const emit = defineEmits<{ save: [input: { name: string; description: string }] }>();

const name = ref(props.initial?.name ?? '');
const description = ref(props.initial?.description ?? '');
</script>

<template>
  <form class="grid gap-3.5 p-5" novalidate @submit.prevent="emit('save', { name, description })">
    <TextField v-model="name" label="Board name" :error="fields.name" autofocus />
    <TextField
      v-model="description"
      label="Description (optional)"
      multiline
      :maxlength="5000"
      :error="fields.description"
    />
    <p v-if="failure" role="alert" class="text-sm text-bad">{{ failure }}</p>
    <BaseButton type="submit" variant="primary" :label="action" :disabled="pending || !name.trim()" />
  </form>
</template>

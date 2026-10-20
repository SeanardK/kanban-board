<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { TextField } from '@/components/TextField';

const props = defineProps<{
  trigger: string;
  label: string;
  action: string;
  save: (value: string) => Promise<string | null>;
}>();

const open = ref(false);
const value = ref('');
const failure = ref('');
const pending = ref(false);
const root = ref<HTMLElement>();

async function show() {
  open.value = true;
  await nextTick();
  root.value?.querySelector('input')?.focus();
}

async function close() {
  open.value = false;
  value.value = '';
  failure.value = '';
  await nextTick();
  root.value?.querySelector('button')?.focus();
}

async function submit() {
  if (!value.value.trim() || pending.value) return;
  pending.value = true;
  failure.value = (await props.save(value.value)) ?? '';
  pending.value = false;
  if (!failure.value) await close();
}
</script>

<template>
  <div ref="root">
    <form v-if="open" class="grid gap-2" @submit.prevent="submit" @keydown.esc="close">
      <TextField v-model="value" :label="label" hide-label :placeholder="label" :error="failure || undefined" />
      <div class="flex gap-2">
        <BaseButton type="submit" variant="primary" :label="action" :disabled="pending || !value.trim()" />
        <BaseButton variant="flat" label="Cancel" @click="close" />
      </div>
    </form>
    <BaseButton v-else variant="flat" icon="plus" :label="trigger" class="!px-1" @click="show" />
  </div>
</template>
